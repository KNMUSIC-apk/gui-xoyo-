import {
  DndContext,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragMoveEvent,
} from '@dnd-kit/core'
import { ArrowLeft, Copy, Download } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ConfirmDialog } from '../components/common/ConfirmDialog'
import { Badge } from '../components/ui/badge'
import { Button } from '../components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card'
import { Input } from '../components/ui/input'
import { normalizeProjectName } from '../lib/validation'
import { useProjectActions } from '../projects/useProjectActions'
import { useProjectsStore } from '../stores/projectsStore'
import { useToastStore } from '../stores/toastStore'
import { COMPONENT_KINDS, type ComponentKind } from '../schema/layout'
import { findTemplate } from '../templates/templates'
import { ComponentPanel, PALETTE_PREFIX, addNodeOrToast } from './ComponentPanel'
import { CANVAS_DROP_ID, EditorCanvas } from './EditorCanvas'
import { EditorToolbar, fitZoom } from './EditorToolbar'
import { Inspector } from './Inspector'
import { LayersPanel } from './LayersPanel'
import { computeMoveDelta, useEditorStore } from './editorStore'
import { loadProjectIntoEditor, saveEditorNow, useEditorPersistence } from './persistence'
import { useEditorShortcuts } from './useEditorShortcuts'
import { JsonPanel } from './json/JsonPanel'
import { PhonePreview } from '../preview/PhonePreview'
import { ThemePanel } from './theme/ThemePanel'
import { TemplatePicker } from './TemplatePicker'
import { exportCurrentDocument } from './json/exportCurrent'

function isComponentKind(value: string): value is ComponentKind {
  return (COMPONENT_KINDS as readonly string[]).includes(value)
}

interface EditorWorkspaceProps {
  projectId: string
}

