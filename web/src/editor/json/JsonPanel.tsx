import { useEffect, useMemo, useRef, useState, type UIEvent } from 'react'
import { Badge } from '../../components/ui/badge'
import { Button } from '../../components/ui/button'
import { MAX_LAYOUT_BYTES, checkLayoutText, parseJsonText, serializeLayout, tokenize, validateLayout, type JsonIssue, type Token } from '../../json'
import { cn } from '../../lib/cn'
import { useToastStore } from '../../stores/toastStore'
import { useEditorStore } from '../editorStore'
import { applyDocumentToEditor, currentDocument } from '../persistence'
import { exportCurrentDocument } from './exportCurrent'

const TOKEN_CLASS: Record<Token['kind'], string> = {
  key: 'text-sky-300',
  string: 'text-emerald-300',
  number: 'text-amber-300',
  bool: 'text-fuchsia-300',
  null: 'text-fuchsia-300',
  punct: 'text-muted-foreground',
  space: '',
  other: 'text-red-400',
}

const SOURCE_LABEL: Record<JsonIssue['source'], string> = {
  parse: 'Cú pháp',
  schema: 'Schema',
  compat: 'Launcher',
}

/** Text JSON của canvas hiện tại. */
function canvasText(): string {
  const doc = currentDocument()
  return doc ? serializeLayout(doc) : ''
}

interface JsonPanelProps {
  projectId: string
  projectName: string
}

/**
 * Trình soạn JSON hai chiều.
 * - Canvas đổi, JSON chưa sửa tay: JSON tự cập nhật.
 * - Bấm "Áp dụng": JSON hợp lệ thì đưa vào canvas. Không hợp lệ thì giữ nguyên canvas và báo lỗi.
 * Dữ liệu nội bộ editor không nằm trong JSON này.
 */
