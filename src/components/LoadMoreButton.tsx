interface LoadMoreButtonProps {
  onClick: () => void
  disabled?: boolean
  loading?: boolean
}

export function LoadMoreButton({
  onClick,
  disabled = false,
  loading = false,
}: LoadMoreButtonProps) {
  return (
    <button
      type="button"
      className="load-more-button"
      onClick={onClick}
      disabled={disabled || loading}
    >
      {loading ? 'Загружаю…' : 'Загрузить ещё'}
    </button>
  )
}
