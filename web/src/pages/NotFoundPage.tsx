import { Link } from 'react-router-dom'

export function NotFoundPage() {
  return (
    <div className="flex flex-col items-start gap-3">
      <h1 className="text-2xl font-bold">Không tìm thấy trang</h1>
      <Link to="/" className="text-primary underline underline-offset-4">
        Về trang tổng quan
      </Link>
    </div>
  )
}
