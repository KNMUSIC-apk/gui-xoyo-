import { ArrowRight, LayoutTemplate } from 'lucide-react'
import { useMemo, useState } from 'react'
import { PageHeader } from '../components/common/PageHeader'
import { CreateProjectDialog } from '../components/projects/CreateProjectDialog'
import { Badge } from '../components/ui/badge'
import { Button } from '../components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card'
import { countComponents } from '../projects/summary'
import { TEMPLATES } from '../templates/templates'

export function TemplatesPage() {
  const [createOpen, setCreateOpen] = useState(false)
  const [templateId, setTemplateId] = useState(TEMPLATES[0]?.id ?? 'blank')

  const items = useMemo(
    () => TEMPLATES.map((t) => ({ template: t, count: countComponents(t.build()) })),
    [],
  )

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Mẫu dự án" description="Chọn mẫu có sẵn để bắt đầu nhanh hơn." />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {items.map(({ template, count }) => (
          <Card key={template.id} className="flex flex-col">
            <CardHeader>
              <div className="mb-2 flex size-10 items-center justify-center rounded-md bg-primary/15 text-primary">
                <LayoutTemplate size={18} aria-hidden="true" />
              </div>
              <CardTitle>{template.name}</CardTitle>
              <CardDescription>{template.description}</CardDescription>
            </CardHeader>
            <CardContent className="mt-auto flex items-center justify-between gap-3 pt-4">
              <Badge variant="outline">{count} thành phần</Badge>
              <Button
                size="sm"
                onClick={() => {
                  setTemplateId(template.id)
                  setCreateOpen(true)
                }}
              >
                Dùng mẫu <ArrowRight />
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      <CreateProjectDialog open={createOpen} onOpenChange={setCreateOpen} initialTemplateId={templateId} />
    </div>
  )
}
