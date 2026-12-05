export const MAX_PROJECT_NAME = 60

/** Chuẩn hóa tên dự án: bỏ khoảng trắng thừa. Trả null nếu rỗng hoặc quá dài. */
export function normalizeProjectName(raw: string): string | null {
  const name = raw.trim().replace(/\s+/g, ' ')
  if (name.length === 0 || name.length > MAX_PROJECT_NAME) return null
  return name
}
