import { useNavigate } from 'react-router-dom'
import { useProjectsStore } from '../stores/projectsStore'
import { useToastStore } from '../stores/toastStore'

/** Hành động dự án dùng chung: mở, nhân bản, xóa. Mỗi hành động có thông báo. */
export function useProjectActions() {
  const navigate = useNavigate()
  const duplicate = useProjectsStore((s) => s.duplicateProject)
  const remove = useProjectsStore((s) => s.deleteProject)
  const push = useToastStore((s) => s.push)

  return {
    open: (id: string) => navigate(`/editor/${id}`),

    duplicate: (id: string) => {
      const copy = duplicate(id)
      if (copy) push(`Đã nhân bản thành "${copy.name}"`, 'success')
      else push('Không tìm thấy dự án', 'error')
    },

    remove: (id: string, name: string) => {
      const ok = remove(id)
      if (ok) push(`Đã xóa "${name}"`, 'success')
      else push('Không xóa được dự án', 'error')
    },
  }
}
