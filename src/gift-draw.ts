import { PageSizes, PDFDocument, rgb, StandardFonts } from 'pdf-lib'

export async function giftDrawPdf(count: number): Promise<Uint8Array> {
  if (!Number.isSafeInteger(count) || count < 1) {
    throw new Error('Für die Druckvorlage muss mindestens eine Person beim Schrottwichteln mitmachen.')
  }

  const document = await PDFDocument.create()
  const font = await document.embedFont(StandardFonts.HelveticaBold)
  const [width, height] = PageSizes.A4
  const columns = 4
  const rows = 6
  const size = 120
  const left = (width - columns * size) / 2
  const top = (height + rows * size) / 2

  for (let index = 0; index < count; index++) {
    if (index % (columns * rows) === 0) document.addPage(PageSizes.A4)
    const page = document.getPage(document.getPageCount() - 1)
    const position = index % (columns * rows)
    const x = left + (position % columns) * size
    const y = top - (Math.floor(position / columns) + 1) * size
    const text = String(index + 1)
    const fontSize = Math.min(32, 32 * (size - 16) / font.widthOfTextAtSize(text, 32))
    page.drawRectangle({ x, y, width: size, height: size, borderColor: rgb(0, 0, 0), borderWidth: 0.6 })
    page.drawText(text, {
      x: x + (size - font.widthOfTextAtSize(text, fontSize)) / 2,
      y: y + (size - font.heightAtSize(fontSize)) / 2,
      size: fontSize,
      font,
      color: rgb(0, 0, 0),
    })
  }

  return document.save()
}
