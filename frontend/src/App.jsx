import { useEffect, useState } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { authApi, clearStoredToken, getStoredToken, healthApi, profileApi, setStoredToken } from './api/client.js'
import AppLayout from './components/AppLayout.jsx'
import AuthPage from './components/AuthPage.jsx'
import AdminPage from './pages/AdminPage.jsx'
import BudgetsPage from './pages/BudgetsPage.jsx'
import CategoriesPage from './pages/CategoriesPage.jsx'
import GoalsPage from './pages/GoalsPage.jsx'
import OverviewPage from './pages/OverviewPage.jsx'
import ProfilePage from './pages/ProfilePage.jsx'
import StatisticsPage from './pages/StatisticsPage.jsx'
import TransactionsPage from './pages/TransactionsPage.jsx'
import './App.css'
import './Dashboard.css'

export function AppRoutes() {
  const [apiStatus, setApiStatus] = useState('checking')
  const [token, setToken] = useState(() => getStoredToken())
  const [user, setUser] = useState(null)

  useEffect(() => {
    let active = true
    healthApi.check()
      .then(() => { if (active) setApiStatus('online') })
      .catch(() => { if (active) setApiStatus('offline') })
    return () => { active = false }
  }, [])

  useEffect(() => {
    if (!token || user) return
    let active = true
    profileApi.get()
      .then((profile) => {
        if (active) setUser(profile)
      })
      .catch(() => {
        if (active) {
          clearStoredToken()
          setToken(null)
          setUser(null)
        }
      })
    return () => { active = false }
  }, [token, user])

  function handleAuthenticated(payload) {
    setStoredToken(payload.token)
    setToken(payload.token)
    setUser(payload.user)
  }

  function handleLogout() {
    authApi.logout()
    clearStoredToken()
    setToken(null)
    setUser(null)
  }

  if (!token) {
    return (
      <Routes>
        <Route path="/login" element={<AuthPage mode="login" apiStatus={apiStatus} onAuthenticated={handleAuthenticated} />} />
        <Route path="/register" element={<AuthPage mode="register" apiStatus={apiStatus} onAuthenticated={handleAuthenticated} />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    )
  }

  if (!user) {
    return (
      <main className="shell">
        <section className="workspace authenticated">
          <section className="login-panel session-loading" role="status">Cargando tu espacio…</section>
        </section>
      </main>
    )
  }

  return (
    <Routes>
      <Route path="/" element={<AppLayout user={user} apiStatus={apiStatus} onLogout={handleLogout} />}>
        <Route index element={<OverviewPage user={user} />} />
        <Route path="movimientos" element={<TransactionsPage user={user} />} />
        <Route path="presupuestos" element={<BudgetsPage user={user} />} />
        <Route path="metas" element={<GoalsPage user={user} />} />
        <Route path="estadisticas" element={<StatisticsPage user={user} />} />
        <Route path="categorias" element={<CategoriesPage />} />
        <Route path="perfil" element={<ProfilePage user={user} onUserUpdated={setUser} />} />
        <Route path="admin" element={<AdminPage user={user} />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}

function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  )
}

export default App
