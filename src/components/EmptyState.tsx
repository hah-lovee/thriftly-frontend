interface EmptyStateProps {
  title?: string
  description?: string
}

export function EmptyState({
  title = 'Товаров не найдено',
  description = 'Попробуйте изменить параметры поиска',
}: EmptyStateProps) {
  return (
    <div className="empty-container">
      <svg width="64" height="64" viewBox="0 0 64 64" aria-hidden="true">
        <rect x="12" y="12" width="40" height="40" rx="8" fill="none" stroke="currentColor" strokeWidth="8" />
        <path d="M22 36l10-10 10 10" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      </svg>
      <p style={{ marginTop: '16px', fontSize: '18px' }}>{title}</p>
      <p style={{ marginTop: '8px', fontSize: '14px' }}>{description}</p>
    </div>
  )
}
