/** Форматирует цену из копеек в рубли: 500000 → "5 000,00 ₽" (ru-RU). */
export function formatPrice(priceKopecks: number): string {
  return new Intl.NumberFormat('ru-RU', {
    style: 'currency',
    currency: 'RUB',
  }).format(priceKopecks / 100)
}
