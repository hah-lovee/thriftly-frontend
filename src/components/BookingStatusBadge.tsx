import type { BookingStatus } from '../api/types'
import { BOOKING_STATUS_LABELS } from '../lib/bookingStatus'

interface BookingStatusBadgeProps {
  status: BookingStatus
}

export function BookingStatusBadge({ status }: BookingStatusBadgeProps) {
  return (
    <span className={`status-badge status-badge--${status}`}>
      {BOOKING_STATUS_LABELS[status]}
    </span>
  )
}
