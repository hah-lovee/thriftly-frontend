import { useCallback, useEffect, useRef, useState } from 'react'
import { apiClient } from '../api/client'
import { mapErrorToMessage } from '../api/errors'
import type { Product } from '../api/types'

const PAGE_SIZE = 20

interface UseProductsResult {
  loading: boolean
  error: string | null
  products: Product[]
  hasMore: boolean
  /** Загружает первую страницу (заменяет список). */
  fetchProducts: () => Promise<void>
  /** Догружает следующую страницу (аппендит), только если есть hasMore. */
  loadMore: () => Promise<void>
}

export function useProducts(): UseProductsResult {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [products, setProducts] = useState<Product[]>([])
  const [hasMore, setHasMore] = useState(false)

  /* Смещение следующей страницы; актуально всегда, т.к. обновляется
     вместе с результатом. Позволяет loadMore обходиться без items в deps. */
  const offsetRef = useRef(0)
  const controllerRef = useRef<AbortController | null>(null)

  const fetchPage = useCallback(async (offset: number, append: boolean) => {
    controllerRef.current?.abort()
    const controller = new AbortController()
    controllerRef.current = controller

    setLoading(true)
    setError(null)

    try {
      const response = await apiClient.getProducts(PAGE_SIZE, offset, controller.signal)
      if (controller.signal.aborted) {
        return
      }
      offsetRef.current = append ? offset + response.items.length : response.items.length
      setProducts((prev) => (append ? [...prev, ...response.items] : response.items))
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

  const fetchProducts = useCallback(() => fetchPage(0, false), [fetchPage])

  const loadMore = useCallback(async () => {
    /* Гард: догрузка имеет смысл только при непросмотренной хвосте. */
    if (!hasMore) {
      return
    }
    await fetchPage(offsetRef.current, true)
  }, [fetchPage, hasMore])

  useEffect(() => {
    return () => {
      controllerRef.current?.abort()
    }
  }, [])

  return { loading, error, products, hasMore, fetchProducts, loadMore }
}
