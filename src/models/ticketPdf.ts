import { createPdf } from './pdf'
import type { TicketDetails } from './visitors'

const WIDTH = 1200
const HEIGHT = 2400
const EDGE = 60
const INSET = EDGE + 60
const POSTER_BOTTOM = EDGE + 780
const STUB_TOP = POSTER_BOTTOM + 520
const QR_SIZE = 540
const JPEG_QUALITY = 0.95
const DISCLAIMER = 'Ingresso de demonstração, não vale entrada'

type Box = { x: number; y: number; width: number }

const outline = (shape: SVGGeometryElement) => {
  if (shape instanceof SVGPathElement) return new Path2D(shape.getAttribute('d') ?? '')
  const path = new Path2D()
  if (shape instanceof SVGRectElement) {
    const { x, y, width, height, rx } = shape
    path.roundRect(
      x.baseVal.value,
      y.baseVal.value,
      width.baseVal.value,
      height.baseVal.value,
      rx.baseVal.value,
    )
  }
  if (shape instanceof SVGCircleElement)
    path.arc(shape.cx.baseVal.value, shape.cy.baseVal.value, shape.r.baseVal.value, 0, 2 * Math.PI)
  if (shape instanceof SVGEllipseElement) {
    const { cx, cy, rx, ry } = shape
    path.ellipse(cx.baseVal.value, cy.baseVal.value, rx.baseVal.value, ry.baseVal.value, 0, 0, 2 * Math.PI)
  }
  return path
}

const drawSvg = (context: CanvasRenderingContext2D, svg: SVGSVGElement, { x, y, width }: Box) => {
  const toDrawing = svg.getScreenCTM()?.inverse()
  const scale = width / svg.viewBox.baseVal.width
  for (const shape of svg.querySelectorAll<SVGGeometryElement>('path, rect, circle, ellipse')) {
    const matrix = shape.getScreenCTM()
    if (!toDrawing || !matrix) continue
    const placed = new Path2D()
    placed.addPath(
      outline(shape),
      new DOMMatrix([scale, 0, 0, scale, x, y]).multiply(toDrawing.multiply(matrix)),
    )
    context.fillStyle = getComputedStyle(shape).fill
    context.fill(placed)
  }
}

export const createTicketPdf = async (ticket: TicketDetails, article: HTMLElement): Promise<File> => {
  const { concert } = ticket
  const address = `${concert.address}, ${concert.district}`
  const code = `Código ${ticket.code}`
  const paid = `Valor pago: ${ticket.total}`
  const [stage, qrCode] = article.querySelectorAll('svg')
  const canvas = document.createElement('canvas')
  canvas.width = WIDTH
  canvas.height = HEIGHT
  const context = canvas.getContext('2d')
  if (!context || !stage || !qrCode) throw new Error('Não há como desenhar o ingresso')

  for (const animation of article.getAnimations({ subtree: true })) animation.finish()

  const theme = getComputedStyle(document.documentElement)
  const color = (name: string) => theme.getPropertyValue(`--color-${name}`)
  const fillBox = (name: string, top: number, bottom: number) => {
    context.fillStyle = color(name)
    context.fillRect(EDGE, top, WIDTH - 2 * EDGE, bottom - top)
  }
  const write = (text: string, y: number, size: number, style: 'display' | 'sans', name = 'night') => {
    const font = (pixels: number) =>
      style === 'display' ? `italic 800 ${pixels}px Sansita` : `500 ${pixels}px "Hanken Grotesk"`
    context.font = font(size)
    context.font = font(size * Math.min(1, (WIDTH - 2 * INSET) / context.measureText(text).width))
    context.fillStyle = color(name)
    context.fillText(text, INSET, y)
  }

  context.fillStyle = color('room')
  context.fillRect(0, 0, WIDTH, HEIGHT)
  context.beginPath()
  context.roundRect(EDGE, EDGE, WIDTH - 2 * EDGE, HEIGHT - 2 * EDGE, 24)
  context.clip()

  const stageWidth = WIDTH - 2 * EDGE
  drawSvg(context, stage, { x: EDGE, y: POSTER_BOTTOM - (stageWidth * 5) / 8, width: stageWidth })
  write(concert.name, EDGE + 130, 120, 'display', 'light')

  fillBox('paper', POSTER_BOTTOM, STUB_TOP)
  write(concert.date, POSTER_BOTTOM + 95, 60, 'display')
  write(concert.doors, POSTER_BOTTOM + 150, 36, 'sans')
  write(concert.venue, POSTER_BOTTOM + 230, 46, 'sans')
  write(address, POSTER_BOTTOM + 282, 36, 'sans')
  write(concert.city, POSTER_BOTTOM + 330, 36, 'sans')
  write(ticket.holder, POSTER_BOTTOM + 412, 46, 'sans')
  write(paid, POSTER_BOTTOM + 464, 36, 'sans')

  fillBox('light', STUB_TOP, HEIGHT - EDGE)
  write(ticket.seatNames, STUB_TOP + 150, 130, 'display')
  write(ticket.seatDetails, STUB_TOP + 220, 40, 'sans')
  write(code, STUB_TOP + 285, 36, 'sans')
  write(DISCLAIMER, STUB_TOP + 335, 36, 'sans')
  drawSvg(context, qrCode, { x: (WIDTH - QR_SIZE) / 2, y: STUB_TOP + 395, width: QR_SIZE })

  context.strokeStyle = color('room')
  context.lineWidth = 5
  context.setLineDash([14, 14])
  context.beginPath()
  context.moveTo(EDGE, STUB_TOP)
  context.lineTo(WIDTH - EDGE, STUB_TOP)
  context.stroke()
  context.fillStyle = color('room')
  for (const x of [EDGE, WIDTH - EDGE]) {
    context.beginPath()
    context.arc(x, STUB_TOP, 34, 0, 2 * Math.PI)
    context.fill()
  }

  const image = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, 'image/jpeg', JPEG_QUALITY),
  )
  if (!image) throw new Error('O navegador não gerou a imagem do ingresso')
  const pdf = createPdf({
    jpeg: new Uint8Array(await image.arrayBuffer()),
    width: WIDTH,
    height: HEIGHT,
    title: `Ingresso para ${concert.name}`,
    lines: [
      concert.name,
      concert.date,
      concert.doors,
      concert.venue,
      address,
      concert.city,
      ticket.holder,
      paid,
      ticket.seatDetails,
      code,
      DISCLAIMER,
    ],
  })
  return new File([pdf], `ingresso-${ticket.code}.pdf`, { type: pdf.type })
}
