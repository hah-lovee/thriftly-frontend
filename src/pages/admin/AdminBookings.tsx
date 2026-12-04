import { useState } from 'react'
import type { BookingStatus } from '../../api/types'
import { BOOKING_STATUS_LABELS } from '../../lib/bookingStatus'
import { AdminBookingCard } from '../../components/AdminBookingCard'
import { EmptyState } from '../../components/EmptyState'
import { ErrorDisplay } from '../../components/ErrorDisplay'
import { LoadingSpinner } from '../../components/LoadingSpinner'
import { LoadMoreButton } from '../../components/LoadMoreButton'
import { useAdminBookings } from '../../hooks/useAdminBookings'

const FILTERS: readonly { value: BookingStatus | undefined; label: string }[] = [
  { value: undefined, label: 'Все' },
  ...(['pending', 'confirmed', 'rejected', 'cancelled', 'expired', 'fulfilled'] as const).map(
    (status) => ({ value: status, label: BOOKING_STATUS_LABELS[status] }),
  ),
]

export function AdminBookings() {
  const [statusFilter, setStatusFilter] = useState<BookingStatus | undefined>(undefined)

  const {
    loading,
    error,
    bookings,
    hasMore,
    retry,
    loadMore,
    confirmPendingId,
    rejectPendingId,
    actionError,
    confirmBooking,
    rejectBooking,
  } = useAdminBookings(statusFilter)

  return (
    <div className="catalog-container">
      <h1 className="catalog-title">Брони</h1>

      <div className="filter-chips">
        {FILTERS.map((filter) => (
          <button
            key={filter.label}
            type="button"
            className={`filter-chip${statusFilter === filter.value ? ' filter-chip--active' : ''}`}
            onClick={() => setStatusFilter(filter.value)}
          >
            {filter.label}
          </button>
        ))}
      </div>

      {loading && <LoadingSpinner />}

      {error !== null && <ErrorDisplay message={error} onRetry={() => void retry()} />}

      {actionError !== null && <ErrorDisplay message={actionError} />}

      {!loading && error === null && bookings.length === 0 && (
        <EmptyState title="Броней нет" description="Новых заявок на бронирование не поступало" />
      )}

      {bookings.length > 0 && (
        <div className="bookings-list">
          {bookings.map((booking) => (
            <AdminBookingCard
              key={booking.id}
              booking={booking}
              confirmPendingId={confirmPendingId}
              rejectPendingId={rejectPendingId}
              onConfirm={(id) => void confirmBooking(id)}
              onReject={(id) => void rejectBooking(id)}
            />
          ))}
        </div>
      )}

      {!loading && error === null && hasMore && (
        <LoadMoreButton onClick={() => void loadMore()} />
      )}
    </div>
  )
}
