import { useCallback, useState } from 'react'
import { apiClient } from '../api/client'
import type { CreateProductRequest, Product } from '../api/types'

interface UseCreateProductResult {
  pending: boolean
  /** Сырая ошибка мутации (ApiError и т.п.); UI отображает через mapErrorToMessage. */
  error: unknown
  product: Product | null
  /** POST /api/shipments/{id}/products. */
  execute: (
    shipmentId: string,
    body: CreateProductRequest,
  ) => Promise<Product | null>
}

export function useCreateProduct(): UseCreateProductResult {
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<unknown>(null)
  const [product, setProduct] = useState<Product | null>(null)

  const execute = useCallback(
    async (shipmentId: string, body: CreateProductRequest): Promise<Product | null> => {
      setPending(true)
      setError(null)
      try {
        const created = await apiClient.createProductInShipment(shipmentId, body)
        setProduct(created)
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

  return { pending, error, product, execute }
}
