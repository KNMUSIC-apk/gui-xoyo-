import { isObject } from './migrate'
import type { JsonIssue } from './issues'

/**
 * Quy tắc launcher mà schema JSON không diễn đạt đủ.
 * Khớp LayoutValidator (Android): id trùng, prop chỉ nhận nguyên thủy.
 * Kind và action đã có trong schema và enum.
 */
export function launcherIssues(value: unknown): JsonIssue[] {
  const issues: JsonIssue[] = []
  if (!isObject(value) || !isObject(value.screens)) return issues

  for (const [screenName, screen] of Object.entries(value.screens)) {
    if (!isObject(screen) || !Array.isArray(screen.components)) continue
    const seen = new Set<string>()
    screen.components.forEach((comp: unknown, i: number) => {
      if (!isObject(comp)) return
      const base = `$.screens.${screenName}.components[${i}]`

      if (typeof comp.id === 'string') {
        if (seen.has(comp.id)) {
          issues.push({ path: `${base}.id`, message: `Trùng id "${comp.id}"`, source: 'compat' })
        }
        seen.add(comp.id)
      }

      if (isObject(comp.props)) {
        for (const [key, v] of Object.entries(comp.props)) {
          const primitive = typeof v === 'string' || typeof v === 'number' || typeof v === 'boolean'
          if (!primitive) {
            issues.push({
              path: `${base}.props.${key}`,
              message: 'Prop chỉ nhận chuỗi, số hoặc bool',
              source: 'compat',
            })
          }
        }
      }
    })
  }
  return issues
}
