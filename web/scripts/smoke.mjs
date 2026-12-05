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

  // 1b. Editor: thêm bằng bấm, kéo thả từ palette, xóa bằng phím, lưu sau khi tải lại
  const waitCount = (n) => page.waitForFunction((k) => document.querySelectorAll('[data-node-id]').length === k, n)

  await page.getByRole('button', { name: /^Nút/ }).first().click()
  await waitCount(1)

  const cardBtn = page.getByRole('button', { name: /^Thẻ/ }).first()
  const from = await cardBtn.boundingBox()
  const area = await page.getByTestId('editor-canvas').boundingBox()
  if (!from || !area) throw new Error('Không đo được palette hoặc canvas')
  await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2)
  await page.mouse.down()
  await page.mouse.move(area.x + area.width * 0.12, area.y + area.height * 0.12, { steps: 12 })
  await page.mouse.up()
  await waitCount(2)
  console.log('ok: thêm bằng bấm và kéo thả từ palette')

  await page.locator('[data-node-id]').first().click()
  await page.keyboard.press('Delete')
  await waitCount(1)
  await page.waitForTimeout(400) // chờ lưu debounce
  await page.reload()
  await waitCount(1)
  console.log('ok: chọn, xóa bằng phím, lưu qua tải lại')

  // 1c. Thành phần mới trong thư viện render được (công tắc, RAM/CPU/GPU)
  await page.getByRole('button', { name: /^Công tắc/ }).first().click()
  await page.getByRole('button', { name: /^RAM \/ CPU/ }).first().click()
  await waitCount(3)
  console.log('ok: thêm công tắc và RAM/CPU/GPU')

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
