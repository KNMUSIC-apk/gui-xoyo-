import { create } from 'zustand'
import type { LayoutDocument } from '../schema/layout'
import { defaultLayout } from '../schema/defaultLayout'

// Trạng thái bố cục đang chỉnh. Giai đoạn 1: chỉ giữ bản mặc định và cho reset.
// Undo/redo và lưu file sẽ thêm ở giai đoạn sau.
interface LayoutState {
  document: LayoutDocument
  resetToDefault: () => void
}

export const useLayoutStore = create<LayoutState>()((set) => ({
  document: defaultLayout,
  resetToDefault: () => set({ document: defaultLayout }),
}))
