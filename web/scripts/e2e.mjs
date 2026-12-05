// E2E: chạy trên bản build (vite preview) bằng Chromium thật.
// Phủ: undo/redo, auto save, thuộc tính, import/export JSON, lỗi schema, preview,
// và giao diện trên màn hình điện thoại (giả lập Chrome Android, Pixel 5).
import { writeFileSync, readFileSync, mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { chromium, devices } from 'playwright'

const base = process.env.BASE_URL ?? 'http://localhost:4173'
const browser = await chromium.launch()
const errors = []
const tmp = mkdtempSync(join(tmpdir(), 'xoyo-e2e-'))

function track(page) {
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(`console: ${m.text()}`)
  })
}

function step(name) {
  console.log(`ok: ${name}`)
}

async function createProject(page, name) {
  await page.goto(base)
  await page.getByRole('heading', { name: 'Tổng quan' }).waitFor()
  await page.getByRole('button', { name: 'Dự án mới' }).first().click()
  await page.getByLabel('Tên dự án').fill(name)
  await page.getByRole('button', { name: 'Tạo dự án' }).click()
  await page.waitForURL(/\/editor\/[^/]+$/)
  await page.getByRole('textbox', { name: 'Tên dự án' }).waitFor()
}

const waitCount = (page, n) =>
  page.waitForFunction((k) => document.querySelectorAll('[data-node-id]').length === k, n)

const xInput = (page) => page.getByLabel('X', { exact: true })

