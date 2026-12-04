import type { ProductStatus } from '../api/types'

const STATUS_LABELS: Record<ProductStatus, string> = {
  available: 'Доступен',
  booked: 'Забронирован',
  sold: 'Продан',
}

interface ProductStatusBadgeProps {
  status: ProductStatus
}

export function ProductStatusBadge({ status }: ProductStatusBadgeProps) {
  return (
    <span className={`status-badge status-badge--${status}`}>
      {STATUS_LABELS[status]}
    </span>
  )
}
