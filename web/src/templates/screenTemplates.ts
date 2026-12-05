import type { ActionName, ComponentKind, ComponentNode, LayoutDocument } from '../schema/layout'

/*
 * Mẫu bố cục màn hình. Mỗi mẫu chỉ dùng kind có trong XOYO v1,
 * để xuất JSON được. Launcher hiện chỉ đọc màn home nên các mẫu khác
 * là bố cục home mô phỏng màn đó.
 */

export interface ScreenTemplate {
  id: string
  name: string
  description: string
  build: () => LayoutDocument
}

const NAV: readonly [string, ActionName][] = [
  ['Trang chủ', 'NAVIGATE_HOME'],
  ['Thư viện', 'NAVIGATE_LIBRARY'],
  ['Phiên bản', 'NAVIGATE_VERSIONS'],
  ['Mod', 'NAVIGATE_CONTENT_MODS'],
  ['Tải về', 'NAVIGATE_DOWNLOAD'],
  ['Cài đặt', 'NAVIGATE_SETTINGS'],
]

function node(
  id: string,
  kind: ComponentKind,
  x: number,
  y: number,
  w: number | 'fill',
  h: number | 'fill',
  extra: { action?: ActionName; props?: Record<string, string | number | boolean> } = {},
): ComponentNode {
  return { id, kind, x, y, w, h, z: 0, visible: true, ...extra }
}

/** Gắn z theo thứ tự mảng: phần tử sau nằm trên. */
function layout(items: ComponentNode[]): LayoutDocument {
  return {
    schemaVersion: 1,
    themeId: 'xoyo-dark',
    screens: { home: { components: items.map((c, i) => ({ ...c, z: i })) } },
  }
}

function sidebar(active: number): ComponentNode[] {
  return [
    node('nav.sidebar', 'sidebar', 0, 0, 240, 'fill', { props: { collapsedWidth: 72 } }),
    ...NAV.map(([label, action], i) =>
      node(`nav.item_${i}`, 'navigation_item', 16, 96 + i * 64, 208, 52, {
        action,
        props: { text: label, selected: i === active },
      }),
    ),
  ]
}

interface Row {
  title: string
  sub: string
}

/** Trang danh sách: tiêu đề, các dòng và một nút ở mỗi dòng. */
function listPage(prefix: string, active: number, title: string, rows: Row[], buttonText: string, action: ActionName): LayoutDocument {
  const items: ComponentNode[] = [...sidebar(active)]
  items.push(node(`${prefix}.title`, 'text', 300, 40, 700, 48, { props: { text: title } }))
  rows.forEach((r, i) => {
    const y = 120 + i * 120
    items.push(node(`${prefix}.row_${i}`, 'card', 300, y, 880, 100, { props: { title: r.title, text: r.sub } }))
    items.push(node(`${prefix}.btn_${i}`, 'button', 1000, y + 22, 160, 56, { action, props: { text: buttonText } }))
  })
  return layout(items)
}

