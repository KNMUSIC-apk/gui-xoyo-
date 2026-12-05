import type { LayoutDocument } from '../schema/layout'

/** Tổng số component trên mọi màn hình. */
export function countComponents(doc: LayoutDocument): number {
  return Object.values(doc.screens).reduce((n, s) => n + s.components.length, 0)
}
