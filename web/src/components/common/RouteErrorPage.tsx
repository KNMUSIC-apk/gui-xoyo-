import { isRouteErrorResponse, Link, useRouteError } from 'react-router-dom'
import { Button } from '../ui/button'

/** Hiện khi một trang lỗi lúc render. Phần khung app vẫn còn. */
export function RouteErrorPage() {
  const err = useRouteError()
  const detail = isRouteErrorResponse(err)
    ? `${err.status} ${err.statusText}`
    : err instanceof Error
      ? err.message
      : 'Lỗi không xác định'

  return (
    <div role="alert" className="mx-auto flex max-w-md flex-col items-start gap-3 py-16">
      <h1 className="text-xl font-semibold">Có lỗi khi hiển thị trang</h1>
      <p className="text-sm text-muted-foreground">
        Dự án đã lưu trước đó vẫn còn trong trình duyệt. Tải lại trang, hoặc quay về trang chủ.
      </p>
      <pre className="max-w-full overflow-x-auto rounded-md bg-muted p-2 text-xs">{detail}</pre>
      <div className="flex gap-2">
        <Button onClick={() => window.location.reload()}>Tải lại</Button>
        <Button variant="outline" asChild>
          <Link to="/">Về trang chủ</Link>
        </Button>
      </div>
    </div>
  )
}
