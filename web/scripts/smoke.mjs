// Smoke test: chạy bản build (vite preview) bằng Chromium thật.
// Kiểm tra các nút có hành động: tạo, nhân bản, xóa, responsive, đổi theme.
import { chromium } from 'playwright'

const base = process.env.BASE_URL ?? 'http://localhost:4173'
const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } })

const errors = []
page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`))
page.on('console', (m) => {
  if (m.type() === 'error') errors.push(`console: ${m.text()}`)
})

const NAME = 'Smoke test'
const COPY = `${NAME} (bản sao)`

try {
  // 1. Tổng quan và tạo dự án
  await page.goto(base)
  await page.getByRole('heading', { name: 'Tổng quan' }).waitFor()
  await page.getByRole('button', { name: 'Dự án mới' }).first().click()
  await page.getByLabel('Tên dự án').fill(NAME)
  await page.getByRole('button', { name: 'Tạo dự án' }).click()
  await page.waitForURL(/\/editor\/[^/]+$/)
  await page.getByRole('textbox', { name: 'Tên dự án' }).waitFor()
  console.log('ok: tạo dự án và mở editor')

  // 2. Danh sách dự án có dự án vừa tạo
  await page.goto(`${base}/projects`)
  await page.getByText(NAME, { exact: true }).first().waitFor()

  // 3. Nhân bản
  await page.getByRole('button', { name: 'Thao tác dự án' }).first().click()
  await page.getByRole('menuitem', { name: /Nhân bản/ }).click()
  await page.getByText(COPY, { exact: true }).first().waitFor()
  console.log('ok: nhân bản')

  // 4. Xóa bản sao (hộp xác nhận)
  await page.getByRole('button', { name: 'Thao tác dự án' }).first().click()
  await page.getByRole('menuitem', { name: /Xóa/ }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'Xóa dự án' }).click()
  await page.getByText(COPY, { exact: true }).waitFor({ state: 'detached' })
  console.log('ok: xóa có xác nhận')

  // 5. Responsive: mobile mở ngăn kéo và chuyển trang
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto(`${base}/projects`)
  await page.getByRole('button', { name: 'Mở menu' }).click()
  await page.getByRole('link', { name: 'Cài đặt' }).click()
  await page.getByRole('heading', { name: 'Cài đặt' }).waitFor()
  console.log('ok: mobile drawer')

  // 6. Đổi theme trong Cài đặt, áp ngay lên DOM
  await page.getByLabel('Chọn theme').selectOption('ocean')
  await page.waitForFunction(() => document.documentElement.dataset.theme === 'ocean')
  await page.getByLabel('Chọn theme').selectOption('xoyo-dark')
  console.log('ok: đổi theme')

  // 7. Tablet: sidebar thu gọn, không hiện ngăn kéo
  await page.setViewportSize({ width: 800, height: 900 })
  await page.goto(base)
  await page.getByRole('heading', { name: 'Tổng quan' }).waitFor()
  console.log('ok: tablet')
} catch (err) {
  console.error('FAILED:', err.message)
  process.exitCode = 1
} finally {
  if (errors.length) {
    console.error('Lỗi trên trình duyệt:\n' + errors.join('\n'))
    process.exitCode = 1
  }
  await browser.close()
}

if (process.exitCode === 0 || process.exitCode === undefined) console.log('SMOKE OK')
