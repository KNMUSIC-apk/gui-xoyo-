import { PageHeader } from '../components/common/PageHeader'
import { Badge } from '../components/ui/badge'
import { Button } from '../components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card'
import { Input } from '../components/ui/input'
import { Switch } from '../components/ui/switch'
import { Plus, Trash2, Download, Settings } from 'lucide-react'
import type { ReactNode } from 'react'

const COLOR_TOKENS = [
  'background',
  'foreground',
  'card',
  'popover',
  'primary',
  'secondary',
  'muted',
  'accent',
  'destructive',
  'border',
  'input',
  'ring',
  'success',
  'warning',
]

const SPACING = [1, 2, 3, 4, 6, 8, 12, 16]
const RADII = [
  { name: 'rounded-sm', cls: 'rounded-sm' },
  { name: 'rounded-md', cls: 'rounded-md' },
  { name: 'rounded-lg', cls: 'rounded-lg' },
  { name: 'rounded-xl', cls: 'rounded-xl' },
]

/** Trang tài liệu và kiểm thử nhanh hệ thống thiết kế. Đọc trực tiếp biến CSS đang áp dụng. */
export function DesignSystemPage() {
  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        title="Hệ thống thiết kế"
        description="Nguồn chuẩn cho màu, chữ, khoảng cách, viền và thành phần. Xem web/DESIGN.md."
      />

      <Section title="Màu">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
          {COLOR_TOKENS.map((name) => (
            <div key={name} className="flex flex-col gap-2">
              <div className="h-14 rounded-md border border-border" style={{ background: `var(--${name})` }} />
              <div className="font-mono text-xs text-muted-foreground">--{name}</div>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Chữ">
        <Card>
          <CardContent className="flex flex-col gap-3 p-5">
            <p className="type-display">Display · Tiêu đề trang</p>
            <p className="type-title">Title · Tiêu đề mục</p>
            <p className="type-body">Body · Nội dung thường dùng cho mô tả và nhãn.</p>
            <p className="type-body text-muted-foreground">Body muted · Thông tin phụ.</p>
            <p className="type-label text-muted-foreground">Label · Nhãn viết hoa</p>
          </CardContent>
        </Card>
      </Section>

      <Section title="Khoảng cách (bội 4px)">
        <div className="flex flex-col gap-2">
          {SPACING.map((n) => (
            <div key={n} className="flex items-center gap-3">
              <div className="w-16 font-mono text-xs text-muted-foreground">{n * 4}px</div>
              <div className="h-3 rounded-sm bg-primary" style={{ width: n * 4 * 2 }} />
            </div>
          ))}
        </div>
      </Section>

      <Section title="Bo góc và viền">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {RADII.map((r) => (
            <div key={r.name} className="flex flex-col gap-2">
              <div className={`h-16 border border-border bg-card ${r.cls}`} />
              <div className="font-mono text-xs text-muted-foreground">{r.name}</div>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Thành phần">
        <div className="flex flex-col gap-6">
          <Block label="Button · variant">
            <Button>Default</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="outline">Outline</Button>
            <Button variant="ghost">Ghost</Button>
            <Button variant="destructive">Destructive</Button>
            <Button variant="link">Link</Button>
          </Block>
          <Block label="Button · size và icon">
            <Button size="sm">
              <Plus /> Small
            </Button>
            <Button>
              <Download /> Default
            </Button>
            <Button size="lg">Large</Button>
            <Button size="icon" variant="outline" aria-label="Cài đặt">
              <Settings />
            </Button>
            <Button size="icon" variant="destructive" aria-label="Xóa">
              <Trash2 />
            </Button>
          </Block>
          <Block label="Badge">
            <Badge>Default</Badge>
            <Badge variant="secondary">Secondary</Badge>
            <Badge variant="outline">Outline</Badge>
          </Block>
          <Block label="Input · Switch">
            <div className="w-64">
              <Input placeholder="Nhập nội dung…" aria-label="Ví dụ" />
            </div>
            <Switch aria-label="Ví dụ bật tắt" defaultChecked />
          </Block>
        </div>
      </Section>
    </div>
  )
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="type-title">{title}</h2>
      {children}
    </section>
  )
}

function Block({ label, children }: { label: string; children: ReactNode }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-mono text-xs text-muted-foreground">{label}</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-wrap items-center gap-3">{children}</CardContent>
    </Card>
  )
}
