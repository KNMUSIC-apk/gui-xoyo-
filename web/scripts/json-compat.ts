// Kiểm tra JSON engine bằng dữ liệu thật:
// - fixture lấy từ test Android (UiEditorSchemaTest) và examples/ của repo GUI.
// - các ca lỗi giống test Android: cùng đường dẫn lỗi.
// Chạy: npm run test:json. Thoát mã 1 nếu có ca sai.
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { DEFAULT_META, documentToSnapshot, snapshotToDocument } from '../src/editor/docMapping'
import { paletteItemFor } from '../src/editor/library'
import { exportLayout, checkLayoutText } from '../src/json/pipeline'
import { parseJsonText } from '../src/json/parse'
import { serializeLayout } from '../src/json/serialize'
import { migrateToCurrent } from '../src/json/migrate'
import { tokenize } from '../src/json/highlight'
import { createLayoutValidator } from '../src/json/validate'
import type { JsonIssue } from '../src/json/issues'
import type { LayoutDocument } from '../src/schema/layout'

const read = (rel: string) => readFileSync(fileURLToPath(new URL(rel, import.meta.url)), 'utf8')

const validate = createLayoutValidator(JSON.parse(read('../../schema/layout.schema.json')) as object)
const FIXTURE = read('./fixtures/xoyo-default-layout.json')

let failed = 0
let passed = 0
function check(name: string, ok: boolean, detail = ''): void {
  if (ok) {
    passed++
    console.log(`ok   ${name}`)
  } else {
    failed++
    console.log(`FAIL ${name}${detail ? ' :: ' + detail : ''}`)
  }
}

function issuesOf(text: string): JsonIssue[] {
  const r = checkLayoutText(text, validate)
  return r.ok ? [] : r.issues
}

function hasPath(issues: JsonIssue[], path: string): boolean {
  return issues.some((i) => i.path === path)
}

// 1. Dữ liệu thật phải qua cổng kiểm tra
const examples = ['../../examples/default-layout.json', '../../examples/theme-sample.json']
for (const rel of [...examples]) {
  const r = checkLayoutText(read(rel), validate)
  check(`mẫu hợp lệ: ${rel}`, r.ok, r.ok ? '' : JSON.stringify(r.issues))
}
const fixture = checkLayoutText(FIXTURE, validate)
check('fixture Android defaultLayout hợp lệ', fixture.ok, fixture.ok ? '' : JSON.stringify(fixture.issues))

// 2. Ca lỗi giống test Android: phải báo đúng đường dẫn
const sub = (from: string, to: string) => FIXTURE.replace(from, to)
const manyItems = Array.from({ length: 201 }, (_, i) => `{"id":"home.c${i}","kind":"text"}`).join(',')
const negatives: { name: string; text: string; path: string }[] = [
  { name: 'kind lạ', text: sub('"kind": "sidebar"', '"kind": "evil_widget"'), path: '$.screens.home.components[0].kind' },
  { name: 'action không cho phép', text: sub('NAVIGATE_SETTINGS', 'RUN_SHELL'), path: '$.screens.home.components[1].action' },
  { name: 'TOGGLE_SIDEBAR ở v1', text: sub('NAVIGATE_SETTINGS', 'TOGGLE_SIDEBAR'), path: '$.screens.home.components[1].action' },
  { name: 'id sai định dạng', text: sub('"home.sidebar"', '"Home Sidebar"'), path: '$.screens.home.components[0].id' },
  { name: 'id trùng', text: sub('"home.header.settings"', '"home.sidebar"'), path: '$.screens.home.components[1].id' },
  { name: 'màn hình chưa hỗ trợ', text: sub('"home": {', '"settings": {'), path: '$.screens.settings' },
  { name: 'prop lồng', text: sub('{"collapsedWidth": 72}', '{"nested": {"a": 1}}'), path: '$.screens.home.components[0].props.nested' },
  { name: 'x ngoài khoảng', text: sub('"x": 1200', '"x": 99999'), path: '$.screens.home.components[1].x' },
  { name: 'hex sai', text: sub('#FFB86B', 'red'), path: '$.theme.primary' },
  { name: 'z sai kiểu', text: sub('"z": 2', '"z": "two"'), path: '$.screens.home.components[1].z' },
  { name: 'khóa lạ ở gốc', text: sub('"theme"', '"script": "x", "theme"'), path: '$.script' },
  { name: 'khóa lạ trong theme', text: sub('"glass": true', '"glass": true, "shadow": 1'), path: '$.theme.shadow' },
  { name: 'schemaVersion mới hơn', text: sub('"schemaVersion": 1', '"schemaVersion": 99'), path: '$.schemaVersion' },
  { name: 'JSON hỏng', text: FIXTURE + '{', path: '$' },
  {
    name: 'vượt 200 component',
    text: `{"schemaVersion":1,"themeId":"a","screens":{"home":{"components":[${manyItems}]}}}`,
    path: '$.screens.home.components',
  },
  { name: 'file quá 256 KB', text: `{"x":"${'a'.repeat(260 * 1024)}"}`, path: '$' },
]
for (const n of negatives) {
  const issues = issuesOf(n.text)
  check(`lỗi đúng chỗ: ${n.name}`, hasPath(issues, n.path), `mong ${n.path}, có ${JSON.stringify(issues.map((i) => i.path))}`)
}

