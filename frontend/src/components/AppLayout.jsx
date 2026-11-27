import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { currencySymbol, currentMonthPeriod, monthBounds } from '../utils/format.js'

const BASE_NAV = [
  { to: '/', label: 'Resumen', end: true },
  { to: '/movimientos', label: 'Movimientos' },
  { to: '/presupuestos', label: 'Presupuestos' },
  { to: '/metas', label: 'Metas' },
  { to: '/estadisticas', label: 'Estadísticas' },
  { to: '/categorias', label: 'Categorías' },
  { to: '/perfil', label: 'Perfil' },
]

function AppLayout({ user, apiStatus, onLogout }) {
  const location = useLocation()
  const navItems = user?.role === 'ADMIN'
    ? [...BASE_NAV, { to: '/admin', label: 'Admin' }]
    : BASE_NAV

  const currentItem = navItems.find((item) => (item.end ? location.pathname === item.to : location.pathname.startsWith(item.to)))
  const firstName = user?.name?.split(' ')[0] || 'FinanZ'
  const { year, month } = currentMonthPeriod()
  const { label: monthLabel } = monthBounds(year, month)

  return (
    <main className="shell">
      <section className="workspace authenticated">
        <section className={`app-frame ${user?.compactView ? 'compact' : ''}`} aria-label="Aplicación de finanzas">
          <header className="app-topbar">
            <div className="app-brand">
              <span>F</span><strong>finanZ</strong><small>MI ESPACIO</small>
            </div>
            <div className="app-account">
              <span className={`api-indicator ${apiStatus}`}>
                <span /> API {apiStatus === 'online' ? 'en línea' : apiStatus === 'checking' ? 'conectando' : 'sin conexión'}
              </span>
              <span className="account-name">{user?.name || user?.email}</span>
              <button type="button" className="text-button" onClick={onLogout}>Salir</button>
            </div>
          </header>

          <div className="app-layout">
            <nav className="side-nav" aria-label="Secciones">
              <p className="nav-caption">FINANZAS</p>
              {navItems.map((item, index) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) => `nav-item ${isActive ? 'selected' : ''}`}
                >
                  <span className="nav-index">0{index + 1}</span>{item.label}
                </NavLink>
              ))}
              <div className="side-note">
                <span className="side-note-mark">{currencySymbol(user?.currency)}</span>
                <p>Una decisión a la vez.</p>
              </div>
            </nav>

            <main className="dashboard-main">
              <div className="dashboard-heading">
                <div>
                  <p className="eyebrow">{monthLabel.toUpperCase()}</p>
                  <h1>Hola, {firstName}.</h1>
                  <p className="dashboard-subtitle">Este es el estado de tus finanzas personales.</p>
                </div>
                {currentItem && currentItem.to !== '/' && (
                  <span className="view-kicker">{currentItem.label}</span>
                )}
              </div>

              <Outlet />
            </main>
          </div>
        </section>
      </section>

      <footer className="footer">
        <span>FinanZ <span className="footer-dot">/</span> Finanzas personales, sin complicaciones.</span>
        <span className="build-tag">PERSONAL FINANCE <span>•</span> 2026</span>
      </footer>
    </main>
  )
}

export default AppLayout
