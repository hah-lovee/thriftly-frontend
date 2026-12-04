import type { AdminBooking } from '../api/types'
import { formatDateTime } from '../lib/datetime'
import { formatPrice } from '../lib/money'
import { BookingStatusBadge } from './BookingStatusBadge'
import { ProductStatusBadge } from './ProductStatusBadge'

interface AdminBookingCardProps {
  booking: AdminBooking
  confirmPendingId: string | null
  rejectPendingId: string | null
  onConfirm: (id: string) => void
  onReject: (id: string) => void
}

export function AdminBookingCard({
  booking,
  confirmPendingId,
  rejectPendingId,
  onConfirm,
  onReject,
}: AdminBookingCardProps) {
  const confirming = confirmPendingId === booking.id
  const rejecting = rejectPendingId === booking.id
  /* Подтверждение и отклонение допустимы только из pending (контракт). */
  const canAct = booking.status === 'pending'
  const actionInProgress = confirming || rejecting

  return (
    <div className="booking-card">
      <div className="booking-card-header">
        <BookingStatusBadge status={booking.status} />
        <span className="booking-deadline">до {formatDateTime(booking.deadline)}</span>
      </div>

      <div className="booking-product">
        <p className="booking-product-name">{booking.product.name}</p>
        <p className="booking-product-price">{formatPrice(booking.product.priceKopecks)}</p>
        <div style={{ marginTop: '4px' }}>
          <ProductStatusBadge status={booking.product.status} />
        </div>
      </div>

      <p className="booking-user">
        {booking.user.username !== null
          ? `@${booking.user.username}`
          : `ID ${booking.user.telegramId}`}
      </p>

      {canAct && (
        <div className="admin-booking-actions">
          <button
            type="button"
            className="primary-button"
            disabled={actionInProgress}
            onClick={() => onConfirm(booking.id)}
          >
            {confirming ? 'Отправляю…' : 'Подтвердить'}
          </button>
          <button
            type="button"
            className="secondary-button"
            disabled={actionInProgress}
            onClick={() => onReject(booking.id)}
          >
            {rejecting ? 'Отправляю…' : 'Отклонить'}
          </button>
        </div>
      )}
    </div>
  )
}
