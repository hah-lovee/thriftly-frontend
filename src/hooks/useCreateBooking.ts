import { useCallback, useState } from 'react'
import { apiClient } from '../api/client'
import type { Booking } from '../api/types'

interface UseCreateBookingResult {
  pending: boolean
  /** Сырая ошибка мутации (ApiError и т.п.); UI отображает через mapErrorToMessage. */
  error: unknown
  booking: Booking | null
  /** POST /api/products/{id}/bookings (тело не требуется, контракт). */
  execute: (productId: string) => Promise<Booking | null>
}

export function useCreateBooking(): UseCreateBookingResult {
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<unknown>(null)
  const [booking, setBooking] = useState<Booking | null>(null)

  const execute = useCallback(async (productId: string): Promise<Booking | null> => {
    setPending(true)
    setError(null)
    try {
      const created = await apiClient.createBooking(productId)
      setBooking(created)
      return created
    } catch (err) {
      setError(err)
      return null
    } finally {
      setPending(false)
    }
  }, [])

  return { pending, error, booking, execute }
}
