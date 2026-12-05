import { useState } from 'react'
import { ConfirmDialog } from '../components/common/ConfirmDialog'
import { Button } from '../components/ui/button'
import { SCREEN_TEMPLATES, type ScreenTemplate } from '../templates/screenTemplates'
import { useToastStore } from '../stores/toastStore'
import { applyDocumentToEditor } from './persistence'
import { useEditorStore } from './editorStore'

/** Chọn mẫu màn hình. Giữ theme của dự án, thay bố cục hiện tại. */
export function TemplatePicker({ projectId }: { projectId: string }) {
  const [pending, setPending] = useState<ScreenTemplate | null>(null)
  const push = useToastStore((s) => s.push)

  function confirm() {
    if (!pending) return
    const base = useEditorStore.getState().base
    const doc = pending.build()
    if (base?.theme) doc.theme = base.theme
    applyDocumentToEditor(projectId, doc)
    push(`Đã áp mẫu "${pending.name}"`, 'success')
    setPending(null)
  }

  return (
    <div className="flex flex-col gap-1">
      {SCREEN_TEMPLATES.map((t) => (
        <Button key={t.id} variant="ghost" size="sm" className="h-auto justify-start py-2 text-left" title={t.description} onClick={() => setPending(t)}>
          <span className="flex flex-col items-start">
            <span className="text-xs font-medium">{t.name}</span>
            <span className="text-[11px] text-muted-foreground">{t.description}</span>
          </span>
        </Button>
      ))}
      <ConfirmDialog
        open={pending !== null}
        onOpenChange={(o) => !o && setPending(null)}
        title="Thay bố cục hiện tại?"
        description={pending ? `Bố cục hiện tại sẽ bị thay bằng mẫu "${pending.name}". Theme giữ nguyên.` : ''}
        confirmLabel="Áp mẫu"
        onConfirm={confirm}
      />
    </div>
  )
}
