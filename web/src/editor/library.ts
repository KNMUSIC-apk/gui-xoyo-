import {
  Activity,
  Box,
  Cpu,
  Download,
  Folder,
  Gamepad2,
  Gauge,
  Home,
  Image as ImageIcon,
  LayoutGrid,
  Layers,
  List,
  Minus,
  MousePointerClick,
  Navigation,
  PanelLeft,
  PanelTop,
  Play,
  Search,
  Settings,
  SlidersHorizontal,
  Square,
  Star,
  TextCursorInput,
  ToggleRight,
  Type,
  User,
  type LucideIcon,
} from 'lucide-react'
import type { ComponentKind, PropValue } from '../schema/layout'

/*
 * Thư viện component và danh mục thuộc tính.
 * Mọi thuộc tính lưu trong `props` của node (dữ liệu thiết kế).
 * Tên key khớp với FIELDS bên dưới.
 */

export type FieldKey =
  | 'text'
  | 'placeholder'
  | 'src'
  | 'icon'
  | 'value'
  | 'checked'
  | 'showRam'
  | 'showCpu'
  | 'showGpu'
  | 'fontSize'
  | 'fontWeight'
  | 'fontFamily'
  | 'textColor'
  | 'align'
  | 'background'
  | 'borderWidth'
  | 'borderColor'
  | 'radius'
  | 'shadow'
  | 'opacity'
  | 'padding'
  | 'margin'

export type FieldGroup = 'content' | 'text' | 'surface' | 'spacing'

export const GROUP_ORDER: readonly FieldGroup[] = ['content', 'text', 'surface', 'spacing']
export const GROUP_LABEL: Record<FieldGroup, string> = {
  content: 'Nội dung',
  text: 'Chữ',
  surface: 'Nền & viền',
  spacing: 'Khoảng cách',
}

export interface Choice {
  value: string
  label: string
}

export interface FieldSpec {
  key: FieldKey
  group: FieldGroup
  label: string
  type: 'text' | 'number' | 'color' | 'select' | 'bool'
  min?: number
  max?: number
  options?: readonly Choice[]
}

/** Icon đặt sẵn cho prop `icon`. Giá trị lưu là tên ngắn. */
export const ICONS: Record<string, LucideIcon> = {
  home: Home,
  settings: Settings,
  play: Play,
  folder: Folder,
  download: Download,
  list: List,
  user: User,
  gamepad: Gamepad2,
  star: Star,
  search: Search,
}

const ICON_CHOICES: readonly Choice[] = [
  { value: '', label: 'Không có' },
  ...Object.keys(ICONS).map((k) => ({ value: k, label: k })),
]