// 3. Kind chỉ có trong editor: không xuất được, báo rõ
const editorOnly = sub('"kind": "sidebar"', '"kind": "switch"')
const eo = issuesOf(editorOnly)
check('kind editor-only bị chặn', eo.some((i) => i.message.includes('chưa có trong XOYO')), JSON.stringify(eo))

// 4. Migration
check('migrate v1 giữ nguyên', migrateToCurrent({ schemaVersion: 1, themeId: 'a', screens: {} }).ok)
check('migrate v2 bị từ chối', !migrateToCurrent({ schemaVersion: 2, themeId: 'a', screens: {} }).ok)

// 5. Tô màu: nối token phải ra đúng text gốc
const joined = tokenize(FIXTURE)
  .map((t) => t.text)
  .join('')
check('tokenize giữ nguyên text', joined === FIXTURE)

// 6. Khớp nhau: vòng đi-về qua editor (canvas) giữ nguyên dữ liệu launcher
type Norm = Record<string, unknown>
function normalize(doc: LayoutDocument): Norm {
  const screens: Norm = {}
  for (const [name, screen] of Object.entries(doc.screens)) {
    screens[name] = screen.components
      .map((c, i) => ({ c, i }))
      .sort((a, b) => (a.c.z ?? 0) - (b.c.z ?? 0) || a.i - b.i)
      .map(({ c }) => {
        const def = paletteItemFor(c.kind)
        return {
          id: c.id,
          kind: c.kind,
          x: c.x ?? 0,
          y: c.y ?? 0,
          w: c.w ?? def.width,
          h: c.h ?? def.height,
          visible: c.visible ?? true,
          action: c.action,
          props: c.props ?? {},
        }
      })
  }
  return { themeId: doc.themeId, theme: doc.theme ?? null, screens }
}

const roundTrip = (rel: string, text: string) => {
  const parsed = parseJsonText(text)
  if (!parsed.ok) throw new Error('parse')
  const doc = parsed.value as LayoutDocument
  const back = snapshotToDocument(doc, documentToSnapshot(doc, DEFAULT_META))
  const same = JSON.stringify(normalize(back)) === JSON.stringify(normalize(doc))
  const gate = exportLayout(back, validate)
  check(`vòng đi-về canvas giữ dữ liệu: ${rel}`, same && gate.ok, gate.ok ? '' : JSON.stringify(gate.issues))
}
roundTrip('fixture Android', FIXTURE)
for (const rel of examples) roundTrip(rel, read(rel))

// 7. Export: text ra phải là JSON hợp lệ, và không chứa khóa nội bộ editor
const exp = exportLayout(JSON.parse(FIXTURE) as LayoutDocument, validate)
check('export có text hợp lệ', exp.ok && !serializeLayout(exp.doc).includes('"canvas"'))

console.log(`\n${passed} đạt, ${failed} lỗi`)
process.exitCode = failed === 0 ? 0 : 1
