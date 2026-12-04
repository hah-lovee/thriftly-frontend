import { useEffect, useRef, useState } from 'react'
import { apiClient } from '../api/client'
import type { Product } from '../api/types'
import { BookingCard } from '../components/BookingCard'
import { EmptyState } from '../components/EmptyState'
import { ErrorDisplay } from '../components/ErrorDisplay'
import { LoadingSpinner } from '../components/LoadingSpinner'
import { LoadMoreButton } from '../components/LoadMoreButton'
import { useMyBookings } from '../hooks/useMyBookings'

/* Подтяжка товаров для видимой страницы: батчи по 5 параллельных запросов. */
const PRODUCTS_CONCURRENCY = 5

export function MyBookings() {
  const {
    loading,
    error,
    bookings,
    hasMore,
    fetchBookings,
    loadMore,
    cancelPendingId,
    cancelError,
    cancelBooking,
  } = useMyBookings()

  /* productId → Product; null — загрузка товара не удалась (не блокирует карточку). */
  const [products, setProducts] = useState<Record<string, Product | null>>({})
  /* Зеркало для effect-логики без ре-триггера от собственного setState. */
  const productsRef = useRef<Record<string, Product | null>>({})
  /* productId, находящиеся в полёте: не дублировать запросы. */
  const inFlightRef = useRef<Set<string>>(new Set())
  const productsControllerRef = useRef<AbortController | null>(null)

  useEffect(() => {
    void fetchBookings()
  }, [fetchBookings])

  useEffect(() => {
    if (bookings.length === 0) {
      return
    }
    const controller = new AbortController()
    productsControllerRef.current = controller

    const missing = [...new Set(bookings.map((item) => item.productId))].filter(
      (id) => !(id in productsRef.current) && !inFlightRef.current.has(id),
    )

    void (async () => {
      for (let i = 0; i < missing.length; i += PRODUCTS_CONCURRENCY) {
        if (controller.signal.aborted) {
          return
        }
        const batch = missing.slice(i, i + PRODUCTS_CONCURRENCY)
        batch.forEach((id) => inFlightRef.current.add(id))

        const results = await Promise.allSettled(
          batch.map((id) => apiClient.getProduct(id, controller.signal)),
        )

        if (controller.signal.aborted) {
          /* Результаты прерванного запроса не применяем; ids можно запросить заново. */
          batch.forEach((id) => inFlightRef.current.delete(id))
          return
        }

        results.forEach((result, index) => {
          const id = batch[index]
          inFlightRef.current.delete(id)
          productsRef.current[id] =
            result.status === 'fulfilled' ? result.value : null
        })
        setProducts({ ...productsRef.current })
      }
    })()

    return () => {
      controller.abort()
    }
  }, [bookings])

  return (
    <div className="catalog-container">
      <h1 className="catalog-title">Мои брони</h1>

      {loading && <LoadingSpinner />}

      {error !== null && (
        <ErrorDisplay message={error} onRetry={() => void fetchBookings()} />
      )}

      {cancelError !== null && <ErrorDisplay message={cancelError} />}

      {!loading && error === null && bookings.length === 0 && (
        <EmptyState
          title="У вас пока нет броней"
          description="Создайте бронь из карточки товара"
        />
      )}

      {bookings.length > 0 && (
        <div className="bookings-list">
          {bookings.map((booking) => (
            <BookingCard
              key={booking.id}
              booking={booking}
              product={products[booking.productId]}
              cancelPendingId={cancelPendingId}
              onCancel={(id) => void cancelBooking(id)}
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
