import type { LayoutDocument } from '../schema/layout'
import { defaultLayout } from '../schema/defaultLayout'

export interface ProjectTemplate {
  id: string
  name: string
  description: string
  build: () => LayoutDocument
}

export const DEFAULT_TEMPLATE_ID = 'blank'

export const TEMPLATES: ProjectTemplate[] = [
  {
    id: 'blank',
    name: 'Trống',
    description: 'Bố cục rỗng. Bắt đầu từ đầu.',
    build: () => ({
      schemaVersion: 1,
      themeId: 'xoyo-dark',
      screens: { home: { components: [] } },
    }),
  },
  {
    id: 'xoyo-default',
    name: 'XOYO mặc định',
    description: 'Sidebar, nút cài đặt và thẻ phiên bản như launcher.',
    build: () => structuredClone(defaultLayout),
  },
  {
    id: 'minimal',
    name: 'Tối giản',
    description: 'Chỉ có sidebar. Gọn cho màn hình nhỏ.',
    build: () => ({
      schemaVersion: 1,
      themeId: 'xoyo-dark',
      screens: {
        home: {
          components: [
            { id: 'home.sidebar', kind: 'sidebar', x: 0, y: 0, w: 240, h: 'fill', z: 1, visible: true },
          ],
        },
      },
    }),
  },
]

export function findTemplate(id: string): ProjectTemplate {
  return TEMPLATES.find((t) => t.id === id) ?? TEMPLATES[0]!
}
