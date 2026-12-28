type Bytes = Uint8Array<ArrayBuffer>

type PdfPage = { jpeg: Bytes; width: number; height: number; title: string; lines: string[] }

const POINTS_PER_PIXEL = 0.3
const LINE_HEIGHT = 18

const toBytes = (text: string): Bytes => Uint8Array.from(text, (character) => character.charCodeAt(0))

const literal = (text: string) =>
  `(${text
    .replaceAll('’', "'")
    .replace(/[^\x20-\x7e\xa0-\xff]/gu, '?')
    .replace(/[\\()]/g, '\\$&')})`

export const createPdf = ({ jpeg, width, height, title, lines }: PdfPage) => {
  const pageWidth = width * POINTS_PER_PIXEL
  const pageHeight = height * POINTS_PER_PIXEL
  const content = [
    `q ${pageWidth} 0 0 ${pageHeight} 0 0 cm /Image Do Q`,
    `BT /Font 12 Tf 3 Tr ${LINE_HEIGHT} TL ${LINE_HEIGHT} ${pageHeight - 2 * LINE_HEIGHT} Td`,
    ...lines.map((line) => `${literal(line)} Tj T*`),
    'ET',
  ].join('\n')

  const objects: (string | Bytes)[][] = [
    ['<< /Type /Catalog /Pages 2 0 R /Lang (pt-BR) >>'],
    ['<< /Type /Pages /Kids [3 0 R] /Count 1 >>'],
    [
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageWidth} ${pageHeight}] /Contents 4 0 R `,
      '/Resources << /XObject << /Image 5 0 R >> /Font << /Font 6 0 R >> >> >>',
    ],
    [`<< /Length ${content.length} >>\nstream\n${content}\nendstream`],
    [
      `<< /Type /XObject /Subtype /Image /Width ${width} /Height ${height} /ColorSpace /DeviceRGB `,
      `/BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.length} >>\nstream\n`,
      jpeg,
      '\nendstream',
    ],
    ['<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>'],
    [`<< /Title ${literal(title)} >>`],
  ]

  const parts: Bytes[] = []
  let size = 0
  const write = (part: string | Bytes) => {
    const bytes = typeof part === 'string' ? toBytes(part) : part
    parts.push(bytes)
    size += bytes.length
  }

  write('%PDF-1.4\n%âãÏÓ\n')
  const offsets = objects.map((object, index) => {
    const offset = size
    write(`${index + 1} 0 obj\n`)
    object.forEach(write)
    write('\nendobj\n')
    return offset
  })
  const tableOffset = size
  write(`xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`)
  for (const offset of offsets) write(`${String(offset).padStart(10, '0')} 00000 n \n`)
  write(`trailer\n<< /Size ${objects.length + 1} /Root 1 0 R /Info ${objects.length} 0 R >>\n`)
  write(`startxref\n${tableOffset}\n%%EOF\n`)
  return new Blob(parts, { type: 'application/pdf' })
}
