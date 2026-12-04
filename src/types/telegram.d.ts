/* Minimal type definitions for the Telegram WebApp SDK
   (https://telegram.org/js/telegram-web-app.js). Only what the app uses;
   extend deliberately, never fall back to `any`. */

export interface TelegramThemeParams {
  bg_color?: string
  text_color?: string
  hint_color?: string
  link_color?: string
  button_color?: string
  button_text_color?: string
  secondary_bg_color?: string
  header_bg_color?: string
  bottom_bar_bg_color?: string
  accent_text_color?: string
  section_bg_color?: string
  section_header_text_color?: string
  subtitle_text_color?: string
  destructive_text_color?: string
}

export interface TelegramBackButton {
  isVisible: boolean
  show(): void
  hide(): void
  onClick(clickCallback: () => void): void
  offClick(clickCallback: () => void): void
}

export type TelegramEventType = 'themeChanged'

export interface TelegramWebApp {
  initData: string
  version: string
  colorScheme: 'light' | 'dark'
  themeParams: TelegramThemeParams
  isExpanded: boolean
  viewportHeight: number
  viewportStableHeight: number
  ready(): void
  expand(): void
  close(): void
  onEvent(eventType: TelegramEventType, eventHandler: () => void): void
  offEvent(eventType: TelegramEventType, eventHandler: () => void): void
  setHeaderColor?(color: string): void
  setBackgroundColor?(color: string): void
  BackButton: TelegramBackButton
}

declare global {
  interface Window {
    Telegram?: {
      WebApp?: TelegramWebApp
    }
  }
}

export {}
