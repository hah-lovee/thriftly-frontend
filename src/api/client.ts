import { ApiError, isErrorCode } from './errors'
import { restoreInitData } from '../lib/telegram'
import type {
  AdminBookingListResponse,
  Booking,
  BookingListResponse,
  BookingStatus,
  CreateProductRequest,
  CreateShipmentRequest,
  ErrorCode,
  Product,
  ProductListResponse,
  Shipment,
  UploadPhotoResponse,
  User,
} from './types'

const NETWORK_ERROR_MESSAGE =
  'Не удалось связаться с сервером. Проверьте подключение и попробуйте ещё раз'

const DEFAULT_DEV_TELEGRAM_ID = '12345'

interface RequestOptions {
  method?: 'GET' | 'POST'
  query?: Record<string, string>
  body?: unknown
  signal?: AbortSignal
}

/** Достаёт из тела ответа ErrorResponse.error.code / error.message без any. */
function parseErrorBody(body: unknown): { code: ErrorCode | 'unknown'; message?: string } {
  if (typeof body !== 'object' || body === null) {
    return { code: 'unknown' }
  }
  const maybeError = (body as { error?: unknown }).error
  if (typeof maybeError !== 'object' || maybeError === null) {
    return { code: 'unknown' }
  }
  const fields = (maybeError as { code?: unknown; message?: unknown })
  if (typeof fields.code !== 'string' || typeof fields.message !== 'string') {
    return { code: 'unknown' }
  }
  if (!isErrorCode(fields.code)) {
    return { code: 'unknown', message: fields.message }
  }
  return { code: fields.code, message: fields.message }
}

class ApiClient {
  private baseUrl = ''

  private async request<T>(path: string, options: RequestOptions = {}): Promise<T> {
    let response: Response
    try {
      response = await fetch(this.buildUrl(path, options.query), {
        method: options.method ?? 'GET',
        headers: this.buildHeaders(options.body !== undefined),
        body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
        signal: options.signal,
      })
    } catch (error) {
      /* Aborted requests propagate as-is: hooks recognize them by signal.aborted. */
      if (error instanceof DOMException && error.name === 'AbortError') {
        throw error
      }
      throw new ApiError('unknown', 0, NETWORK_ERROR_MESSAGE)
    }

    if (!response.ok) {
      throw await this.toApiError(response)
    }

    return (await response.json()) as T
  }

  private async toApiError(response: Response): Promise<ApiError> {
    const body: unknown = await response.json().catch(() => null)
    const parsed = parseErrorBody(body)
    return new ApiError(parsed.code, response.status, parsed.message)
  }

  private buildUrl(path: string, query?: Record<string, string>): string {
    const search =
      query !== undefined && Object.keys(query).length > 0
        ? `?${new URLSearchParams(query).toString()}`
        : ''
    return `${this.baseUrl}${path}${search}`
  }

  private buildHeaders(hasBody: boolean): Record<string, string> {
    const headers: Record<string, string> = this.buildAuthHeaders()
    if (hasBody) {
      headers['Content-Type'] = 'application/json'
    }
    return headers
  }

  /**
   * Заголовки авторизации.
   *
   * Production mode (Telegram Mini App) — securitySchemes.TelegramMiniApp:
   *   `Authorization: tma <initData>`
   *   Uses `restoreInitData()` which prefers live Telegram initData
   *   and falls back to storage-persisted value.
   *
   * Dev mode (local browser) — securitySchemes.TelegramDev:
   *   `X-Telegram-ID` (env VITE_DEV_TELEGRAM_ID, default '12345') and
   *   optional `X-Telegram-Username`. Activated when:
   *     - live Telegram initData is empty AND
   *     - no persisted initData in storage AND
   *     - VITE_FORCE_DEV_AUTH is not set to 'true'
   */
  private buildAuthHeaders(): Record<string, string> {
    const headers: Record<string, string> = {}

    // VITE_FORCE_DEV_AUTH: override production mode with dev headers
    const forceDev = import.meta.env.VITE_FORCE_DEV_AUTH === 'true'
    if (forceDev) {
      headers['X-Telegram-ID'] =
        import.meta.env.VITE_DEV_TELEGRAM_ID ?? DEFAULT_DEV_TELEGRAM_ID
      const username = import.meta.env.VITE_DEV_TELEGRAM_USERNAME
      if (username !== undefined && username !== '') {
        headers['X-Telegram-Username'] = username
      }
      return headers
    }

    const initData = restoreInitData()
    if (initData !== '') {
      // Production Telegram mode — only Authorization header
      headers['Authorization'] = `tma ${initData}`
      return headers
    }

    // Dev / browser fallback — X-Telegram-ID
    headers['X-Telegram-ID'] =
      import.meta.env.VITE_DEV_TELEGRAM_ID ?? DEFAULT_DEV_TELEGRAM_ID
    const username = import.meta.env.VITE_DEV_TELEGRAM_USERNAME
    if (username !== undefined && username !== '') {
      headers['X-Telegram-Username'] = username
    }
    return headers
  }

