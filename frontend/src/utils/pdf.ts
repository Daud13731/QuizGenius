/**
 * Minimal dependency-free PDF writer.
 *
 * QuizGenius had no PDF library in package.json, so result reports are written
 * directly as a small PDF 1.4 file (Helvetica, text + rectangles). This keeps
 * generation local, instant and free of any external service.
 */

const PAGE_WIDTH = 595.28 // A4
const PAGE_HEIGHT = 841.89
const MARGIN_LEFT = 48
const MARGIN_RIGHT = 48
const MARGIN_TOP = 52
const MARGIN_BOTTOM = 56
const CONTENT_WIDTH = PAGE_WIDTH - MARGIN_LEFT - MARGIN_RIGHT

const ACCENT: RGB = [0.39, 0.4, 0.95] // QuizGenius indigo
const TEXT: RGB = [0.09, 0.09, 0.11]
const MUTED: RGB = [0.42, 0.45, 0.5]
const SUCCESS: RGB = [0.06, 0.6, 0.38]
const DANGER: RGB = [0.83, 0.2, 0.2]

/** Muted grey used for labels and empty states. */
export const PDF_MUTED: RGB = MUTED

type RGB = [number, number, number]

// Helvetica advance widths (units per 1000) for accurate line wrapping.
const HELVETICA_WIDTHS: Record<string, number> = {
  ' ': 278, '!': 278, '"': 355, '#': 556, $: 556, '%': 889, '&': 667, "'": 191,
  '(': 333, ')': 333, '*': 389, '+': 584, ',': 278, '-': 333, '.': 278, '/': 278,
  ':': 278, ';': 278, '<': 584, '=': 584, '>': 584, '?': 556, '@': 1015,
  '[': 278, '\\': 278, ']': 278, '^': 469, _: 556, '`': 333,
  '{': 334, '|': 260, '}': 334, '~': 584,
  A: 667, B: 667, C: 722, D: 722, E: 667, F: 611, G: 778, H: 722, I: 278, J: 500,
  K: 667, L: 556, M: 833, N: 722, O: 778, P: 667, Q: 778, R: 722, S: 667, T: 611,
  U: 722, V: 667, W: 944, X: 667, Y: 667, Z: 611,
  a: 556, b: 556, c: 500, d: 556, e: 556, f: 278, g: 556, h: 556, i: 222, j: 222,
  k: 500, l: 222, m: 833, n: 556, o: 556, p: 556, q: 556, r: 333, s: 500, t: 278,
  u: 556, v: 500, w: 722, x: 500, y: 500, z: 500,
}

const DIGIT_WIDTH = 556

function charWidth(char: string): number {
  if (char >= '0' && char <= '9') return DIGIT_WIDTH
  return HELVETICA_WIDTHS[char] ?? 556
}

function textWidth(text: string, fontSize: number, bold: boolean): number {
  let total = 0
  for (const char of text) total += charWidth(char)
  return (total * fontSize * (bold ? 1.06 : 1)) / 1000
}

/** Width of a string in points, exported for wrapping tests. */
export function measureText(text: string, fontSize: number, bold = false): number {
  return textWidth(text, fontSize, bold)
}

/** Replace characters a WinAnsi PDF font cannot render. */
function sanitizeText(text: string): string {
  let out = ''
  for (const char of String(text ?? '')) {
    const code = char.charCodeAt(0)
    if (code === 10 || code === 13) {
      out += ' '
    } else if (code >= 32 && code <= 126) {
      out += char
    } else if (code >= 160 && code <= 255) {
      out += char
    } else {
      out += '?'
    }
  }
  return out
}

function escapePdf(text: string): string {
  return text.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)')
}

export function wrapText(text: string, fontSize: number, maxWidth: number, bold = false): string[] {
  const words = sanitizeText(text).split(/\s+/).filter(Boolean)
  if (words.length === 0) return ['']

  const lines: string[] = []
  let current = ''
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word
    if (textWidth(candidate, fontSize, bold) <= maxWidth || !current) {
      current = candidate
    } else {
      lines.push(current)
      current = word
    }
  }
  if (current) lines.push(current)
  return lines
}

export interface PdfField {
  label: string
  value: string
}

/**
 * Builds a single document. Call the drawing methods in order; page breaks are
 * handled automatically and page numbers are stamped on every page.
 */
export class PdfReport {
  private pages: string[][] = []
  private streams: string[] = []
  private cursorY = PAGE_HEIGHT - MARGIN_TOP

  constructor() {
    this.addPage()
  }

  private addPage(): void {
    this.pages.push([])
    this.cursorY = PAGE_HEIGHT - MARGIN_TOP
  }

  private draw(ops: string): void {
    this.pages[this.pages.length - 1].push(ops)
  }

