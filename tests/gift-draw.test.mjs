import assert from 'node:assert/strict'
import { test } from 'node:test'
import { decodePDFRawStream, PDFArray, PDFDocument, PDFRawStream } from 'pdf-lib'
import { giftDrawPdf } from '../src/gift-draw.ts'

test('PDF contains one numbered cut-out per participant across A4 pages', async () => {
  for (const count of [1, 24, 25, 51]) {
    const pdf = await PDFDocument.load(await giftDrawPdf(count))
    assert.equal(pdf.getPageCount(), Math.ceil(count / 24))
    const numbers = []
    let boxes = 0
    for (const page of pdf.getPages()) {
      assert.deepEqual(page.getSize(), { width: 595.28, height: 841.89 })
      const contents = page.node.Contents()
      const references = contents instanceof PDFArray ? contents.asArray() : [contents]
      const operators = references.map(ref => {
        const stream = pdf.context.lookup(ref, PDFRawStream)
        return Buffer.from(decodePDFRawStream(stream).decode()).toString('ascii')
      }).join('\n')
      boxes += [...operators.matchAll(/120 120 l/g)].length
      numbers.push(...[...operators.matchAll(/<([0-9A-F]+)> Tj/g)]
        .map(match => Number(Buffer.from(match[1], 'hex').toString('ascii'))))
    }
    assert.equal(boxes, count)
    assert.deepEqual(numbers, Array.from({ length: count }, (_, index) => index + 1))
  }
})

test('PDF rejects an empty or invalid participant count', async () => {
  for (const count of [0, -1, 1.5, NaN]) {
    await assert.rejects(giftDrawPdf(count), /mindestens eine Person/)
  }
})