export function JsonPanel({ projectId, projectName }: JsonPanelProps) {
  const push = useToastStore((s) => s.push)
  const [text, setText] = useState(canvasText)
  const [dirty, setDirty] = useState(false)
  const [issues, setIssues] = useState<JsonIssue[]>([])
  const [valid, setValid] = useState(true)
  const dirtyRef = useRef(false)
  const applyingRef = useRef(false)
  const taRef = useRef<HTMLTextAreaElement>(null)
  const preRef = useRef<HTMLPreElement>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    dirtyRef.current = dirty
  }, [dirty])

  // Canvas -> JSON. Bỏ qua khi đang áp dụng JSON (tránh ghi đè chính mình).
  useEffect(
    () =>
      useEditorStore.subscribe((s, prev) => {
        if (applyingRef.current || dirtyRef.current) return
        if (s.nodes === prev.nodes && s.order === prev.order && s.base === prev.base) return
        setText(canvasText())
      }),
    [],
  )

  // Kiểm tra trực tiếp, chờ 250 ms sau lần gõ cuối.
  useEffect(() => {
    const t = window.setTimeout(() => {
      const r = checkLayoutText(text, validateLayout)
      setValid(r.ok)
      setIssues(r.ok ? [] : r.issues)
    }, 250)
    return () => window.clearTimeout(t)
  }, [text])

  const tokens = useMemo(() => tokenize(text), [text])

  function apply() {
    const r = checkLayoutText(text, validateLayout)
    if (!r.ok) {
      setIssues(r.issues)
      setValid(false)
      push(`JSON còn ${r.issues.length} lỗi. Canvas giữ nguyên`, 'error')
      return
    }
    applyingRef.current = true
    try {
      applyDocumentToEditor(projectId, r.doc)
    } finally {
      applyingRef.current = false
    }
    setText(serializeLayout(r.doc))
    setDirty(false)
    setIssues([])
    setValid(true)
    push('Đã áp dụng JSON vào canvas', 'success')
  }

  function resync() {
    setText(canvasText())
    setDirty(false)
  }

  function format() {
    const p = parseJsonText(text)
    if (!p.ok) {
      setIssues(p.issues)
      return
    }
    setText(JSON.stringify(p.value, null, 2) + '\n')
    setDirty(true)
  }

  async function importFile(file: File) {
    if (file.size > MAX_LAYOUT_BYTES) {
      setIssues([{ path: '$', message: `File quá lớn: ${file.size} byte (tối đa ${MAX_LAYOUT_BYTES})`, source: 'parse' }])
      return
    }
    setText(await file.text())
    setDirty(true)
    push(`Đã đọc ${file.name}. Bấm "Áp dụng vào canvas" để dùng`, 'success')
  }

  function download() {
    const r = exportCurrentDocument(projectName)
    if (!r.ok) {
      setIssues(r.issues)
      push('Không xuất được: dữ liệu chưa hợp lệ cho launcher', 'error')
      return
    }
    push('Đã tải JSON', 'success')
  }

  function jumpTo(line: number, column: number) {
    const ta = taRef.current
    if (!ta) return
    let pos = 0
    let l = 1
    while (l < line && pos < ta.value.length) {
      if (ta.value.charAt(pos) === '\n') l++
      pos++
    }
    const offset = Math.min(ta.value.length, pos + column - 1)
    ta.focus()
    ta.setSelectionRange(offset, offset)
  }

  function syncScroll(e: UIEvent<HTMLTextAreaElement>) {
    const pre = preRef.current
    if (!pre) return
    pre.scrollTop = e.currentTarget.scrollTop
    pre.scrollLeft = e.currentTarget.scrollLeft
  }

  return (
    <div className="flex min-w-0 flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <Badge variant="outline" className={cn(valid ? 'text-emerald-300' : 'text-red-400')}>
          {valid ? 'Hợp lệ' : `${issues.length} lỗi`}
        </Badge>
        {dirty && <Badge variant="outline">Chưa áp dụng</Badge>}
        <div className="ml-auto flex flex-wrap gap-2">
          <Button size="sm" variant="outline" onClick={resync}>
            Lấy từ canvas
          </Button>
          <Button size="sm" variant="outline" onClick={format}>
            Định dạng
          </Button>
          <Button size="sm" variant="outline" onClick={() => fileRef.current?.click()}>
            Nhập file
          </Button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0]
              if (f) void importFile(f)
              e.currentTarget.value = ''
            }}
          />
          <Button size="sm" variant="secondary" onClick={apply} disabled={!dirty}>
            Áp dụng vào canvas
          </Button>
          <Button size="sm" onClick={download}>
            Tải JSON
          </Button>
        </div>
      </div>

      <div className="relative h-[420px] overflow-hidden rounded-md border border-input bg-muted/30 font-mono text-xs leading-5">
        <pre
          ref={preRef}
          aria-hidden
          className="pointer-events-none absolute inset-0 m-0 overflow-hidden whitespace-pre p-3"
        >
          {tokens.map((t, i) => (
            <span key={i} className={TOKEN_CLASS[t.kind]}>
              {t.text}
            </span>
          ))}
          {'\n'}
        </pre>
        <textarea
          ref={taRef}
          aria-label="Trình soạn JSON"
          value={text}
          spellCheck={false}
          wrap="off"
          onChange={(e) => {
            setText(e.target.value)
            setDirty(true)
          }}
          onScroll={syncScroll}
          className="absolute inset-0 m-0 h-full w-full resize-none overflow-auto whitespace-pre bg-transparent p-3 text-transparent caret-foreground outline-none"
        />
      </div>

      {issues.length > 0 && (
        <ul className="flex max-h-48 flex-col gap-1 overflow-y-auto rounded-md border border-red-400/50 p-1 text-xs">
          {issues.map((i, idx) => (
            <li key={idx}>
              <button
                type="button"
                disabled={i.line === undefined}
                onClick={() => i.line !== undefined && jumpTo(i.line, i.column ?? 1)}
                className="flex w-full flex-col items-start rounded px-2 py-1 text-left hover:bg-accent disabled:cursor-default disabled:hover:bg-transparent"
              >
                <span className="font-mono text-[11px] text-muted-foreground">
                  {SOURCE_LABEL[i.source]}
                  {i.line !== undefined ? ` · dòng ${i.line}, cột ${i.column ?? 1}` : ` · ${i.path}`}
                </span>
                <span>{i.message}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
