import type { ErrorCode } from './types'

/**
 * Ошибка API: хранит машиночитаемый код из ErrorResponse.error.code,
 * HTTP-статус и (если удалось распарсить тело) серверное сообщение.
 */
export class ApiError extends Error {
  readonly code: ErrorCode | 'unknown'
  readonly status: number
  readonly serverMessage?: string

  constructor(
    code: ErrorCode | 'unknown',
    status: number,
    serverMessage?: string,
    message?: string,
  ) {
    super(message ?? serverMessage ?? 'Произошла ошибка')
    this.name = 'ApiError'
    this.code = code
    this.status = status
    this.serverMessage = serverMessage
  }
}

/* Fallback texts for every error code from the contract
   (api/openapi.yaml → components.schemas.Error.code). The server message
   is preferred because the contract guarantees a human-readable Russian
   message; this map is used only when the body could not be parsed. */
const FALLBACK_MESSAGES: Record<ErrorCode, string> = {
  invalid_request: 'Некорректный запрос',
  product_invalid: 'Некорректные данные товара',
  booking_invalid: 'Некорректная заявка на бронирование',
  unauthorized: 'Откройте приложение через Telegram',
  forbidden: 'Недостаточно прав',
  product_not_found: 'Товар не найден',
  shipment_not_found: 'Завоз не найден',
  booking_not_found: 'Бронь не найдена',
  product_already_sold: 'Товар уже продан',
  product_already_booked: 'Товар уже забронирован',
  product_invalid_status_transition: 'Недопустимый переход статуса товара',
  product_not_sold: 'Товар ещё не продан',
  booking_invalid_status_transition: 'Недопустимый переход статуса брони',
  booking_not_expired: 'Срок брони ещё не истёк',
  booking_deadline_passed: 'Срок брони истёк',
  internal: 'Ошибка сервера, попробуйте позже',
}

const GENERIC_ERROR_MESSAGE = 'Произошла ошибка. Попробуйте ещё раз'

export function isErrorCode(value: string): value is ErrorCode {
  return value in FALLBACK_MESSAGES
}

/**
 * Преобразует любую ошибку в понятный пользователю текст на русском:
 * 1) серверное сообщение из ErrorResponse (человекочитаемое по контракту);
 * 2) фолбэк-текст по машиночитаемому коду;
 * 3) сетевая ошибка / неизвестная ошибка → общий текст.
 */
export function mapErrorToMessage(err: unknown): string {
  if (err instanceof ApiError) {
    if (err.serverMessage !== undefined && err.serverMessage !== '') {
      return err.serverMessage
    }
    if (isErrorCode(err.code)) {
      return FALLBACK_MESSAGES[err.code]
    }
  }
  return GENERIC_ERROR_MESSAGE
}
