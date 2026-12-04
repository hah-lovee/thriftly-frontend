import { useEffect } from 'react'
import type { ReactNode } from 'react'
import { Catalog } from './pages/Catalog'
import { ProductPage } from './pages/ProductPage'
import { MyBookings } from './pages/MyBookings'
import { AdminShipments } from './pages/admin/AdminShipments'
import { AdminBookings } from './pages/admin/AdminBookings'
import { AccessDeniedPage } from './components/AccessDeniedPage'
import { ErrorDisplay } from './components/ErrorDisplay'
import { useMe } from './hooks/useMe'
import { TabBar } from './components/TabBar'
import { LoadingSpinner } from './components/LoadingSpinner'
import { useRoute } from './router'
import {
  applyTheme,
  expand,
  getThemeParams,
  hideBackButton,
  ready,
  showBackButton,
  subscribeThemeChanged,
} from './lib/telegram'

function App() {
  const route = useRoute()
  const { loading, error, user, fetchMe } = useMe()

  useEffect(() => {
    ready()
    expand()
    const themeParams = getThemeParams()
    if (themeParams !== null) {
      applyTheme(themeParams)
    }
    return subscribeThemeChanged(() => {
      const updated = getThemeParams()
      if (updated !== null) {
        applyTheme(updated)
      }
    })
  }, [])

  useEffect(() => {
    if (route.name === 'catalog') {
      hideBackButton()
      return
    }
    showBackButton(() => {
      history.back()
    })
  }, [route])

  const isAdmin = user?.isAdmin === true
  const isAdminRoute =
    route.name === 'adminShipments' || route.name === 'adminBookings'

  let page: ReactNode
  if (route.name === 'catalog') {
    page = <Catalog />
  } else if (route.name === 'product') {
    /* key сбрасывает внутреннее состояние (галерея) при переходе товар → товар. */
    page = <ProductPage key={route.id} id={route.id} />
  } else if (route.name === 'myBookings') {
    page = <MyBookings />
  } else if (isAdminRoute && loading) {
    /* Права ещё не известны — ждём результат useMe. */
    page = <LoadingSpinner />
  } else if (isAdminRoute && error !== null) {
    /* Ошибка сети /api/me не должна выглядеть как «Недостаточно прав». */
    page = <ErrorDisplay message={error} onRetry={() => void fetchMe()} />
  } else if (isAdminRoute && !isAdmin) {
    page = <AccessDeniedPage />
  } else if (route.name === 'adminShipments') {
    page = <AdminShipments />
  } else {
    page = <AdminBookings />
  }

  return (
    <>
      <div className="app-content">{page}</div>
      <TabBar route={route} isAdmin={isAdmin} />
    </>
  )
}

export default App
