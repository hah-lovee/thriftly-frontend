import { useCallback, useEffect, useRef, useState } from 'react'
import { apiClient } from '../api/client'
import { mapErrorToMessage } from '../api/errors'
import type { Booking } from '../api/types'

const PAGE_SIZE = 20

interface UseMyBookingsResult {
  loading: boolean
  error: string | null
  bookings: Booking[]
  hasMore: boolean
  /** Загружает первую страницу (заменяет список). */
  fetchBookings: () => Promise<void>
  /** Догружает следующую страницу (аппендит), только если есть hasMore. */
  loadMore: () => Promise<void>
  /** id брони, для которой сейчас выполняется отмена. */
  cancelPendingId: string | null
  /** Текст ошибки последней отмены (уже на русском). */
  cancelError: string | null
  /** POST /api/bookings/{id}/cancel; после 200 элемент заменяется в списке. */
  cancelBooking: (id: string) => Promise<void>
}

export function useMyBookings(): UseMyBookingsResult {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [bookings, setBookings] = useState<Booking[]>([])
  const [hasMore, setHasMore] = useState(false)
  const [cancelPendingId, setCancelPendingId] = useState<string | null>(null)
  const [cancelError, setCancelError] = useState<string | null>(null)

  const offsetRef = useRef(0)
  const controllerRef = useRef<AbortController | null>(null)

  const fetchPage = useCallback(async (offset: number, append: boolean) => {
    controllerRef.current?.abort()
    const controller = new AbortController()
    controllerRef.current = controller

    setLoading(true)
    setError(null)

    try {
      const response = await apiClient.getMyBookings(PAGE_SIZE, offset, controller.signal)
      if (controller.signal.aborted) {
        return
      }
      offsetRef.current = append ? offset + response.items.length : response.items.length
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
  }, [])

  const fetchBookings = useCallback(() => fetchPage(0, false), [fetchPage])

  const loadMore = useCallback(async () => {
    /* Гард: догрузка имеет смысл только при непросмотренной хвосте. */
    if (!hasMore) {
      return
    }
    await fetchPage(offsetRef.current, true)
  }, [fetchPage, hasMore])

  const cancelBooking = useCallback(async (id: string) => {
    setCancelPendingId(id)
    setCancelError(null)
    try {
      const updated = await apiClient.cancelBooking(id)
      setBookings((prev) => prev.map((item) => (item.id === updated.id ? updated : item)))
    } catch (err) {
      setCancelError(mapErrorToMessage(err))
    } finally {
      /* Сброс только если не началась отмена другой брони (гонка двух отмен подряд). */
      setCancelPendingId((current) => (current === id ? null : current))
    }
  }, [])

  useEffect(() => {
    return () => {
      controllerRef.current?.abort()
    }
  }, [])

  return {
    loading,
    error,
    bookings,
    hasMore,
    fetchBookings,
    loadMore,
    cancelPendingId,
    cancelError,
    cancelBooking,
  }
}
