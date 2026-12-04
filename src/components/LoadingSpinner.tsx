interface LoadingSpinnerProps {
  className?: string;
}

export function LoadingSpinner({ className = '' }: LoadingSpinnerProps) {
  return (
    <div className={`loader-wrapper ${className}`}>
      <svg width="48" height="48" viewBox="0 0 48 48" aria-hidden="true">
        <circle cx="24" cy="24" r="20" fill="none" stroke="currentColor" strokeWidth="6" />
        <circle cx="24" cy="24" r="16" fill="none" stroke="currentColor" strokeWidth="3" className="spinner-ring" />
        <circle cx="24" cy="24" r="12" fill="none" stroke="currentColor" strokeWidth="3" className="spinner-ring-inner" />
      </svg>
      <p style={{ marginTop: '8px', fontSize: '14px' }}>Загрузка…</p>
    </div>
  )
}
