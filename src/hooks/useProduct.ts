import { useCallback, useEffect, useRef, useState } from 'react'
import { apiClient } from '../api/client'
import { mapErrorToMessage } from '../api/errors'
import type { Product } from '../api/types'

interface UseProductResult {
  loading: boolean
  error: string | null
  product: Product | null
  /** Повторная загрузка товара (retry после ошибки). */
  fetchProduct: () => Promise<void>
}

export function useProduct(id: string): UseProductResult {
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [product, setProduct] = useState<Product | null>(null)

  const controllerRef = useRef<AbortController | null>(null)

  const fetchProduct = useCallback(async () => {
    controllerRef.current?.abort()
    const controller = new AbortController()
    controllerRef.current = controller

    setLoading(true)
    setError(null)

    try {
      const item = await apiClient.getProduct(id, controller.signal)
      if (controller.signal.aborted) {
        return
      }
      setProduct(item)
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
  }, [id])

  /* Перезапуск при смене id: сброс данных прошлого товара + аборт при unmount. */
  useEffect(() => {
    setProduct(null)
    void fetchProduct()
    return () => {
      controllerRef.current?.abort()
    }
  }, [fetchProduct])

  return { loading, error, product, fetchProduct }
}
