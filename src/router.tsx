import { useEffect, useState } from 'react'

export type Route =
  | { name: 'catalog' }
  | { name: 'product'; id: string }
  | { name: 'myBookings' }
  | { name: 'adminShipments' }
  | { name: 'adminBookings' }

/** Парсит location.hash в Route; невалидный/пустой hash трактуется как catalog. */
function parseHash(hash: string): Route {
  const segments = hash
    .replace(/^#/, '')
    .split('/')
    .filter((segment) => segment !== '')

  if (segments.length === 0) {
    return { name: 'catalog' }
  }

  switch (segments[0]) {
    case 'product':
      return segments.length === 2 && segments[1] !== ''
        ? { name: 'product', id: segments[1] }
        : { name: 'catalog' }
    case 'bookings':
      return segments.length === 1 ? { name: 'myBookings' } : { name: 'catalog' }
    case 'admin':
      if (segments.length === 2 && segments[1] === 'shipments') {
        return { name: 'adminShipments' }
      }
      if (segments.length === 2 && segments[1] === 'bookings') {
        return { name: 'adminBookings' }
      }
      return { name: 'catalog' }
    default:
      return { name: 'catalog' }
  }
}

export function useRoute(): Route {
  const [route, setRoute] = useState<Route>(() => parseHash(window.location.hash))

  useEffect(() => {
    const handleHashChange = () => {
      setRoute(parseHash(window.location.hash))
    }
    window.addEventListener('hashchange', handleHashChange)
    return () => {
      window.removeEventListener('hashchange', handleHashChange)
    }
  }, [])

  return route
}

export function navigate(path: string): void {
  window.location.hash = path
}

/** Путь карточки товара (id — uuid из контракта). */
export function productPath(id: string): string {
  return `/product/${encodeURIComponent(id)}`
}
