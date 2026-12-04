import type { Route } from '../router'
import { navigate } from '../router'

interface TabBarProps {
  route: Route
  isAdmin: boolean
}

interface TabItem {
  path: string
  label: string
  active: boolean
}

function buildTabs(route: Route, isAdmin: boolean): TabItem[] {
  const tabs: TabItem[] = [
    {
      path: '/',
      label: 'Каталог',
      active: route.name === 'catalog' || route.name === 'product',
    },
    {
      path: '/bookings',
      label: 'Мои брони',
      active: route.name === 'myBookings',
    },
  ]
  if (isAdmin) {
    tabs.push({
      path: '/admin/shipments',
      label: 'Админ',
      active: route.name === 'adminShipments' || route.name === 'adminBookings',
    })
  }
  return tabs
}

export function TabBar({ route, isAdmin }: TabBarProps) {
  return (
    <nav className="tab-bar">
      {buildTabs(route, isAdmin).map((tab) => (
        <button
          key={tab.path}
          type="button"
          className={`tab-bar-item${tab.active ? ' tab-bar-item--active' : ''}`}
          onClick={() => navigate(tab.path)}
        >
          {tab.label}
        </button>
      ))}
    </nav>
  )
}
