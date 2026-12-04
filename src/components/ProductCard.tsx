import type { KeyboardEvent } from 'react'
import type { Product } from '../api/types'
import { formatPrice } from '../lib/money'
import { ProductStatusBadge } from './ProductStatusBadge'

interface ProductCardProps {
  product: Product
  onOpen?: () => void
}

/** «RU» / «Russia» → «РФ»; прочие значения — как есть; пустая строка скрывается. */
function getProductionText(production: string): string {
  const normalized = production.trim().toLowerCase()
  if (normalized === 'ru' || normalized === 'russia') {
    return 'РФ'
  }
  return production
}

export function ProductCard({ product, onOpen }: ProductCardProps) {
  const productionText = product.production !== '' ? getProductionText(product.production) : ''

  /* Кликабельность доступна с клавиатуры: Enter/Space открывают карточку. */
  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      onOpen?.()
    }
  }

  return (
    <div
      className="product-card"
      role={onOpen === undefined ? undefined : 'button'}
      tabIndex={onOpen === undefined ? undefined : 0}
      onClick={onOpen}
      onKeyDown={onOpen === undefined ? undefined : handleKeyDown}
    >
      <h3 className="product-name">{product.name}</h3>

      {product.photos.length > 0 && (
        <img
          src={product.photos[0]}
          alt={product.name}
          className="product-image"
          loading="lazy"
        />
      )}

      <div className="product-details">
        <p className="product-price">{formatPrice(product.priceKopecks)}</p>
        {productionText !== '' && (
          <p className="product-production">{productionText}</p>
        )}
      </div>

      <div style={{ marginTop: '8px' }}>
        <ProductStatusBadge status={product.status} />
      </div>

      {product.description !== '' && (
        <p className="product-description">{product.description}</p>
      )}
    </div>
  )
}
