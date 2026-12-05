/** Tạo id. Dùng randomUUID khi có (HTTPS/localhost); dự phòng khi chạy qua HTTP trong LAN. */
export function newId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
}
