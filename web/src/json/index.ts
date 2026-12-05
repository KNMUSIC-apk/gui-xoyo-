import layoutSchema from '../../../schema/layout.schema.json'
import { createLayoutValidator } from './validate'

/** Bộ kiểm tra dùng chung cho trình duyệt. Schema lấy trực tiếp từ `schema/layout.schema.json`. */
export const validateLayout = createLayoutValidator(layoutSchema)

export { checkLayoutText, exportLayout, type GateResult } from './pipeline'
export { serializeLayout } from './serialize'
export { parseJsonText, MAX_LAYOUT_BYTES } from './parse'
export { tokenize, type Token, type TokenKind } from './highlight'
export { LAUNCHER_KINDS, EDITOR_ONLY_KINDS, isEditorOnlyKind } from './kinds'
export { migrateToCurrent } from './migrate'
export type { JsonIssue, IssueSource } from './issues'
export type { LayoutValidator } from './validate'