export const SCREEN_TEMPLATES: ScreenTemplate[] = [
  {
    id: 'home-screen',
    name: 'Màn hình chính',
    description: 'Sidebar, tiêu đề, thẻ phiên bản, nút Chơi và cài đặt.',
    build: () =>
      layout([
        ...sidebar(0),
        node('home.title', 'text', 300, 40, 600, 48, { props: { text: 'XOYO Launcher' } }),
        node('home.version', 'card', 300, 140, 520, 160, { props: { title: 'Phiên bản đang chọn', text: 'Minecraft 1.21.1' } }),
        node('home.play', 'button', 300, 540, 260, 64, { action: 'NAVIGATE_VERSIONS', props: { text: 'Chơi' } }),
        node('home.settings', 'icon_button', 1200, 24, 56, 56, { action: 'NAVIGATE_SETTINGS', props: { text: 'Cài đặt' } }),
      ]),
  },
  {
    id: 'settings',
    name: 'Cài đặt',
    description: 'Danh sách mục cài đặt.',
    build: () =>
      listPage(
        'settings',
        5,
        'Cài đặt',
        [
          { title: 'Giao diện', sub: 'Màu, bo góc, phông chữ' },
          { title: 'Ngôn ngữ', sub: 'Tiếng Việt, English' },
          { title: 'Bộ nhớ đệm', sub: 'Xóa dữ liệu tạm' },
        ],
        'Mở',
        'NONE',
      ),
  },
  {
    id: 'sidebar',
    name: 'Sidebar',
    description: 'Thanh điều hướng bên trái và khu thông tin tài khoản.',
    build: () =>
      layout([
        ...sidebar(0),
        node('nav.account', 'card', 16, 580, 208, 110, { props: { title: 'Tài khoản', text: 'Chưa đăng nhập' } }),
      ]),
  },
  {
    id: 'version-manager',
    name: 'Quản lý phiên bản',
    description: 'Danh sách phiên bản đã cài.',
    build: () =>
      listPage(
        'versions',
        2,
        'Quản lý phiên bản',
        [
          { title: 'Fabric 1.21.1', sub: 'Đã cài · 1.2 GB' },
          { title: 'Forge 1.20.1', sub: 'Đã cài · 980 MB' },
          { title: 'NeoForge 1.21', sub: 'Chưa cài' },
          { title: 'Vanilla 1.21.1', sub: 'Đã cài · 640 MB' },
        ],
        'Chọn',
        'NONE',
      ),
  },
  {
    id: 'mod-manager',
    name: 'Quản lý mod',
    description: 'Danh sách mod và nút bật/tắt.',
    build: () =>
      listPage(
        'mods',
        3,
        'Quản lý mod',
        [
          { title: 'Sodium', sub: 'Tối ưu hiệu năng · Bật' },
          { title: 'Iris', sub: 'Hỗ trợ shader · Bật' },
          { title: 'Lithium', sub: 'Tối ưu máy chủ · Tắt' },
        ],
        'Bật/Tắt',
        'NONE',
      ),
  },
  {
    id: 'resource-pack-manager',
    name: 'Quản lý tài nguyên',
    description: 'Danh sách resource pack.',
    build: () =>
      listPage(
        'packs',
        3,
        'Tài nguyên',
        [
          { title: 'Faithful 64x', sub: 'Texture độ phân giải cao' },
          { title: 'Default', sub: 'Mặc định' },
          { title: 'Ancient Tales', sub: 'Phong cách cổ điển' },
        ],
        'Kích hoạt',
        'NONE',
      ),
  },
  {
    id: 'shader-manager',
    name: 'Quản lý shader',
    description: 'Danh sách shader pack.',
    build: () =>
      listPage(
        'shaders',
        3,
        'Shader',
        [
          { title: 'Complementary', sub: 'Ánh sáng động' },
          { title: 'BSL', sub: 'Phong cách thực tế' },
          { title: 'Sildur', sub: 'Nhẹ, hợp máy yếu' },
        ],
        'Áp dụng',
        'NONE',
      ),
  },
  {
    id: 'in-game-hud',
    name: 'HUD trong game',
    description: 'Thanh chỉ số trên cùng: FPS, RAM, CPU, GPU và nút tạm dừng.',
    build: () =>
      layout([
        node('hud.fps', 'widget', 24, 24, 160, 48, { props: { label: 'FPS 60' } }),
        node('hud.ram', 'widget', 200, 24, 160, 48, { props: { label: 'RAM 4.2 GB' } }),
        node('hud.cpu', 'widget', 376, 24, 160, 48, { props: { label: 'CPU 38%' } }),
        node('hud.gpu', 'widget', 552, 24, 160, 48, { props: { label: 'GPU 61%' } }),
        node('hud.pause', 'icon_button', 1200, 24, 56, 56, { action: 'NONE', props: { text: 'II' } }),
        node('hud.bottom', 'container', 0, 620, 1280, 100),
      ]),
  },
]

export function findScreenTemplate(id: string): ScreenTemplate | undefined {
  return SCREEN_TEMPLATES.find((t) => t.id === id)
}