export const FIELDS: Record<FieldKey, FieldSpec> = {
  text: { key: 'text', group: 'content', label: 'Nội dung', type: 'text' },
  placeholder: { key: 'placeholder', group: 'content', label: 'Gợi ý nhập', type: 'text' },
  src: { key: 'src', group: 'content', label: 'Đường dẫn ảnh', type: 'text' },
  icon: { key: 'icon', group: 'content', label: 'Icon', type: 'select', options: ICON_CHOICES },
  value: { key: 'value', group: 'content', label: 'Giá trị (0–100)', type: 'number', min: 0, max: 100 },
  checked: { key: 'checked', group: 'content', label: 'Đang bật', type: 'bool' },
  showRam: { key: 'showRam', group: 'content', label: 'Hiện RAM', type: 'bool' },
  showCpu: { key: 'showCpu', group: 'content', label: 'Hiện CPU', type: 'bool' },
  showGpu: { key: 'showGpu', group: 'content', label: 'Hiện GPU', type: 'bool' },
  fontSize: { key: 'fontSize', group: 'text', label: 'Cỡ chữ', type: 'number', min: 8, max: 96 },
  fontWeight: {
    key: 'fontWeight',
    group: 'text',
    label: 'Độ đậm',
    type: 'select',
    options: [
      { value: '400', label: 'Thường (400)' },
      { value: '500', label: 'Vừa (500)' },
      { value: '600', label: 'Đậm (600)' },
      { value: '700', label: 'Rất đậm (700)' },
    ],
  },
  fontFamily: {
    key: 'fontFamily',
    group: 'text',
    label: 'Phông chữ',
    type: 'select',
    options: [
      { value: 'sans', label: 'Sans' },
      { value: 'serif', label: 'Serif' },
      { value: 'mono', label: 'Mono' },
    ],
  },
  textColor: { key: 'textColor', group: 'text', label: 'Màu chữ / màu chính', type: 'color' },
  align: {
    key: 'align',
    group: 'text',
    label: 'Căn lề',
    type: 'select',
    options: [
      { value: 'start', label: 'Trái' },
      { value: 'center', label: 'Giữa' },
      { value: 'end', label: 'Phải' },
    ],
  },
  background: { key: 'background', group: 'surface', label: 'Màu nền', type: 'color' },
  borderWidth: { key: 'borderWidth', group: 'surface', label: 'Độ dày viền', type: 'number', min: 0, max: 24 },
  borderColor: { key: 'borderColor', group: 'surface', label: 'Màu viền', type: 'color' },
  radius: { key: 'radius', group: 'surface', label: 'Bo góc', type: 'number', min: 0, max: 48 },
  shadow: {
    key: 'shadow',
    group: 'surface',
    label: 'Đổ bóng',
    type: 'select',
    options: [
      { value: 'none', label: 'Không' },
      { value: 'sm', label: 'Nhẹ' },
      { value: 'md', label: 'Vừa' },
      { value: 'lg', label: 'Đậm' },
    ],
  },
  opacity: { key: 'opacity', group: 'surface', label: 'Độ đục (%)', type: 'number', min: 0, max: 100 },
  padding: { key: 'padding', group: 'spacing', label: 'Đệm trong', type: 'number', min: 0, max: 200 },
  margin: { key: 'margin', group: 'spacing', label: 'Lề ngoài', type: 'number', min: 0, max: 200 },
}

export interface LibraryEntry {
  kind: ComponentKind
  label: string
  icon: LucideIcon
  width: number
  height: number
  /** Giá trị khởi tạo khi thêm vào canvas. Không quá 32 key. */
  defaults: Record<string, PropValue>
  /** Thuộc tính panel hiển thị cho kind này. */
  fields: readonly FieldKey[]
}

// Dùng chung cho mọi kind: nền, viền, bo góc, đổ bóng, độ đục, khoảng cách.
const SURFACE: readonly FieldKey[] = ['background', 'borderWidth', 'borderColor', 'radius', 'shadow', 'opacity']
const SPACING: readonly FieldKey[] = ['padding', 'margin']
const TEXT: readonly FieldKey[] = ['fontSize', 'fontWeight', 'fontFamily', 'textColor', 'align']