/** Màn hình editor: thanh dự án, sidebar trái, canvas, bảng thuộc tính. */
export function EditorWorkspace({ projectId }: EditorWorkspaceProps) {
  const navigate = useNavigate()
  const projectName = useProjectsStore((s) => s.projects.find((p) => p.id === projectId)?.name ?? '')
  const templateId = useProjectsStore((s) => s.projects.find((p) => p.id === projectId)?.templateId ?? 'blank')
  const renameProject = useProjectsStore((s) => s.renameProject)
  const push = useToastStore((s) => s.push)
  const actions = useProjectActions()
  const viewportRef = useRef<HTMLDivElement>(null)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [view, setView] = useState<'canvas' | 'preview' | 'json'>('canvas')

  // Nạp store một lần khi mount. Trang đã key theo projectId nên đổi dự án sẽ mount lại.
  useState(() => loadProjectIntoEditor(projectId))

  useEditorPersistence(projectId)
  useEditorShortcuts()

  // Vừa khung nhìn khi mở.
  useEffect(() => {
    const s = useEditorStore.getState()
    s.setZoom(fitZoom(viewportRef.current, s.canvas))
  }, [])

  // Ngưỡng 4px để bấm không bị tính là kéo.
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 4 } }))

  function handleDragMove(e: DragMoveEvent) {
    if (String(e.active.id).startsWith(PALETTE_PREFIX)) return
    const s = useEditorStore.getState()
    const d = computeMoveDelta(s, e.delta.x / s.zoom, e.delta.y / s.zoom, s.snap)
    s.setDrag(d.dx, d.dy)
  }

  function handleDragEnd(e: DragEndEvent) {
    const id = String(e.active.id)
    if (id.startsWith(PALETTE_PREFIX)) {
      // Thả từ palette vào canvas: tạo node ở vị trí con trỏ (góc trên-trái của bản kéo).
      const raw = id.slice(PALETTE_PREFIX.length)
      const over = e.over
      const tr = e.active.rect.current.translated
      if (!over || over.id !== CANVAS_DROP_ID || !tr || !isComponentKind(raw)) return
      const s = useEditorStore.getState()
      addNodeOrToast(raw, (tr.left - over.rect.left) / s.zoom, (tr.top - over.rect.top) / s.zoom)
      return
    }
    const s = useEditorStore.getState()
    s.commitMove(e.delta.x / s.zoom, e.delta.y / s.zoom)
  }

  function handleDragCancel() {
    useEditorStore.getState().setDrag(0, 0)
  }

  function rename(raw: string): boolean {
    const normalized = normalizeProjectName(raw)
    if (!normalized) {
      push('Tên dự án cần từ 1 đến 60 ký tự', 'error')
      return false
    }
    if (normalized === projectName) return true
    renameProject(projectId, normalized)
    push('Đã đổi tên dự án', 'success')
    return true
  }

  // Xuất cho launcher. Có lỗi thì không tải file, mở tab JSON để xem lỗi.
  function exportJson() {
    const r = exportCurrentDocument(projectName)
    if (r.ok) {
      push('Đã tải JSON cho launcher', 'success')
      return
    }
    setView('json')
    push(`Không xuất: ${r.issues.length} lỗi. Xem trong tab JSON`, 'error')
  }

  return (
    <div className="flex flex-col gap-4">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-center gap-2">
          <Button variant="ghost" size="icon" onClick={() => navigate('/projects')} aria-label="Quay lại danh sách">
            <ArrowLeft />
          </Button>
          <RenameField key={projectName} name={projectName} onRename={rename} />
          <Badge variant="outline" className="shrink-0">
            {findTemplate(templateId).name}
          </Badge>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              saveEditorNow(projectId)
              actions.duplicate(projectId)
            }}
          >
            <Copy /> Nhân bản dự án
          </Button>
          <Button variant="outline" size="sm" onClick={exportJson}>
            <Download /> Xuất JSON
          </Button>
          <Button variant="destructive" size="sm" onClick={() => setConfirmDelete(true)}>
            Xóa dự án
          </Button>
        </div>
      </header>

      <p className="text-xs text-muted-foreground lg:hidden">
        Trình chỉnh sửa tối ưu cho màn hình từ 1024px trở lên.
      </p>

      <DndContext sensors={sensors} onDragMove={handleDragMove} onDragEnd={handleDragEnd} onDragCancel={handleDragCancel}>
        <div className="grid gap-4 lg:h-[calc(100dvh-12rem)] lg:min-h-[560px] lg:grid-cols-[260px_minmax(0,1fr)_280px]">
          <aside className="flex min-h-0 flex-col gap-4 overflow-y-auto">
            <Card>
              <CardHeader>
                <CardTitle>Thành phần</CardTitle>
              </CardHeader>
              <CardContent>
                <ComponentPanel />
              </CardContent>
            </Card>
            <Card className="min-h-0 flex-1">
              <CardHeader>
                <CardTitle>Lớp</CardTitle>
              </CardHeader>
              <CardContent className="max-h-[50vh] overflow-y-auto lg:max-h-none">
                <LayersPanel />
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Mẫu màn hình</CardTitle>
              </CardHeader>
              <CardContent>
                <TemplatePicker projectId={projectId} />
              </CardContent>
            </Card>
          </aside>

          <section className="flex min-h-0 min-w-0 flex-col gap-3">
            <div className="flex items-center gap-2">
              <Button
                size="sm"
                variant={view === 'canvas' ? 'secondary' : 'ghost'}
                aria-pressed={view === 'canvas'}
                onClick={() => setView('canvas')}
              >
                Canvas
              </Button>
              <Button
                size="sm"
                variant={view === 'preview' ? 'secondary' : 'ghost'}
                aria-pressed={view === 'preview'}
                onClick={() => setView('preview')}
              >
                Xem trước
              </Button>
              <Button
                size="sm"
                variant={view === 'json' ? 'secondary' : 'ghost'}
                aria-pressed={view === 'json'}
                onClick={() => setView('json')}
              >
                JSON
              </Button>
            </div>
            {view === 'canvas' && (
              <>
                <EditorToolbar viewportRef={viewportRef} />
                <EditorCanvas viewportRef={viewportRef} />
              </>
            )}
            {view === 'preview' && (
              <div className="flex min-h-0 flex-1 flex-col gap-3">
                <Card className="shrink-0">
                  <CardContent className="pt-4">
                    <PhonePreview />
                  </CardContent>
                </Card>
                <Card className="flex min-h-0 flex-1 flex-col">
                  <CardHeader>
                    <CardTitle>Theme</CardTitle>
                  </CardHeader>
                  <CardContent className="min-h-0 flex-1 overflow-y-auto">
                    <ThemePanel />
                  </CardContent>
                </Card>
              </div>
            )}
            {view === 'json' && <JsonPanel key={projectId} projectId={projectId} projectName={projectName} />}
          </section>

          <aside className="min-h-0 overflow-y-auto">
            <Card>
              <CardHeader>
                <CardTitle>Thuộc tính</CardTitle>
              </CardHeader>
              <CardContent>
                <Inspector />
              </CardContent>
            </Card>
          </aside>
        </div>
      </DndContext>

      <ConfirmDialog
        open={confirmDelete}
        onOpenChange={setConfirmDelete}
        title="Xóa dự án?"
        description={`"${projectName}" sẽ bị xóa vĩnh viễn.`}
        confirmLabel="Xóa dự án"
        onConfirm={() => {
          actions.remove(projectId, projectName)
          navigate('/projects')
        }}
      />
    </div>
  )
}

function RenameField({ name, onRename }: { name: string; onRename: (raw: string) => boolean }) {
  const [draft, setDraft] = useState(name)

  function commit() {
    const trimmed = draft.trim()
    if (!onRename(trimmed)) {
      setDraft(name)
      return
    }
    setDraft(normalizeProjectName(trimmed) ?? name)
  }

  return (
    <Input
      aria-label="Tên dự án"
      value={draft}
      maxLength={80}
      onChange={(e) => setDraft(e.target.value)}
      onBlur={commit}
      onKeyDown={(e) => {
        if (e.key === 'Enter') e.currentTarget.blur()
        if (e.key === 'Escape') setDraft(name)
      }}
      className="h-10 min-w-0 max-w-md border-transparent bg-transparent px-2 type-display hover:border-input focus-visible:border-input"
    />
  )
}
