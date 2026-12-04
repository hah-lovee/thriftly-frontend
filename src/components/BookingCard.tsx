import { useState } from 'react'
import type { Booking, Product } from '../api/types'
import { formatDateTime } from '../lib/datetime'
import { formatPrice } from '../lib/money'
import { BookingStatusBadge } from './BookingStatusBadge'

interface BookingCardProps {
  booking: Booking
  /** undefined — товар ещё не подтянулся; null — товар не загрузился (ошибка). */
  product: Product | null | undefined
  /** id брони, для которой сейчас выполняется отмена. */
  cancelPendingId: string | null
  onCancel: (id: string) => void
}

/** Короткая форма uuid для показа в карточке. */
function shortProductId(productId: string): string {
  return productId.slice(0, 8)
}

export function BookingCard({ booking, product, cancelPendingId, onCancel }: BookingCardProps) {
  /* Inline-подтверждение отмены: кнопка → «Отменить бронь? Да/Нет». */
  const [confirming, setConfirming] = useState(false)

  const canCancel = booking.status === 'pending' || booking.status === 'confirmed'
  const canceling = cancelPendingId === booking.id

  return (
    <div className="booking-card">
      <div className="booking-card-header">
        <BookingStatusBadge status={booking.status} />
        <span className="booking-deadline">до {formatDateTime(booking.deadline)}</span>
      </div>

      {product !== null && product !== undefined && (
        <div className="booking-product">
          <p className="booking-product-name">{product.name}</p>
          <p className="booking-product-price">{formatPrice(product.priceKopecks)}</p>
        </div>
      )}
      {product === null && (
        <p className="booking-product-missing">Товар недоступен</p>
      )}
      {product === undefined && (
        <p className="booking-product-missing">Товар: {shortProductId(booking.productId)}</p>
      )}

      {canCancel &&
        (confirming ? (
          <div className="booking-cancel-confirm">
            <span className="booking-cancel-question">Отменить бронь?</span>
            <button
              type="button"
              className="primary-button"
              disabled={canceling}
              onClick={() => onCancel(booking.id)}
            >
              {canceling ? 'Отменяю…' : 'Да'}
            </button>
            <button
              type="button"
              className="secondary-button"
              disabled={canceling}
              onClick={() => setConfirming(false)}
            >
              Нет
            </button>
          </div>
        ) : (
          <button
            type="button"
            className="secondary-button"
            onClick={() => setConfirming(true)}
          >
            Отменить
          </button>
        ))}
    </div>
  )
}
