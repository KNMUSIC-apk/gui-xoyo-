import type { JsonIssue } from './issues'

/** Giới hạn cứng, khớp LayoutValidator (Android): 256 KB. */
export const MAX_LAYOUT_BYTES = 256 * 1024

export type ParseOutcome = { ok: true; value: unknown } | { ok: false; issues: JsonIssue[] }

/** Đổi vị trí ký tự thành dòng và cột (đều bắt đầu từ 1). */
export function toLineColumn(text: string, position: number): { line: number; column: number } {
  let line = 1
  let column = 1
  const end = Math.min(position, text.length)
  for (let i = 0; i < end; i++) {
    if (text.charAt(i) === '\n') {
      line++
      column = 1
    } else {
      column++
    }
  }
  return { line, column }
}

function errorPosition(message: string): number | undefined {
  const m = /position (\d+)/.exec(message)
  return m?.[1] !== undefined ? Number(m[1]) : undefined
}

/** Kiểm kích thước, rồi parse JSON. Lỗi cú pháp có dòng và cột. */
export function parseJsonText(text: string): ParseOutcome {
  const bytes = new TextEncoder().encode(text).length
  if (bytes > MAX_LAYOUT_BYTES) {
    return {
      ok: false,
      issues: [
        {
          path: '$',
          message: `File quá lớn: ${bytes} byte (tối đa ${MAX_LAYOUT_BYTES})`,
          source: 'parse',
        },
      ],
    }
  }
  try {
    return { ok: true, value: JSON.parse(text) as unknown }
  } catch (e) {
    const message = e instanceof Error ? e.message : String(e)
    const pos = errorPosition(message)
    const at = pos === undefined ? undefined : toLineColumn(text, pos)
    return {
      ok: false,
      issues: [
        {
          path: '$',
          message: `JSON không hợp lệ: ${message}`,
          source: 'parse',
          line: at?.line,
          column: at?.column,
        },
      ],
    }
  }
}
