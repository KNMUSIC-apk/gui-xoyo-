import { Panel } from '../components/ui/Panel'

// Giai đoạn 1: chỉ có khung. Canvas, bảng thuộc tính và tab code sẽ làm ở giai đoạn sau.
export function EditorPage() {
  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-2xl font-bold">Trình chỉnh sửa</h1>
      <Panel>
        <p className="text-sm text-text-muted">Chưa có nội dung. Sẽ thêm ở giai đoạn sau.</p>
      </Panel>
    </div>
  )
}
