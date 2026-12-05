import { downloadJson, safeFileName } from '../../lib/download'
import { exportLayout, validateLayout, type JsonIssue } from '../../json'
import { currentDocument } from '../persistence'

export type ExportResult = { ok: true } | { ok: false; issues: JsonIssue[] }

/**
 * Xuất file JSON cho launcher từ canvas hiện tại.
 * Chạy cổng kiểm tra trước. Có lỗi thì không tải file, trả về danh sách lỗi.
 */
export function exportCurrentDocument(projectName: string): ExportResult {
  const doc = currentDocument()
  if (!doc) {
    return { ok: false, issues: [{ path: '$', message: 'Chưa có dữ liệu để xuất', source: 'compat' }] }
  }
  const gate = exportLayout(doc, validateLayout)
  if (!gate.ok) return { ok: false, issues: gate.issues }
  downloadJson(`${safeFileName(projectName)}.json`, JSON.parse(gate.text) as unknown)
  return { ok: true }
}