  async getMe(signal?: AbortSignal): Promise<User> {
    return this.request<User>('/api/me', { signal })
  }

  async getProducts(
    limit?: number,
    offset?: number,
    signal?: AbortSignal,
  ): Promise<ProductListResponse> {
    const query: Record<string, string> = {}
    if (limit !== undefined) {
      query.limit = String(limit)
    }
    if (offset !== undefined) {
      query.offset = String(offset)
    }
    return this.request<ProductListResponse>('/api/products', { query, signal })
  }

  async getProduct(id: string, signal?: AbortSignal): Promise<Product> {
    return this.request<Product>(`/api/products/${encodeURIComponent(id)}`, {
      signal,
    })
  }

  /* POST /api/products/{id}/bookings — тело запроса не требуется (контракт). */
  async createBooking(productId: string, signal?: AbortSignal): Promise<Booking> {
    return this.request<Booking>(
      `/api/products/${encodeURIComponent(productId)}/bookings`,
      { method: 'POST', signal },
    )
  }

  async getMyBookings(
    limit?: number,
    offset?: number,
    signal?: AbortSignal,
  ): Promise<BookingListResponse> {
    const query: Record<string, string> = {}
    if (limit !== undefined) {
      query.limit = String(limit)
    }
    if (offset !== undefined) {
      query.offset = String(offset)
    }
    return this.request<BookingListResponse>('/api/bookings/my', { query, signal })
  }

  /* POST /api/bookings/{id}/cancel — тело запроса не требуется (контракт). */
  async cancelBooking(bookingId: string, signal?: AbortSignal): Promise<Booking> {
    return this.request<Booking>(
      `/api/bookings/${encodeURIComponent(bookingId)}/cancel`,
      { method: 'POST', signal },
    )
  }

  async getAdminBookings(
    params: { limit?: number; offset?: number; status?: BookingStatus } = {},
    signal?: AbortSignal,
  ): Promise<AdminBookingListResponse> {
    const query: Record<string, string> = {}
    if (params.limit !== undefined) {
      query.limit = String(params.limit)
    }
    if (params.offset !== undefined) {
      query.offset = String(params.offset)
    }
    if (params.status !== undefined) {
      query.status = params.status
    }
    return this.request<AdminBookingListResponse>('/api/bookings', { query, signal })
  }

  /* POST /api/bookings/{id}/confirm — тело запроса не требуется (контракт). */
  async confirmBooking(bookingId: string, signal?: AbortSignal): Promise<Booking> {
    return this.request<Booking>(
      `/api/bookings/${encodeURIComponent(bookingId)}/confirm`,
      { method: 'POST', signal },
    )
  }

  /* POST /api/bookings/{id}/reject — тело запроса не требуется (контракт). */
  async rejectBooking(bookingId: string, signal?: AbortSignal): Promise<Booking> {
    return this.request<Booking>(
      `/api/bookings/${encodeURIComponent(bookingId)}/reject`,
      { method: 'POST', signal },
    )
  }

  async createShipment(
    body: CreateShipmentRequest,
    signal?: AbortSignal,
  ): Promise<Shipment> {
    return this.request<Shipment>('/api/shipments', { method: 'POST', body, signal })
  }

  async createProductInShipment(
    shipmentId: string,
    body: CreateProductRequest,
    signal?: AbortSignal,
  ): Promise<Product> {
    return this.request<Product>(
      `/api/shipments/${encodeURIComponent(shipmentId)}/products`,
      { method: 'POST', body, signal },
    )
  }

  private async uploadFormData(
    path: string,
    formData: FormData,
    signal?: AbortSignal,
  ): Promise<unknown> {
    let response: Response
    try {
      response = await fetch(this.buildUrl(path), {
        method: 'POST',
        headers: this.buildAuthHeaders(),
        body: formData,
        signal,
      })
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') {
        throw error
      }
      throw new ApiError('unknown', 0, NETWORK_ERROR_MESSAGE)
    }

    if (!response.ok) {
      throw await this.toApiError(response)
    }

    return await response.json()
  }

  async uploadProductPhoto(
    productId: string,
    file: File,
    signal?: AbortSignal,
  ): Promise<UploadPhotoResponse> {
    const formData = new FormData()
    formData.append('file', file)
    return this.uploadFormData(
      `/api/products/${encodeURIComponent(productId)}/photos`,
      formData,
      signal,
    ) as Promise<UploadPhotoResponse>
  }
}

export const apiClient = new ApiClient()
