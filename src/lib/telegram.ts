/* Typed access to the Telegram WebApp SDK. No `any`. */

import type { TelegramEventType, TelegramThemeParams, TelegramWebApp } from '../types/telegram'
import { saveInitData, loadInitData } from './storage'

function getWebApp(): TelegramWebApp | undefined {
  if (typeof window === 'undefined') {
    return undefined
  }
  return window.Telegram?.WebApp
}

/** True when the app runs inside a Telegram Mini App (SDK script loaded). */
export function isTelegramAvailable(): boolean {
  return getWebApp() !== undefined
}

/** Raw initData string from Telegram; empty when unavailable (e.g. dev browser). */
export function getInitData(): string {
  return getWebApp()?.initData ?? ''
}

/**
 * Restores initData, preferring live Telegram data and falling back to storage.
 * In production (Telegram): returns live `getInitData()`, saves it to storage.
 * In dev browser: falls back to storage so requests still carry valid auth.
 */
export function restoreInitData(): string {
  const live = getInitData()
  if (live !== '') {
    saveInitData(live)
    return live
  }
  return loadInitData() ?? ''
}

/** Сообщает Telegram, что приложение готово к отрисовке. */
export function ready(): void {
  getWebApp()?.ready()
}

/** Разворачивает Mini App на весь доступный viewport. */
export function expand(): void {
  getWebApp()?.expand()
}

/** Текущие themeParams из Telegram; null вне Telegram (например, dev-браузер). */
export function getThemeParams(): TelegramThemeParams | null {
  const themeParams = getWebApp()?.themeParams
  return themeParams ?? null
}

/* themeParams → CSS-переменные. Пишутся только ключи, заданные в params. */
const THEME_VARS: readonly (readonly [keyof TelegramThemeParams, string])[] = [
  ['bg_color', '--tg-theme-bg-color'],
  ['text_color', '--tg-theme-text-color'],
  ['hint_color', '--tg-theme-hint-color'],
  ['link_color', '--tg-theme-link-color'],
  ['button_color', '--tg-theme-button-color'],
  ['button_text_color', '--tg-theme-button-text-color'],
  ['secondary_bg_color', '--tg-theme-secondary-bg-color'],
  ['accent_text_color', '--tg-theme-accent-text-color'],
  ['destructive_text_color', '--tg-theme-destructive-text-color'],
]

export function applyTheme(params: TelegramThemeParams): void {
  if (typeof document === 'undefined') {
    return
  }
  const root = document.documentElement
  for (const [key, cssVar] of THEME_VARS) {
    const value = params[key]
    if (value !== undefined) {
      root.style.setProperty(cssVar, value)
    }
  }
}

/**
 * Подписка на смену темы Telegram. Возвращает функцию отписки.
 * Вне Telegram возвращает no-op отписку.
 */
export function subscribeThemeChanged(onChange: () => void): () => void {
  const webApp = getWebApp()
  if (webApp === undefined) {
    return () => undefined
  }
  const eventType: TelegramEventType = 'themeChanged'
  webApp.onEvent(eventType, onChange)
  return () => {
    webApp.offEvent(eventType, onChange)
  }
}

/* BackButton: колбэк хранится на уровне модуля, чтобы при смене роутов
   старый снимался через offClick и не накапливался. */
let currentBackCallback: (() => void) | null = null

export function showBackButton(onClick: () => void): void {
  const webApp = getWebApp()
  if (webApp === undefined) {
    return
  }
  if (currentBackCallback !== null) {
    webApp.BackButton.offClick(currentBackCallback)
  }
  currentBackCallback = onClick
  webApp.BackButton.onClick(onClick)
  webApp.BackButton.show()
}

export function hideBackButton(): void {
  const webApp = getWebApp()
  if (webApp === undefined) {
    currentBackCallback = null
    return
  }
  if (currentBackCallback !== null) {
    webApp.BackButton.offClick(currentBackCallback)
    currentBackCallback = null
  }
  webApp.BackButton.hide()
}
