import { useCallback, useRef, useState } from 'react'
import { apiClient } from '../api/client'

type UploadStatus = 'idle' | 'uploading' | 'success' | 'error'

interface UseUploadPhotoResult {
  status: UploadStatus
  url: string | null
  error: unknown
  execute(productId: string, file: File): Promise<string | null>
  abort(): void
}

export function useUploadPhoto(): UseUploadPhotoResult {
  const [status, setStatus] = useState<UploadStatus>('idle')
  const [url, setUrl] = useState<string | null>(null)
  const [error, setError] = useState<unknown>(null)
  const abortControllerRef = useRef<AbortController | null>(null)

  const execute = useCallback(
    async (productId: string, file: File): Promise<string | null> => {
      // Сброс состояния от предыдущей попытки
      setError(null)
      setStatus('idle')

      // Отмена предыдущего запроса
      abortControllerRef.current?.abort()
      abortControllerRef.current = new AbortController()
      setStatus('uploading')
      setUrl(null)

      try {
        const response = await apiClient.uploadProductPhoto(
          productId,
          file,
          abortControllerRef.current.signal,
        )
        setUrl(response.url)
        setStatus('success')
        return response.url
      } catch (err) {
        setError(err)
        setStatus('error')
        return null
      } finally {
        abortControllerRef.current = null
      }
    },
    [],
  )

  const abort = useCallback(() => {
    abortControllerRef.current?.abort()
    abortControllerRef.current = null
    setStatus('idle')
  }, [])

  return { status, url, error, execute, abort }
}
