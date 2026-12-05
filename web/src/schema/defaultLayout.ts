import type { LayoutDocument } from './layout'

// Bản sao của examples/default-layout.json. Giữ đồng bộ khi file mẫu đổi.
export const defaultLayout: LayoutDocument = {
  schemaVersion: 1,
  themeId: 'xoyo-dark',
  screens: {
    home: {
      components: [
        {
          id: 'home.sidebar',
          kind: 'sidebar',
          x: 0,
          y: 0,
          w: 280,
          h: 'fill',
          z: 1,
          visible: true,
          props: { collapsedWidth: 72 },
        },
        {
          id: 'home.header.settings',
          kind: 'icon_button',
          x: 1200,
          y: 16,
          w: 40,
          h: 40,
          z: 2,
          visible: true,
          action: 'NAVIGATE_SETTINGS',
        },
        {
          id: 'home.version.card',
          kind: 'card',
          x: 320,
          y: 120,
          w: 360,
          h: 200,
          z: 1,
          visible: true,
          props: { showBanner: true },
        },
      ],
    },
  },
  theme: {
    primary: '#FFB86B',
    radius: 16,
    glass: true,
    textOpacity: 50,
  },
}
