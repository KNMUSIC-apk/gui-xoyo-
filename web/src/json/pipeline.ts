import type { LayoutDocument } from '../schema/layout'
import { launcherIssues } from './compat'
import type { JsonIssue } from './issues'
import { migrateToCurrent } from './migrate'
import { parseJsonText } from './parse'
import { serializeLayout } from './serialize'
import type { LayoutValidator } from './validate'

export type GateResult = { ok: true; doc: LayoutDocument; text: string } | { ok: false; issues: JsonIssue[] }

/**
 * Cổng kiểm tra dùng cho cả import lẫn export. Thứ tự giống LayoutValidator (Android):
 * kích thước, parse, migrate, schema, quy tắc launcher.
 */
export function checkLayoutText(text: string, validate: LayoutValidator): GateResult {
  const parsed = parseJsonText(text)
  if (!parsed.ok) return { ok: false, issues: parsed.issues }

  const migrated = migrateToCurrent(parsed.value)
  if (!migrated.ok) return { ok: false, issues: [migrated.issue] }

  const issues = [...validate(migrated.value), ...launcherIssues(migrated.value)]
  if (issues.length > 0) return { ok: false, issues }

  return { ok: true, doc: migrated.value as unknown as LayoutDocument, text }
}

/** Xuất: tạo text từ dữ liệu, rồi chạy lại cổng kiểm tra trên chính text đó. */
export function exportLayout(doc: LayoutDocument, validate: LayoutValidator): GateResult {
  return checkLayoutText(serializeLayout(doc), validate)
}
