import { useEffect, useMemo } from 'react'
import { ErrorDisplay } from './ErrorDisplay'
import { LoadingSpinner } from './LoadingSpinner'

export interface PhotoUploadProps {
  currentUrl: string | null
  selectedFile: File | null
  uploading: boolean
  errorMessage: string | null
  onFileSelected: (file: File) => void
  onRetry: () => void
  onClear: () => void
}

export function PhotoUpload({
  currentUrl,
  selectedFile,
  uploading,
  errorMessage,
  onFileSelected,
  onRetry,
  onClear,
}: PhotoUploadProps) {
  const previewUrl = useMemo(
    () => (selectedFile !== null ? URL.createObjectURL(selectedFile) : null),
    [selectedFile],
  )

  useEffect(() => {
    return () => {
      if (previewUrl !== null) {
        URL.revokeObjectURL(previewUrl)
      }
    }
  }, [previewUrl])

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file !== undefined) {
      onFileSelected(file)
    }
  }

  if (currentUrl !== null) {
    return (
      <div className="photo-upload-section">
        <img src={currentUrl} alt="Фото товара" className="photo-upload-preview" />
        <button
          type="button"
          className="secondary-button"
          onClick={onClear}
        >
          Заменить фото
        </button>
      </div>
    )
  }

  if (uploading) {
    return (
      <div className="photo-upload-section">
        <LoadingSpinner />
        <p className="photo-upload-status">Загружаю фото…</p>
      </div>
    )
  }

  if (errorMessage !== null) {
    return (
      <div className="photo-upload-section">
        <ErrorDisplay message={errorMessage} onRetry={onRetry} />
      </div>
    )
  }

  if (selectedFile !== null && previewUrl !== null) {
    return (
      <div className="photo-upload-section">
        <img src={previewUrl} alt="Предпросмотр" className="photo-upload-preview" />
        <div className="photo-upload-actions">
          <button
            type="button"
            className="primary-button"
            onClick={onRetry}
          >
            Загрузить
          </button>
          <button
            type="button"
            className="secondary-button"
            onClick={onClear}
          >
            Отмена
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="photo-upload-section">
      <label className="photo-upload-label">
        <input
          type="file"
          accept="image/*"
          className="photo-upload-input"
          onChange={handleFileChange}
        />
        <span className="photo-upload-empty-text">
          Нажмите, чтобы выбрать фото
        </span>
      </label>
    </div>
  )
}
