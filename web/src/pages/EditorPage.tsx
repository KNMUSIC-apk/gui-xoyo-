import { ArrowLeft, Copy, FolderOpen, Trash2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ConfirmDialog } from '../components/common/ConfirmDialog'
import { EmptyState } from '../components/common/EmptyState'
import { Button } from '../components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card'
import { Input } from '../components/ui/input'
import { Badge } from '../components/ui/badge'
import { useProjectActions } from '../projects/useProjectActions'
import { normalizeProjectName } from '../lib/validation'
import { downloadJson, safeFileName } from '../lib/download'
import { useProjectsStore } from '../stores/projectsStore'
import { useToastStore } from '../stores/toastStore'
import { findTemplate } from '../templates/templates'
import type { ComponentNode, LayoutDocument } from '../schema/layout'
import { cn } from '../lib/cn'

// Tỉ lệ thu nhỏ khi xem trước. Chỉ là bản phác, không phải render thật của launcher.
const PREVIEW_SCALE = 0.3
const PREVIEW_WIDTH = 1280
const PREVIEW_HEIGHT = 720

export function EditorPage() {
  const { projectId } = useParams()
  const navigate = useNavigate()
  const project = useProjectsStore((s) => (projectId ? s.projects.find((p) => p.id === projectId) : undefined))
  const markOpened = useProjectsStore((s) => s.markOpened)
  const renameProject = useProjectsStore((s) => s.renameProject)
  const push = useToastStore((s) => s.push)
  const actions = useProjectActions()
  const [confirmDelete, setConfirmDelete] = useState(false)

  const foundId = project?.id

  // Ghi nhận lần mở để mục Gần đây đúng thứ tự.
  useEffect(() => {
    if (foundId) markOpened(foundId)
  }, [foundId, markOpened])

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

  if (!project) {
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

  return (
    <EditorBody
      key={project.id}
      projectName={project.name}
      templateName={findTemplate(project.templateId).name}
      document={project.document}
      onRename={(raw) => {
        const normalized = normalizeProjectName(raw)
        if (!normalized) {
          push('Tên dự án cần từ 1 đến 60 ký tự', 'error')
          return false
        }
        if (normalized === project.name) return true
        renameProject(project.id, normalized)
        push('Đã đổi tên dự án', 'success')
        return true
      }}
      onBack={() => navigate('/projects')}
      onDuplicate={() => actions.duplicate(project.id)}
      onExport={() => {
        downloadJson(`${safeFileName(project.name)}.json`, project.document)
        push('Đã xuất bố cục JSON', 'success')
      }}
      onDelete={() => setConfirmDelete(true)}
      confirmDelete={confirmDelete}
      setConfirmDelete={setConfirmDelete}
      onConfirmDelete={() => {
        actions.remove(project.id, project.name)
        navigate('/projects')
      }}
    />
  )
}

interface EditorBodyProps {
  projectName: string
  templateName: string
  document: LayoutDocument
  onRename: (raw: string) => boolean
  onBack: () => void
  onDuplicate: () => void
  onExport: () => void
  onDelete: () => void
  confirmDelete: boolean
  setConfirmDelete: (open: boolean) => void
  onConfirmDelete: () => void
}

function EditorBody({
  projectName,
  templateName,
  document,
  onRename,
  onBack,
  onDuplicate,
  onExport,
  onDelete,
  confirmDelete,
  setConfirmDelete,
  onConfirmDelete,
}: EditorBodyProps) {
  const [draft, setDraft] = useState(projectName)
  const components: ComponentNode[] = document.screens.home?.components ?? []

  function commit() {
    const trimmed = draft.trim()
    if (!onRename(trimmed)) {
      setDraft(projectName)
      return
    }
    setDraft(normalizeProjectName(trimmed) ?? projectName)
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-center gap-2">
          <Button variant="ghost" size="icon" onClick={onBack} aria-label="Quay lại danh sách">
            <ArrowLeft />
          </Button>
          <Input
            aria-label="Tên dự án"
            value={draft}
            maxLength={80}
            onChange={(e) => setDraft(e.target.value)}
            onBlur={commit}
            onKeyDown={(e) => {
              if (e.key === 'Enter') e.currentTarget.blur()
              if (e.key === 'Escape') setDraft(projectName)
            }}
            className="h-10 max-w-md border-transparent bg-transparent px-2 type-display hover:border-input focus-visible:border-input"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={onDuplicate}>
            <Copy /> Nhân bản
          </Button>
          <Button variant="outline" size="sm" onClick={onExport}>
            Xuất JSON
          </Button>
          <Button variant="destructive" size="sm" onClick={onDelete}>
            <Trash2 /> Xóa
          </Button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_300px]">
        <Card className="overflow-hidden">
          <CardHeader className="flex-row items-center justify-between">
            <CardTitle>Xem trước · Màn hình chính</CardTitle>
            <Badge variant="outline">{templateName}</Badge>
          </CardHeader>
          <CardContent className="flex justify-center p-4 sm:p-6">
            <div
              className="relative overflow-hidden rounded-md border border-border bg-background"
              style={{ width: PREVIEW_WIDTH * PREVIEW_SCALE, height: PREVIEW_HEIGHT * PREVIEW_SCALE, maxWidth: '100%' }}
              role="img"
              aria-label={`Xem trước: ${components.length} thành phần`}
            >
              {components.length === 0 && (
                <div className="absolute inset-0 flex items-center justify-center text-xs text-muted-foreground">
                  Chưa có thành phần
                </div>
              )}
              {components.map((c) => (
                <div
                  key={c.id}
                  title={c.id}
                  className={cn(
                    'absolute rounded-sm border border-primary/60 bg-primary/10',
                    c.kind === 'sidebar' && 'bg-card',
                  )}
                  style={{
                    left: (c.x ?? 0) * PREVIEW_SCALE,
                    top: (c.y ?? 0) * PREVIEW_SCALE,
                    width: c.w === 'fill' || c.w === undefined ? '100%' : c.w * PREVIEW_SCALE,
                    height: c.h === 'fill' || c.h === undefined ? '100%' : c.h * PREVIEW_SCALE,
                    zIndex: c.z ?? 0,
                    display: c.visible === false ? 'none' : undefined,
                  }}
                />
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Thành phần</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-2">
            {components.length === 0 ? (
              <p className="type-body text-muted-foreground">Chưa có thành phần nào.</p>
            ) : (
              <ul className="flex flex-col gap-2">
                {components.map((c) => (
                  <li key={c.id} className="rounded-md border border-border bg-background px-3 py-2">
                    <div className="truncate font-mono text-xs text-foreground">{c.id}</div>
                    <div className="mt-0.5 text-xs text-muted-foreground">
                      {c.kind}
                      {c.action ? ` · ${c.action}` : ''}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>

      <ConfirmDialog
        open={confirmDelete}
        onOpenChange={setConfirmDelete}
        title="Xóa dự án?"
        description={`"${projectName}" sẽ bị xóa vĩnh viễn.`}
        confirmLabel="Xóa dự án"
        onConfirm={onConfirmDelete}
      />
    </div>
  )
}
