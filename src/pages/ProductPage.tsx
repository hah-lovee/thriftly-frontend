import { useState } from 'react'
import { ProductStatusBadge } from '../components/ProductStatusBadge'
import { ErrorDisplay } from '../components/ErrorDisplay'
import { LoadingSpinner } from '../components/LoadingSpinner'
import { useCreateBooking } from '../hooks/useCreateBooking'
import { useProduct } from '../hooks/useProduct'
import { formatDateTime } from '../lib/datetime'
import { formatPrice } from '../lib/money'
import { mapErrorToMessage } from '../api/errors'
import { navigate } from '../router'

interface ProductPageProps {
  id: string
}

export function ProductPage({ id }: ProductPageProps) {
  const { loading, error, product, fetchProduct } = useProduct(id)
  const { pending, error: bookingError, booking, execute } = useCreateBooking()

  /* Индекс главного фото в product.photos; миниатюры переключают его. */
  const [selectedPhoto, setSelectedPhoto] = useState(0)
  /* Индексы фото, чья загрузка упала (onError) — не рендерим их. */
  const [brokenPhotos, setBrokenPhotos] = useState<ReadonlySet<number>>(new Set())

  if (loading) {
    return (
      <div className="catalog-container">
        <LoadingSpinner />
      </div>
    )
  }

  if (error !== null) {
    return (
      <div className="catalog-container">
        <ErrorDisplay message={error} onRetry={() => void fetchProduct()} />
      </div>
    )
  }

  if (product === null) {
    return (
      <div className="catalog-container">
        <ErrorDisplay message="Товар не найден" />
      </div>
    )
  }

  const photos = product.photos
  const markBroken = (index: number) => {
    setBrokenPhotos((prev) => {
      if (prev.has(index)) {
        return prev
      }
      const next = new Set(prev)
      next.add(index)
      return next
    })
  }

  const firstWorkingIndex = photos.findIndex((_, index) => !brokenPhotos.has(index))
  const mainIndex = brokenPhotos.has(selectedPhoto) ? firstWorkingIndex : selectedPhoto
  const mainPhoto = mainIndex === -1 ? undefined : photos[mainIndex]

  const handleBook = () => {
    void execute(product.id)
  }

  return (
    <div className="catalog-container">
      {mainPhoto !== undefined && (
        <img
          src={mainPhoto}
          alt={product.name}
          className="product-image product-image--main"
          onError={() => markBroken(mainIndex)}
        />
      )}

      {photos.length > 1 && (
        <div className="photo-gallery">
          {photos.map((photo, index) =>
            brokenPhotos.has(index) ? null : (
              <img
                key={`${photo}-${index}`}
                src={photo}
                alt={`${product.name} — фото ${index + 1}`}
                className={`photo-thumb${index === mainIndex ? ' photo-thumb--active' : ''}`}
                loading="lazy"
                onError={() => markBroken(index)}
                onClick={() => setSelectedPhoto(index)}
              />
            ),
          )}
        </div>
      )}

      <h1 className="product-page-name">{product.name}</h1>
      <p className="product-page-price">{formatPrice(product.priceKopecks)}</p>
      {product.production !== '' && (
        <p className="product-production">Страна производства: {product.production}</p>
      )}

      <div style={{ marginTop: '8px' }}>
        <ProductStatusBadge status={product.status} />
      </div>

      {product.description !== '' && (
        <p className="product-description">{product.description}</p>
      )}

      {booking === null && product.status === 'available' && (
        <button
          type="button"
          className="primary-button"
          disabled={pending}
          onClick={handleBook}
        >
          {pending ? 'Отправляю…' : 'Забронировать'}
        </button>
      )}

      {bookingError !== null && (
        <ErrorDisplay message={mapErrorToMessage(bookingError)} />
      )}

      {booking !== null && (
        <div className="booking-success">
          <p className="booking-success-title">Бронь создана</p>
          <p className="booking-success-deadline">
            Забрать товар нужно до {formatDateTime(booking.deadline)}
          </p>
          <button
            type="button"
            className="primary-button"
            onClick={() => navigate('/bookings')}
          >
            Мои брони
          </button>
        </div>
      )}
    </div>
  )
}
