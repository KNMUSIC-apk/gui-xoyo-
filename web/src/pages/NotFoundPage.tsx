import { Compass } from 'lucide-react'
import { EmptyState } from '../components/common/EmptyState'
import { Button } from '../components/ui/button'
import { Link } from 'react-router-dom'

export function NotFoundPage() {
  return (
    <EmptyState
      icon={Compass}
      title="Không tìm thấy trang"
      description="Đường dẫn này không tồn tại trong editor."
      action={
        <Button asChild>
          <Link to="/">Về tổng quan</Link>
        </Button>
      }
    />
  )
}
