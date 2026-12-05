import { FolderOpen } from 'lucide-react'
import { useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { EmptyState } from '../components/common/EmptyState'
import { Button } from '../components/ui/button'
import { EditorWorkspace } from '../editor/EditorWorkspace'
import { useProjectsStore } from '../stores/projectsStore'

export function EditorPage() {
  const { projectId } = useParams()
  const navigate = useNavigate()
  const exists = useProjectsStore((s) => !!projectId && s.projects.some((p) => p.id === projectId))
  const markOpened = useProjectsStore((s) => s.markOpened)

  // Ghi nhận lần mở để mục Gần đây đúng thứ tự.
  useEffect(() => {
    if (projectId && exists) markOpened(projectId)
  }, [projectId, exists, markOpened])

  if (!projectId) {
    return (
      <EmptyState
        icon={FolderOpen}
        title="Chưa chọn dự án"
        description="Mở một dự án từ danh sách để chỉnh sửa."
        action={
          <Button onClick={() => navigate('/projects')}>
            <FolderOpen /> Chọn dự án
          </Button>
        }
      />
    )
  }

  if (!exists) {
    return (
      <EmptyState
        icon={FolderOpen}
        title="Không tìm thấy dự án"
        description="Dự án có thể đã bị xóa hoặc được mở trên thiết bị khác."
        action={
          <Button variant="outline" onClick={() => navigate('/projects')}>
            Về danh sách dự án
          </Button>
        }
      />
    )
  }

  // key theo projectId: đổi dự án thì mount lại và nạp lại store.
  return <EditorWorkspace key={projectId} projectId={projectId} />
}
