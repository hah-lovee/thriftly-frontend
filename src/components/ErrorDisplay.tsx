interface ErrorDisplayProps {
  message: string
  onRetry?: () => void
}

export function ErrorDisplay({ message, onRetry }: ErrorDisplayProps) {
  return (
    <div className="error-container">
      <svg width="48" height="48" viewBox="0 0 48 48" aria-hidden="true">
        <circle cx="24" cy="24" r="20" fill="none" stroke="currentColor" strokeWidth="6" />
        <path d="M15 23h18m-9-8l7 7m-7 7L20 21" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <p style={{ marginTop: '8px', fontSize: '14px' }}>{message}</p>
      {onRetry !== undefined && (
        <button type="button" className="primary-button" onClick={onRetry}>
          Повторить
        </button>
      )}
    </div>
  )
}