export const LIBRARY: readonly LibraryEntry[] = [
  {
    kind: 'button',
    label: 'Nút',
    icon: MousePointerClick,
    width: 160,
    height: 48,
    defaults: { text: 'Nút', icon: 'play' },
    fields: ['text', 'icon', ...TEXT, ...SURFACE, ...SPACING],
  },
  {
    kind: 'icon_button',
    label: 'Nút icon',
    icon: Square,
    width: 44,
    height: 44,
    defaults: { icon: 'settings' },
    fields: ['icon', 'textColor', 'background', 'borderWidth', 'borderColor', 'radius', 'shadow', 'opacity', 'margin'],
  },
  {
    kind: 'text',
    label: 'Chữ',
    icon: Type,
    width: 200,
    height: 32,
    defaults: { text: 'Văn bản' },
    fields: ['text', ...TEXT, 'opacity', 'margin', 'padding'],
  },
  {
    kind: 'image',
    label: 'Ảnh',
    icon: ImageIcon,
    width: 200,
    height: 120,
    defaults: { src: 'assets/anh.png' },
    fields: ['src', 'radius', 'borderWidth', 'borderColor', 'shadow', 'opacity', 'margin'],
  },
  {
    kind: 'card',
    label: 'Thẻ',
    icon: LayoutGrid,
    width: 360,
    height: 200,
    defaults: { text: 'Tiêu đề' },
    fields: ['text', ...TEXT, ...SURFACE, ...SPACING],
  },
  {
    kind: 'container',
    label: 'Khung',
    icon: Box,
    width: 320,
    height: 240,
    defaults: {},
    fields: [...SURFACE, ...SPACING],
  },
  {
    kind: 'divider',
    label: 'Đường kẻ',
    icon: Minus,
    width: 320,
    height: 4,
    defaults: { borderColor: '#3A4150', borderWidth: 2 },
    fields: ['borderColor', 'borderWidth', 'opacity', 'margin'],
  },
  {
    kind: 'navigation_bar',
    label: 'Thanh điều hướng',
    icon: PanelTop,
    width: 640,
    height: 56,
    defaults: { text: 'Trang chủ|Thư viện|Cài đặt' },
    fields: ['text', ...TEXT, 'background', 'radius', 'opacity', 'padding'],
  },
  {
    kind: 'sidebar',
    label: 'Sidebar',
    icon: PanelLeft,
    width: 240,
    height: 720,
    defaults: {},
    fields: [...SURFACE, ...SPACING],
  },
  {
    kind: 'switch',
    label: 'Công tắc',
    icon: ToggleRight,
    width: 72,
    height: 40,
    defaults: { checked: false },
    fields: ['checked', 'textColor', 'background', 'opacity', 'margin'],
  },
  {
    kind: 'slider',
    label: 'Thanh trượt',
    icon: SlidersHorizontal,
    width: 240,
    height: 24,
    defaults: { value: 40 },
    fields: ['value', 'textColor', 'background', 'opacity', 'margin'],
  },
  {
    kind: 'input',
    label: 'Ô nhập',
    icon: TextCursorInput,
    width: 240,
    height: 40,
    defaults: { placeholder: 'Nhập...' },
    fields: ['placeholder', ...TEXT, ...SURFACE, ...SPACING],
  },
  {
    kind: 'progress_bar',
    label: 'Thanh tiến trình',
    icon: Gauge,
    width: 240,
    height: 12,
    defaults: { value: 60 },
    fields: ['value', 'textColor', 'background', 'radius', 'opacity', 'margin'],
  },
  {
    kind: 'fps_counter',
    label: 'Bộ đếm FPS',
    icon: Activity,
    width: 120,
    height: 32,
    defaults: {},
    fields: [...TEXT, 'background', 'radius', 'opacity', ...SPACING],
  },
  {
    kind: 'system_stats',
    label: 'RAM / CPU / GPU',
    icon: Cpu,
    width: 220,
    height: 80,
    defaults: { showRam: true, showCpu: true, showGpu: true },
    fields: ['showRam', 'showCpu', 'showGpu', ...TEXT, 'background', 'radius', 'opacity', ...SPACING],
  },
  {
    kind: 'navigation_item',
    label: 'Mục điều hướng',
    icon: Navigation,
    width: 220,
    height: 44,
    defaults: { text: 'Mục', icon: 'home' },
    fields: ['text', 'icon', ...TEXT, 'background', 'radius', 'opacity', ...SPACING],
  },
  {
    kind: 'widget',
    label: 'Widget',
    icon: Layers,
    width: 240,
    height: 160,
    defaults: { text: 'Widget' },
    fields: ['text', ...TEXT, ...SURFACE, ...SPACING],
  },
]

// Đảm bảo mọi entry không vượt giới hạn 32 key props.
for (const e of LIBRARY) {
  if (Object.keys(e.defaults).length > 32) throw new Error(`defaults quá 32 key: ${e.kind}`)
}

export const PALETTE: readonly LibraryEntry[] = LIBRARY
export type PaletteItem = LibraryEntry

export function paletteItemFor(kind: ComponentKind): LibraryEntry {
  return LIBRARY.find((e) => e.kind === kind) ?? LIBRARY[0]!
}
