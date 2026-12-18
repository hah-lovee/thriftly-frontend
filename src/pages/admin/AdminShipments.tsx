import { useState } from 'react'
import { mapErrorToMessage } from '../../api/errors'
import type { Product, Shipment } from '../../api/types'
import { PhotoUpload } from '../../components/PhotoUpload'
import { ErrorDisplay } from '../../components/ErrorDisplay'
import { SessionLimitationNote } from '../../components/SessionLimitationNote'
import { useCreateProduct } from '../../hooks/useCreateProduct'
import { useCreateShipment } from '../../hooks/useCreateShipment'
import { useUploadPhoto } from '../../hooks/useUploadPhoto'
import { formatDateTime } from '../../lib/datetime'

export function AdminShipments() {
  /* Секция «Создать завоз» */
  const {
    pending: shipmentPending,
    error: shipmentError,
    execute: executeCreateShipment,
  } = useCreateShipment()
  const [dateInput, setDateInput] = useState('')
  const [dateValidationError, setDateValidationError] = useState<string | null>(null)

  /* Завозы этой сессии (локальный список: GET /api/shipments отсутствует) */
  const [sessionShipments, setSessionShipments] = useState<Shipment[]>([])
  const [currentShipmentId, setCurrentShipmentId] = useState<string | null>(null)
  const currentShipment =
    sessionShipments.find((item) => item.id === currentShipmentId) ?? null

  /* Секция «Добавить товар» */
  const {
    pending: productPending,
    error: productError,
    execute: executeCreateProduct,
  } = useCreateProduct()
  const [name, setName] = useState('')
  const [priceInput, setPriceInput] = useState('')
  const [production, setProduction] = useState('')
  const [description, setDescription] = useState('')
  const [formValidationError, setFormValidationError] = useState<string | null>(null)
  const [createdProduct, setCreatedProduct] = useState<Product | null>(null)
  const [productPhotoUrl, setProductPhotoUrl] = useState<string | null>(null)
  const [selectedPhotoFile, setSelectedPhotoFile] = useState<File | null>(null)

  const {
    status: photoStatus,
    error: photoError,
    execute: executeUpload,
  } = useUploadPhoto()

  const handleSelectShipment = (id: string) => {
    setCurrentShipmentId(id)
    setCreatedProduct(null)
    setFormValidationError(null)
  }

  const handleCreateShipment = () => {
    const date = new Date(dateInput)
    if (dateInput === '' || Number.isNaN(date.getTime())) {
      setDateValidationError('Укажите дату и время завоза')
      return
    }
    setDateValidationError(null)
    void (async () => {
      const created = await executeCreateShipment({ date: date.toISOString() })
      if (created !== null) {
        setSessionShipments((prev) => [...prev, created])
        setCurrentShipmentId(created.id)
        setCreatedProduct(null)
      }
    })()
  }

  const handleCreateProduct = () => {
    if (currentShipmentId === null) {
      return
    }
    /* Валидация ДО запроса: контракт вернул бы 400. */
    if (name.trim() === '') {
      setFormValidationError('Заполните название товара')
      return
    }
    if (production.trim() === '') {
      setFormValidationError('Укажите страну производства')
      return
    }
    const rubles = Number(priceInput)
    const priceKopecks = Math.round(rubles * 100)
    if (!Number.isFinite(rubles) || priceKopecks <= 0) {
      setFormValidationError('Укажите цену больше нуля')
      return
    }

    setFormValidationError(null)
    void (async () => {
      const created = await executeCreateProduct(currentShipmentId, {
        name: name.trim(),
        priceKopecks,
        production: production.trim(),
        description: description.trim(),
      })
      if (created !== null) {
        setCreatedProduct(created)
        setProductPhotoUrl(null)
        setSelectedPhotoFile(null)
        setName('')
        setPriceInput('')
        setProduction('')
        setDescription('')
      }
    })()
  }

  return (
    <div className="catalog-container">
      <h1 className="catalog-title">Завозы</h1>

      <section className="admin-section">
        <h2 className="admin-section-title">Создать завоз</h2>
        <div className="form-field">
          <label className="form-label" htmlFor="shipment-date">
            Дата и время завоза
          </label>
          <input
            id="shipment-date"
            type="datetime-local"
            className="form-input"
            value={dateInput}
            onChange={(event) => setDateInput(event.target.value)}
          />
        </div>
        {dateValidationError !== null && (
          <p className="form-hint form-hint--error">{dateValidationError}</p>
        )}
        {shipmentError !== null && (
          <ErrorDisplay message={mapErrorToMessage(shipmentError)} />
        )}
        <button
          type="button"
          className="primary-button"
          disabled={shipmentPending}
          onClick={handleCreateShipment}
        >
          {shipmentPending ? 'Создаю…' : 'Создать завоз'}
        </button>
      </section>

      <section className="admin-section">
        <h2 className="admin-section-title">Завозы этой сессии</h2>
        <SessionLimitationNote />
        {sessionShipments.length === 0 ? (
          <p className="form-hint">Завозов в этой сессии ещё нет</p>
        ) : (
          <div className="admin-shipment-list">
            {sessionShipments.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`admin-shipment-item${
                  item.id === currentShipmentId ? ' admin-shipment-item--active' : ''
                }`}
                onClick={() => handleSelectShipment(item.id)}
              >
                Завоз от {formatDateTime(item.date)}
              </button>
            ))}
          </div>
        )}
      </section>

      {currentShipment !== null && (
        <section className="admin-section">
          <h2 className="admin-section-title">
            Добавить товар в завоз от {formatDateTime(currentShipment.date)}
          </h2>

          <div className="form-field">
            <label className="form-label" htmlFor="product-name">
              Название
            </label>
            <input
              id="product-name"
              type="text"
              className="form-input"
              value={name}
              onChange={(event) => setName(event.target.value)}
            />
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="product-price">
              Цена, ₽
            </label>
            <input
              id="product-price"
              type="number"
              className="form-input"
              min="0.01"
              step="0.01"
              value={priceInput}
              onChange={(event) => setPriceInput(event.target.value)}
            />
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="product-production">
              Страна производства
            </label>
            <input
              id="product-production"
              type="text"
              className="form-input"
              value={production}
              onChange={(event) => setProduction(event.target.value)}
            />
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="product-description">
              Описание
            </label>
            <textarea
              id="product-description"
              className="form-input"
              rows={3}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
            />
          </div>

          {formValidationError !== null && (
            <p className="form-hint form-hint--error">{formValidationError}</p>
          )}
          {productError !== null && (
            <ErrorDisplay message={mapErrorToMessage(productError)} />
          )}
          {createdProduct !== null && (
            <p className="success-note">
              Товар добавлен: {createdProduct.name}. Он появится в каталоге.
            </p>
          )}
          {createdProduct !== null && (
            <div className="admin-section">
              <h3 className="admin-section-title">Фото товара</h3>
              <PhotoUpload
                currentUrl={productPhotoUrl}
                selectedFile={selectedPhotoFile}
                uploading={photoStatus === 'uploading'}
                errorMessage={
                  photoStatus === 'error' ? mapErrorToMessage(photoError) : null
                }
                onFileSelected={setSelectedPhotoFile}
                onRetry={() => {
                  if (createdProduct !== null && selectedPhotoFile !== null) {
                    void executeUpload(createdProduct.id, selectedPhotoFile).then(
                      (url) => {
                        if (url !== null) {
                          setProductPhotoUrl(url)
                        }
                      },
                    )
                  }
                }}
                onClear={() => {
                  setSelectedPhotoFile(null)
                  setProductPhotoUrl(null)
                }}
              />
              {photoStatus === 'success' && (
                <p className="success-note">Фото загружено</p>
              )}
            </div>
          )}

          <button
            type="button"
            className="primary-button"
            disabled={productPending}
            onClick={handleCreateProduct}
          >
            {productPending ? 'Добавляю…' : 'Добавить товар'}
          </button>
        </section>
      )}
    </div>
  )
}