  private ensureSpace(height: number): void {
    if (this.cursorY - height < MARGIN_BOTTOM) this.addPage()
  }

  get pageCount(): number {
    return this.pages.length
  }

  setFill(color: RGB): void {
    this.draw(`${color[0]} ${color[1]} ${color[2]} rg`)
  }

  /** Filled rectangle using PDF coordinates (origin bottom-left). */
  rect(x: number, y: number, width: number, height: number, color: RGB): void {
    this.setFill(color)
    this.draw(`${x.toFixed(2)} ${y.toFixed(2)} ${width.toFixed(2)} ${height.toFixed(2)} re f`)
  }

  raw(text: string, options: { size?: number; bold?: boolean; color?: RGB; indent?: number; gap?: number } = {}): void {
    const { size = 10.5, bold = false, color = TEXT, indent = 0, gap = 4 } = options
    this.ensureSpace(size + gap)
    this.cursorY -= size
    this.setFill(color)
    const font = bold ? '/F2' : '/F1'
    this.draw(
      `BT ${font} ${size} Tf 1 0 0 1 ${(MARGIN_LEFT + indent).toFixed(2)} ${this.cursorY.toFixed(2)} Tm (${escapePdf(
        sanitizeText(text)
      )}) Tj ET`
    )
    this.cursorY -= gap
  }

  paragraph(text: string, options: { size?: number; bold?: boolean; color?: RGB; indent?: number; gap?: number } = {}): void {
    const { size = 10.5, bold = false, color = TEXT, indent = 0, gap = 10 } = options
    for (const line of wrapText(text, size, CONTENT_WIDTH - indent, bold)) {
      this.raw(line, { size, bold, color, indent, gap: gap / 2 })
    }
    this.cursorY -= gap / 2
  }

  /** Branded header with the accent bar; also used on the first page only. */
  header(title: string, subtitle: string): void {
    this.rect(MARGIN_LEFT, this.cursorY - 46, 4, 46, ACCENT)
    this.cursorY -= 4
    this.raw(title, { size: 20, bold: true, color: ACCENT, gap: 2 })
    this.raw(subtitle, { size: 12, color: MUTED, gap: 14 })
    this.rect(MARGIN_LEFT, this.cursorY, CONTENT_WIDTH, 1, [0.85, 0.86, 0.9])
    this.cursorY -= 16
  }

  sectionTitle(title: string): void {
    this.ensureSpace(34)
    this.cursorY -= 6
    this.raw(title.toUpperCase(), { size: 10, bold: true, color: ACCENT, gap: 6 })
  }

  /** Two-column label/value grid. */
  fields(items: PdfField[]): void {
    const columnWidth = (CONTENT_WIDTH - 16) / 2
    for (let index = 0; index < items.length; index += 2) {
      const pair = items.slice(index, index + 2)
      this.ensureSpace(30)
      const rowTop = this.cursorY
      pair.forEach((field, column) => {
        const x = MARGIN_LEFT + column * (columnWidth + 16)
        this.setFill(MUTED)
        this.draw(`BT /F1 8.5 Tf 1 0 0 1 ${x} ${rowTop.toFixed(2)} Tm (${escapePdf(
          sanitizeText(field.label.toUpperCase())
        )}) Tj ET`)
        const valueLines = wrapText(field.value || '—', 11, columnWidth, false)
        this.setFill(TEXT)
        valueLines.slice(0, 2).forEach((line, lineIndex) => {
          this.draw(
            `BT /F1 11 Tf 1 0 0 1 ${x} ${(rowTop - 14 - lineIndex * 14).toFixed(2)} Tm (${escapePdf(line)}) Tj ET`
          )
        })
      })
      this.cursorY = rowTop - 34
    }
  }

