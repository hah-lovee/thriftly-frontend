import { useCallback, useEffect, useRef, useState } from 'react'
import { apiClient } from '../api/client'
import { mapErrorToMessage } from '../api/errors'
import type { AdminBooking, BookingStatus } from '../api/types'

const PAGE_SIZE = 20

interface UseAdminBookingsResult {
  loading: boolean
  error: string | null
  bookings: AdminBooking[]
  hasMore: boolean
  /** Повторная загрузка первой страницы (retry после ошибки). */
  retry: () => Promise<void>
  /** Догружает следующую страницу (аппендит), только если есть hasMore. */
  loadMore: () => Promise<void>
  /** id брони, для которой выполняется подтверждение. */
  confirmPendingId: string | null
  /** id брони, для которой выполняется отклонение. */
  rejectPendingId: string | null
  /** Текст ошибки последней мутации (уже на русском). */
  actionError: string | null
  /** POST /api/bookings/{id}/confirm; после 200 элемент заменяется в списке. */
  confirmBooking: (id: string) => Promise<void>
  /** POST /api/bookings/{id}/reject; после 200 элемент заменяется в списке. */
  rejectBooking: (id: string) => Promise<void>
}

export function useAdminBookings(
  statusFilter: BookingStatus | undefined,
): UseAdminBookingsResult {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [bookings, setBookings] = useState<AdminBooking[]>([])
  const [hasMore, setHasMore] = useState(false)
  const [confirmPendingId, setConfirmPendingId] = useState<string | null>(null)
  const [rejectPendingId, setRejectPendingId] = useState<string | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)

  const offsetRef = useRef(0)
  const controllerRef = useRef<AbortController | null>(null)

  const fetchPage = useCallback(
    async (offset: number, append: boolean) => {
      /* Полный аборт предыдущего запроса — гонки фильтров закрыты. */
      controllerRef.current?.abort()
      const controller = new AbortController()
      controllerRef.current = controller

      setLoading(true)
      setError(null)

      try {
        const response = await apiClient.getAdminBookings(
          { limit: PAGE_SIZE, offset, status: statusFilter },
          controller.signal,
        )
        if (controller.signal.aborted) {
          return
        }
        offsetRef.current = append
          ? offset + response.items.length
          : response.items.length
        setBookings((prev) => (append ? [...prev, ...response.items] : response.items))
        setHasMore(response.hasMore)
      } catch (err) {
        if (controller.signal.aborted) {
          return
        }
        setError(mapErrorToMessage(err))
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      }
    },
    [statusFilter],
  )

  const loadMore = useCallback(async () => {
    /* Гард: догрузка имеет смысл только при непросмотренной хвосте. */
    if (!hasMore) {
      return
    }
    await fetchPage(offsetRef.current, true)
  }, [fetchPage, hasMore])

  const retry = useCallback(() => fetchPage(0, false), [fetchPage])

  /* Смена фильтра: сброс списка на первую страницу + перезагрузка. */
  useEffect(() => {
    setBookings([])
    offsetRef.current = 0
    void fetchPage(0, false)
    return () => {
      controllerRef.current?.abort()
    }
  }, [fetchPage])

  const confirmBooking = useCallback(async (id: string) => {
    setConfirmPendingId(id)
    setActionError(null)
    try {
      /* Контракт: 200 → Booking (без user/product), поэтому обновляется
         только статус существующего элемента списка. */
      const updated = await apiClient.confirmBooking(id)
      setBookings((prev) =>
        prev.map((item) => (item.id === id ? { ...item, status: updated.status } : item)),
      )
    } catch (err) {
      setActionError(mapErrorToMessage(err))
    } finally {
      /* Сброс только если не началась мутация другой брони (гонка подряд). */
      setConfirmPendingId((current) => (current === id ? null : current))
    }
  }, [])

  const rejectBooking = useCallback(async (id: string) => {
    setRejectPendingId(id)
    setActionError(null)
    try {
      /* Контракт: 200 → Booking (без user/product), поэтому обновляется
         только статус существующего элемента списка. */
      const updated = await apiClient.rejectBooking(id)
      setBookings((prev) =>
        prev.map((item) => (item.id === id ? { ...item, status: updated.status } : item)),
      )
    } catch (err) {
      setActionError(mapErrorToMessage(err))
    } finally {
      /* Сброс только если не началась мутация другой брони (гонка подряд). */
      setRejectPendingId((current) => (current === id ? null : current))
    }
  }, [])

  return {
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
  }
}
