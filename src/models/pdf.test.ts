import { expect, it } from 'vitest'
import { createPdf } from './pdf'

const jpeg = new Uint8Array([0xff, 0xd8, 0x00, 0x0a, 0xff, 0xd9])
const read = async (lines: string[]) => {
  const pdf = createPdf({ jpeg, width: 1200, height: 2100, title: 'Ingresso C4 (teste)', lines })
  const text = await new Promise<string>((resolve) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.readAsBinaryString(pdf)
  })
  return { pdf, text }
}

it('monta um PDF de uma página com a imagem inteira', async () => {
  const { pdf, text } = await read(['C4'])
  expect(pdf.type).toBe('application/pdf')
  expect(text).toMatch(/^%PDF-1\.\d/)
  expect(text.trimEnd()).toMatch(/%%EOF$/)
  expect(text).toContain('/MediaBox [0 0 360 630]')
  expect(text).toContain('/Width 1200 /Height 2100')
  expect(text).toContain(`stream\n${String.fromCharCode(...jpeg)}\nendstream`)
})

it('aponta cada objeto para a posição certa do arquivo', async () => {
  const { text } = await read(['Rita Prado', 'Código C16A4829'])
  const start = Number(/startxref\n(\d+)/.exec(text)?.[1])
  expect(text.slice(start, start + 4)).toBe('xref')
  const offsets = [...text.matchAll(/^(\d{10}) 00000 n/gm)].map((match) => Number(match[1]))
  expect(offsets.length).toBeGreaterThan(5)
  offsets.forEach((offset, index) =>
    expect(text.slice(offset, offset + 10)).toMatch(new RegExp(`^${index + 1} 0 obj`)),
  )
})

it('leva o texto para busca e leitor de tela, com acentos e sem quebrar o arquivo', async () => {
  const { text } = await read(['Código (A\\B)', 'Quarteto Meia-Luz', '李'])
  expect(text).toContain('(Código \\(A\\\\B\\)) Tj')
  expect(text).toContain('(Quarteto Meia-Luz) Tj')
  expect(text).toContain('(?) Tj')
  expect(text).toContain('/Title (Ingresso C4 \\(teste\\))')
  expect(text).toContain('/Lang (pt-BR)')
})
