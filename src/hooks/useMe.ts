import { useCallback, useEffect, useRef, useState } from 'react'
import { apiClient } from '../api/client'
import { mapErrorToMessage } from '../api/errors'
import type { User } from '../api/types'

interface UseMeResult {
  loading: boolean
  error: string | null
  user: User | null
  /** Повторная загрузка текущего пользователя (например, retry после ошибки). */
  fetchMe: () => Promise<void>
}

export function useMe(): UseMeResult {
  /* Данные запрашиваются сразу при монтировании, поэтому loading изначально true. */
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [user, setUser] = useState<User | null>(null)

  const controllerRef = useRef<AbortController | null>(null)

  /* Выполняет запрос с переданным контроллером; setState — только после await. */
  const runRequest = useCallback(async (controller: AbortController) => {
    try {
      const me = await apiClient.getMe(controller.signal)
      if (controller.signal.aborted) {
        return
      }
      setUser(me)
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

  const fetchMe = useCallback(async () => {
    controllerRef.current?.abort()
    const controller = new AbortController()
    controllerRef.current = controller
    setLoading(true)
    await runRequest(controller)
  }, [runRequest])

  useEffect(() => {
    const controller = new AbortController()
    controllerRef.current = controller
    void runRequest(controller)
    return () => {
      controller.abort()
    }
  }, [runRequest])

  return { loading, error, user, fetchMe }
}
