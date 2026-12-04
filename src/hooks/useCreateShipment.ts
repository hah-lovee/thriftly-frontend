import { useCallback, useState } from 'react'
import { apiClient } from '../api/client'
import type { CreateShipmentRequest, Shipment } from '../api/types'

interface UseCreateShipmentResult {
  pending: boolean
  /** Сырая ошибка мутации (ApiError и т.п.); UI отображает через mapErrorToMessage. */
  error: unknown
  shipment: Shipment | null
  /** POST /api/shipments (body: {date: date-time}). */
  execute: (body: CreateShipmentRequest) => Promise<Shipment | null>
}

export function useCreateShipment(): UseCreateShipmentResult {
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<unknown>(null)
  const [shipment, setShipment] = useState<Shipment | null>(null)

  const execute = useCallback(
    async (body: CreateShipmentRequest): Promise<Shipment | null> => {
      setPending(true)
      setError(null)
      try {
        const created = await apiClient.createShipment(body)
        setShipment(created)
        return created
      } catch (err) {
        setError(err)
        return null
      } finally {
        setPending(false)
      }
    },
    [],
  )

  return { pending, error, shipment, execute }
}
