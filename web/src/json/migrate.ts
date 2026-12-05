import { LAYOUT_SCHEMA_VERSION } from '../schema/layout'
import type { JsonIssue } from './issues'

type Obj = Record<string, unknown>

export function isObject(v: unknown): v is Obj {
  return typeof v === 'object' && v !== null && !Array.isArray(v)
}

/**
 * Bước nâng cấp `v -> v+1`. Giống LayoutMigrations (Android).
 * Hiện chỉ có v1, nên chưa có bước nào. Khi có v2: thêm vào đây và tăng hằng số schema.
 */
const STEPS: Record<number, (raw: Obj) => Obj> = {}

export type MigrateResult = { ok: true; value: Obj } | { ok: false; issue: JsonIssue }

function fail(path: string, message: string): MigrateResult {
  return { ok: false, issue: { path, message, source: 'schema' } }
}

/** Đưa object về schemaVersion hiện tại. File mới hơn app thì từ chối. */
export function migrateToCurrent(root: unknown): MigrateResult {
  if (!isObject(root)) return fail('$', 'Cần là object')
  const v = root.schemaVersion
  if (v === undefined) return fail('$.schemaVersion', 'Thiếu schemaVersion')
  if (typeof v !== 'number' || !Number.isInteger(v)) {
    return fail('$.schemaVersion', 'schemaVersion phải là số nguyên')
  }
  if (v > LAYOUT_SCHEMA_VERSION) {
    return fail('$.schemaVersion', `File tạo bởi phiên bản mới hơn (${v}). Hãy cập nhật launcher`)
  }
  if (v < 1) return fail('$.schemaVersion', `schemaVersion không hợp lệ: ${v}`)

  let current: Obj = root
  let version = v
  while (version < LAYOUT_SCHEMA_VERSION) {
    const step = STEPS[version]
    if (!step) return fail('$.schemaVersion', `Không có migration từ ${version}`)
    current = step(current)
    version++
  }
  return { ok: true, value: current }
}
