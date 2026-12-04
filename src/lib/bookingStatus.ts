import type { BookingStatus } from '../api/types'

/* Единый источник текстов статусов брони: используется бейджем и фильтр-чипами. */
export const BOOKING_STATUS_LABELS: Record<BookingStatus, string> = {
  pending: 'Ожидает',
  confirmed: 'Подтверждена',
  rejected: 'Отклонена',
  cancelled: 'Отменена',
  expired: 'Истекла',
  fulfilled: 'Выполнена',
}
