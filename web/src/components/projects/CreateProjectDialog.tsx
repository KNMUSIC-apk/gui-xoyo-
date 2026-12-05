import { Check } from 'lucide-react'
import { useEffect, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { MAX_PROJECT_NAME } from '../../lib/validation'
import { DEFAULT_TEMPLATE_ID, TEMPLATES } from '../../templates/templates'
import { useProjectsStore } from '../../stores/projectsStore'
import { useToastStore } from '../../stores/toastStore'
import { cn } from '../../lib/cn'
import { Button } from '../ui/button'
import { Input } from '../ui/input'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '../ui/dialog'

interface CreateProjectDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  initialTemplateId?: string
}

/** Tạo dự án mới: nhập tên, chọn mẫu, rồi mở ngay trong editor. */
export function CreateProjectDialog({ open, onOpenChange, initialTemplateId = DEFAULT_TEMPLATE_ID }: CreateProjectDialogProps) {
  const [name, setName] = useState('')
  const [templateId, setTemplateId] = useState(initialTemplateId)
  const [error, setError] = useState<string | null>(null)
  const createProject = useProjectsStore((s) => s.createProject)
  const push = useToastStore((s) => s.push)
  const navigate = useNavigate()

  // Mỗi lần mở lại thì làm mới form.
  useEffect(() => {
    if (open) {
      setName('')
      setTemplateId(initialTemplateId)
      setError(null)
    }
  }, [open, initialTemplateId])

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const project = createProject(name, templateId)
    if (!project) {
      setError(`Tên dự án cần từ 1 đến ${MAX_PROJECT_NAME} ký tự.`)
      return
    }
    push(`Đã tạo "${project.name}"`, 'success')
    onOpenChange(false)
    navigate(`/editor/${project.id}`)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <form onSubmit={submit} className="flex flex-col gap-5">
          <DialogHeader>
            <DialogTitle>Dự án mới</DialogTitle>
            <DialogDescription>Đặt tên và chọn mẫu bắt đầu.</DialogDescription>
          </DialogHeader>

          <div className="flex flex-col gap-2">
            <label htmlFor="project-name" className="type-body font-medium">
              Tên dự án
            </label>
            <Input
              id="project-name"
              autoFocus
              value={name}
              maxLength={MAX_PROJECT_NAME + 20}
              placeholder="Ví dụ: Giao diện mùa đông"
              onChange={(e) => {
                setName(e.target.value)
                setError(null)
              }}
              aria-invalid={error !== null}
              aria-describedby={error ? 'project-name-error' : undefined}
            />
            {error && (
              <p id="project-name-error" className="text-xs text-destructive">
                {error}
              </p>
            )}
          </div>

          <fieldset className="flex flex-col gap-2">
            <legend className="mb-2 type-body font-medium">Mẫu</legend>
            <div className="grid gap-2 sm:grid-cols-3">
              {TEMPLATES.map((t) => {
                const active = t.id === templateId
                return (
                  <button
                    key={t.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setTemplateId(t.id)}
                    className={cn(
                      'flex flex-col gap-1 rounded-md border p-3 text-left transition-colors',
                      active ? 'border-primary bg-primary/10' : 'border-border hover:bg-accent/50',
                    )}
                  >
                    <span className="flex items-center justify-between type-body font-medium">
                      {t.name}
                      {active && <Check size={14} className="text-primary" aria-hidden="true" />}
                    </span>
                    <span className="text-xs text-muted-foreground">{t.description}</span>
                  </button>
                )
              })}
            </div>
          </fieldset>

          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">Hủy</Button>
            </DialogClose>
            <Button type="submit">Tạo dự án</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
