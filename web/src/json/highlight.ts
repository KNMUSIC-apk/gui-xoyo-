export type TokenKind = 'key' | 'string' | 'number' | 'bool' | 'null' | 'punct' | 'space' | 'other'

export interface Token {
  kind: TokenKind
  text: string
}

// Thứ tự nhánh quan trọng: chuỗi trước, rồi số, từ khóa, dấu, khoảng trắng, còn lại.
const TOKEN_RE =
  /("(?:\\.|[^"\\\n])*")(\s*:)?|(-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)|\b(true|false)\b|\b(null)\b|([{}[\],:])|(\s+)|([\s\S])/g

/** Tách text JSON thành token để tô màu. Nối lại các token luôn bằng text gốc. */
export function tokenize(text: string): Token[] {
  const out: Token[] = []
  for (const m of text.matchAll(TOKEN_RE)) {
    if (m[1] !== undefined) {
      if (m[2]) {
        out.push({ kind: 'key', text: m[1] })
        out.push({ kind: 'punct', text: m[2] })
      } else {
        out.push({ kind: 'string', text: m[1] })
      }
    } else if (m[3]) {
      out.push({ kind: 'number', text: m[3] })
    } else if (m[4]) {
      out.push({ kind: 'bool', text: m[4] })
    } else if (m[5]) {
      out.push({ kind: 'null', text: m[5] })
    } else if (m[6]) {
      out.push({ kind: 'punct', text: m[6] })
    } else if (m[7]) {
      out.push({ kind: 'space', text: m[7] })
    } else if (m[8]) {
      out.push({ kind: 'other', text: m[8] })
    }
  }
  return out
}
