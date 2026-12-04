import { useEffect } from 'react'
import { ProductCard } from '../components/ProductCard'
import { ErrorDisplay } from '../components/ErrorDisplay'
import { EmptyState } from '../components/EmptyState'
import { LoadingSpinner } from '../components/LoadingSpinner'
import { LoadMoreButton } from '../components/LoadMoreButton'
import { useProducts } from '../hooks/useProducts'
import { navigate, productPath } from '../router'

export function Catalog() {
  const { loading, error, products, hasMore, fetchProducts, loadMore } =
    useProducts()

  useEffect(() => {
    void fetchProducts()
  }, [fetchProducts])

  return (
    <div className="catalog-container">
      <h1 className="catalog-title">Каталог товаров</h1>

      {loading && <LoadingSpinner />}

      {error && <ErrorDisplay message={error} />}

      {!loading && !error && products.length === 0 && <EmptyState />}

      {products.length > 0 && (
        <div className="products-grid">
          {products.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onOpen={() => navigate(productPath(product.id))}
            />
          ))}
        </div>
      )}

      {!loading && !error && hasMore && (
        <LoadMoreButton onClick={() => void loadMore()} />
      )}
    </div>
  )
}