async function desktop() {
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 }, acceptDownloads: true })
  const page = await context.newPage()
  track(page)

  await createProject(page, 'E2E thiết kế')
  // Thẻ lớn hơn nút: tay nắm đổi kích thước không che phần giữa, để kéo đúng vào thân
  await page.getByRole('button', { name: /^Thẻ/ }).first().click()
  await waitCount(page, 1)
  await page.locator('[data-node-id]').first().click()
  step('thêm và chọn thành phần')

  // Kéo thả: kéo thành phần sang phải, X phải đổi
  const x0 = await xInput(page).inputValue()
  const nodeBox = await page.locator('[data-node-id]').first().boundingBox()
  if (!nodeBox) throw new Error('Không đo được thành phần')
  const cx = nodeBox.x + nodeBox.width / 2
  const cy = nodeBox.y + nodeBox.height / 2
  await page.mouse.move(cx, cy)
  await page.mouse.down()
  await page.mouse.move(cx + 120, cy, { steps: 10 })
  await page.mouse.up()
  // React cập nhật sau mouse up: chờ X đổi, tối đa 3 giây
  const moved = await page
    .waitForFunction(
      (old) => {
        const el = [...document.querySelectorAll('label')].find((l) => l.textContent?.trim() === 'X')?.querySelector('input')
        return !!el && el.value !== old
      },
      x0,
      { timeout: 3000 },
    )
    .then(() => true)
    .catch(() => false)
  const x1 = await xInput(page).inputValue()
  if (!moved || x1 === x0) {
    const after = await page.locator('[data-node-id]').first().boundingBox()
    throw new Error(`Kéo thả không đổi X (x0=${x0}, x1=${x1}, box trước=${JSON.stringify(nodeBox)}, box sau=${JSON.stringify(after)})`)
  }
  step('kéo thả di chuyển thành phần')

  // Thuộc tính: đổi X, rồi hoàn tác và làm lại
  await xInput(page).fill('400')
  await xInput(page).press('Enter')
  if ((await xInput(page).inputValue()) !== '400') throw new Error('X không đổi sau khi nhập')
  step('sửa thuộc tính X')

  await page.keyboard.press('Control+z')
  if ((await xInput(page).inputValue()) !== x1) throw new Error('Ctrl+Z không hoàn tác X')
  await page.keyboard.press('Control+Shift+z')
  if ((await xInput(page).inputValue()) !== '400') throw new Error('Ctrl+Shift+Z không làm lại X')
  step('hoàn tác và làm lại (phím tắt)')

  await page.getByRole('button', { name: 'Hoàn tác' }).click()
  if ((await xInput(page).inputValue()) !== x1) throw new Error('Nút Hoàn tác không hoạt động')
  await page.getByRole('button', { name: 'Làm lại' }).click()
  step('hoàn tác và làm lại (nút)')

  // Auto save: tải lại vẫn giữ X
  await page.waitForTimeout(500)
  await page.reload()
  await waitCount(page, 1)
  await page.locator('[data-node-id]').first().click()
  if ((await xInput(page).inputValue()) !== '400') throw new Error('Auto save không giữ X sau khi tải lại')
  step('auto save qua tải lại')

  // JSON: xem, tải về, kiểm nội dung
  await page.getByRole('button', { name: 'JSON', exact: true }).click()
  const text = await page.getByLabel('Trình soạn JSON').inputValue()
  if (!text.includes('"x": 400')) throw new Error('JSON không có x = 400')
  const [dl] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'Tải JSON', exact: true }).click(),
  ])
  const exported = JSON.parse(readFileSync(await dl.path(), 'utf8'))
  if (exported.schemaVersion !== 1) throw new Error('File xuất sai schemaVersion')
  if (exported.screens.home.components[0].x !== 400) throw new Error('File xuất sai x')
  for (const leak of ['"grid"', '"canvas"', '"lockedIds"', '"groupOf"']) {
    if (JSON.stringify(exported).includes(leak)) throw new Error(`File xuất lộ dữ liệu nội bộ ${leak}`)
  }
  step('xuất JSON tải về, không lộ dữ liệu nội bộ')

  // Lỗi cú pháp: hiện lỗi, canvas giữ nguyên
  await page.getByLabel('Trình soạn JSON').fill('{')
  await page.getByText(/\d+ lỗi/).first().waitFor()
  await page.getByRole('button', { name: 'Áp dụng vào canvas' }).click()
  await page.getByRole('button', { name: 'Canvas', exact: true }).click()
  await waitCount(page, 1)
  step('JSON lỗi cú pháp: báo lỗi, canvas giữ nguyên')

  // Lỗi schema: hiện đường dẫn lỗi
  await page.getByRole('button', { name: 'JSON', exact: true }).click()
  await page.getByLabel('Trình soạn JSON').fill(
    '{"schemaVersion":1,"themeId":"xoyo-dark","screens":{"home":{"components":[{"id":"a.b","kind":"evil_widget"}]}}}',
  )
  await page.getByText('$.screens.home.components[0].kind').first().waitFor()
  step('JSON sai schema: báo đường dẫn lỗi')

  // Nhập file JSON hợp lệ, áp vào canvas
  const imported = {
    schemaVersion: 1,
    themeId: 'xoyo-dark',
    screens: {
      home: {
        components: [
          { id: 'x.one', kind: 'card', x: 10, y: 10, w: 200, h: 100, z: 0, visible: true, props: { title: 'Một' } },
          { id: 'x.two', kind: 'text', x: 10, y: 130, w: 200, h: 40, z: 1, visible: true, props: { text: 'Hai' } },
        ],
      },
    },
  }
  const file = join(tmp, 'import.json')
  writeFileSync(file, JSON.stringify(imported))
  await page.locator('input[type=file]').setInputFiles(file)
  await page.getByRole('button', { name: 'Áp dụng vào canvas' }).click()
  await page.getByRole('button', { name: 'Canvas', exact: true }).click()
  await waitCount(page, 2)
  step('nhập file JSON và áp vào canvas')

  // Hoàn tác việc áp JSON (lịch sử cũng bắt cả thay đổi từ JSON)
  await page.keyboard.press('Control+z')
  await waitCount(page, 1)
  step('hoàn tác việc áp JSON')

  // Xem trước và theme
  await page.getByRole('button', { name: 'Xem trước', exact: true }).click()
  await page.getByRole('img', { name: /Xem trước 1280/ }).waitFor()
  await page.locator('input[type=color]').first().fill('#00ff00')
  step('xem trước và đổi màu theme')

  // PWA: manifest có, service worker đăng ký được
  const mf = await page.request.get(`${base}/manifest.webmanifest`)
  if (mf.status() !== 200) throw new Error(`Manifest trả ${mf.status()}`)
  const swOk = await page.evaluate(async () => {
    if (!('serviceWorker' in navigator)) return 'không hỗ trợ'
    const reg = await navigator.serviceWorker.ready
    return reg ? 'ok' : 'không có'
  })
  if (swOk !== 'ok') throw new Error(`Service worker: ${swOk}`)
  step('PWA: manifest và service worker')

  // Đường dẫn lạ: trang không tìm thấy, không văng lỗi
  await page.goto(`${base}/khong-co-trang`)
  await page.getByText('Không tìm thấy trang', { exact: true }).first().waitFor()
  step('đường dẫn lạ: trang không tìm thấy')

  await context.close()
}

async function mobile() {
  const context = await browser.newContext({ ...devices['Pixel 5'] })
  const page = await context.newPage()
  track(page)
  await page.goto(`${base}/projects`)
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
  if (overflow > 1) throw new Error(`Trang dự án tràn ngang ${overflow}px trên điện thoại`)
  step('điện thoại (Pixel 5): trang dự án không tràn ngang')

  await page.getByRole('button', { name: 'Mở menu' }).click()
  await page.getByRole('link', { name: 'Cài đặt' }).click()
  await page.getByRole('heading', { name: 'Cài đặt' }).waitFor()
  step('điện thoại: mở ngăn kéo và chuyển trang')

  await createProject(page, 'Điện thoại')
  await page.getByText('Trình chỉnh sửa tối ưu cho màn hình từ 1024px trở lên.').waitFor()
  const editorOverflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
  if (editorOverflow > 1) throw new Error(`Editor tràn ngang ${editorOverflow}px trên điện thoại`)
  step('điện thoại: editor hiện thông báo, không tràn ngang')
  await context.close()
}

try {
  await desktop()
  await mobile()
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

if (process.exitCode === 0 || process.exitCode === undefined) console.log('E2E OK')
