/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Dev-mode Telegram user id sent as X-Telegram-ID (default: '12345'). */
  readonly VITE_DEV_TELEGRAM_ID?: string
  /** Optional dev-mode username sent as X-Telegram-Username. */
  readonly VITE_DEV_TELEGRAM_USERNAME?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