  /** Question block used by the per-question detail section. */
  questionBlock(index: number, questionText: string, studentAnswer: string, correctAnswer: string, isCorrect: boolean, points: string): void {
    this.ensureSpace(96)

    // Question card background + accent edge
    this.rect(MARGIN_LEFT, this.cursorY - 74, CONTENT_WIDTH, 74, [0.965, 0.968, 0.98])
    this.rect(MARGIN_LEFT, this.cursorY - 74, 3, 74, isCorrect ? SUCCESS : DANGER)

    const innerLeft = MARGIN_LEFT + 14
    const innerWidth = CONTENT_WIDTH - 28

    this.setFill(ACCENT)
    this.draw(`BT /F2 9 Tf 1 0 0 1 ${innerLeft} ${(this.cursorY - 16).toFixed(2)} Tm (${escapePdf(
      `QUESTION ${index}`
    )}) Tj ET`)

    this.setFill(isCorrect ? SUCCESS : DANGER)
    this.draw(`BT /F2 9 Tf 1 0 0 1 ${(MARGIN_LEFT + CONTENT_WIDTH - 100).toFixed(2)} ${(
      this.cursorY - 16
    ).toFixed(2)} Tm (${escapePdf(`${isCorrect ? 'CORRECT' : 'INCORRECT'} - ${points}`)}) Tj ET`)

    let y = this.cursorY - 30
    const writeLines = (label: string, value: string, color: RGB, bold = false) => {
      this.setFill(MUTED)
      this.draw(`BT /F1 8.5 Tf 1 0 0 1 ${innerLeft} ${y.toFixed(2)} Tm (${escapePdf(
        sanitizeText(label.toUpperCase())
      )}) Tj ET`)
      y -= 12
      const lines = wrapText(value, 10, innerWidth, bold).slice(0, 3)
      lines.forEach((line) => {
        this.setFill(color)
        this.draw(`BT /F1 10 Tf 1 0 0 1 ${innerLeft} ${y.toFixed(2)} Tm (${escapePdf(line)}) Tj ET`)
        y -= 13
      })
      y -= 4
    }

    writeLines('Question', questionText, TEXT)
    writeLines('Student Answer', studentAnswer, isCorrect ? SUCCESS : DANGER)
    if (!isCorrect) writeLines('Correct Answer', correctAnswer, ACCENT)

    this.cursorY = Math.min(this.cursorY - 84, y - 6)
  }

  /** Assembles the PDF binary and returns it as a Blob. */
  toBlob(): Blob {
    // Page footers are stamped once the page count is known.
    const totalPages = this.pages.length
    this.pages.forEach((ops, index) => {
      const footer = [
        `${MUTED[0]} ${MUTED[1]} ${MUTED[2]} rg`,
        `BT /F1 8.5 Tf 1 0 0 1 ${MARGIN_LEFT} ${MARGIN_BOTTOM - 22} Tm (${escapePdf(
          'Generated by QuizGenius'
        )}) Tj ET`,
        `BT /F1 8.5 Tf 1 0 0 1 ${(PAGE_WIDTH - MARGIN_RIGHT - 60).toFixed(2)} ${MARGIN_BOTTOM - 22} Tm (${escapePdf(
          `Page ${index + 1} of ${totalPages}`
        )}) Tj ET`,
      ]
      ops.push(...footer)
      this.streams[index] = ops.join('\n')
    })

    const objects: string[] = []
    const pageObjectNumbers: number[] = []

    const fontRegular = 3
    const fontBold = 4
    const firstPageObject = 5

    objects.push('<< /Type /Catalog /Pages 2 0 R >>') // 1
    objects.push('') // 2 (pages, filled below)
    objects.push('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>')
    objects.push('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>')

    this.streams.forEach((stream, index) => {
      const pageNumber = firstPageObject + index * 2
      pageObjectNumbers.push(pageNumber)
      objects.push(
        `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PAGE_WIDTH} ${PAGE_HEIGHT}] ` +
          `/Resources << /Font << /F1 ${fontRegular} 0 R /F2 ${fontBold} 0 R >> >> ` +
          `/Contents ${pageNumber + 1} 0 R >>`
      )
      const content = `q\n${stream}\nQ`
      objects.push(`<< /Length ${content.length} >>\nstream\n${content}\nendstream`)
    })

    objects[1] = `<< /Type /Pages /Kids [${pageObjectNumbers.map((n) => `${n} 0 R`).join(' ')}] /Count ${pageObjectNumbers.length} >>`

    let pdf = '%PDF-1.4\n'
    const offsets: number[] = []
    objects.forEach((body, index) => {
      offsets.push(pdf.length)
      pdf += `${index + 1} 0 obj\n${body}\nendobj\n`
    })

    const xrefOffset = pdf.length
    pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`
    offsets.forEach((offset) => {
      pdf += `${String(offset).padStart(10, '0')} 00000 n \n`
    })
    pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`

    // PDF syntax offsets and stream lengths are byte based, so the file is
    // written as latin1 (one byte per character) instead of UTF-8.
    const bytes = new Uint8Array(pdf.length)
    for (let index = 0; index < pdf.length; index += 1) {
      bytes[index] = pdf.charCodeAt(index) & 0xff
    }
    return new Blob([bytes], { type: 'application/pdf' })
  }
}

/** Downloads a blob under a filesystem-safe name. */
export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

/** "Daud Khan_Machine Learning_Quiz_Result.pdf" style filenames. */
export function resultFileName(studentName: string, quizTitle: string): string {
  const clean = (value: string) =>
    String(value || '')
      .replace(/[\\/:*?"<>|]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
  const student = clean(studentName) || 'Student'
  const quiz = clean(quizTitle) || 'Quiz'
  return `${student}_${quiz}_Result.pdf`
}