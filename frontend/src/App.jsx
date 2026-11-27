import { useEffect, useState } from 'react'
import Dashboard from './Dashboard.jsx'
import './App.css'

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || '/api'

function App() {
  const [apiStatus, setApiStatus] = useState('checking')
  const [email, setEmail] = useState('demo@finanz.local')
  const [password, setPassword] = useState('FinanzDemo2026!')
  const [token, setToken] = useState(() => localStorage.getItem('finanz-token'))
  const [user, setUser] = useState(null)
  const [sessionLoading, setSessionLoading] = useState(Boolean(token))
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    fetch(`${apiBaseUrl}/health`)
      .then((response) => {
        if (!response.ok) throw new Error('API unavailable')
        return response.json()
      })
      .then(() => setApiStatus('online'))
      .catch(() => setApiStatus('offline'))
  }, [])

  useEffect(() => {
    if (!token) return

    let active = true
    fetch(`${apiBaseUrl}/profile`, { headers: { Authorization: `Bearer ${token}` } })
      .then(async (response) => {
        const result = await response.json()
        if (!response.ok) throw new Error(result.message || 'Sesión no válida')
        if (active) setUser(result)
      })
      .catch(() => {
        if (active) handleLogout()
      })
      .finally(() => {
        if (active) setSessionLoading(false)
      })

    return () => { active = false }
  }, [token])

  async function handleLogin(event) {
    event.preventDefault()
    setError('')
    setBusy(true)
    try {
      const response = await fetch(`${apiBaseUrl}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      })
      const result = await response.json()
      if (!response.ok) throw new Error(result.message || 'No se pudo iniciar sesión')
      localStorage.setItem('finanz-token', result.token)
      setSessionLoading(true)
      setToken(result.token)
      setUser(result.user)
    } catch (loginError) {
      setError(loginError.message || 'No se pudo conectar con FinanZ API')
    } finally {
      setBusy(false)
    }
  }

  function handleLogout() {
    localStorage.removeItem('finanz-token')
    setToken(null)
    setUser(null)
    setSessionLoading(false)
  }

  return (
    <main className="shell">
      {!token && <header className="topbar">
        <a className="wordmark" href="/" aria-label="FinanZ inicio"><span>F</span> finanZ</a>
        <div className={`api-indicator ${apiStatus}`} role="status">
          <span /> API {apiStatus === 'checking' ? 'conectando' : apiStatus === 'online' ? 'en línea' : 'sin conexión'}
        </div>
      </header>}

      <section className={`workspace ${token ? 'authenticated' : ''}`}>
        {!token && <div className="intro">
          <p className="eyebrow">TU DINERO, CON DIRECCIÓN</p>
          <h1>Pequeños pasos.<br /><em>Más libertad.</em></h1>
          <p className="intro-copy">Un espacio claro para entender tus gastos, cuidar tus metas y tomar decisiones con calma.</p>
          <div className="orbit" aria-hidden="true">
            <div className="orbit-ring ring-one" />
            <div className="orbit-ring ring-two" />
            <div className="orbit-core"><span>$</span></div>
            <i className="orbit-dot dot-one" /><i className="orbit-dot dot-two" /><i className="orbit-dot dot-three" />
          </div>
          <div className="stat-note"><strong>01</strong><span>Un plan sencillo<br />empieza aquí</span></div>
        </div>}

        {token ? (
          sessionLoading ? <section className="login-panel session-loading" role="status">Cargando tu espacio…</section>
            : <Dashboard token={token} user={user} onLogout={handleLogout} apiStatus={apiStatus} />
        ) : (
          <section className="login-panel" aria-labelledby="login-title">
            <>
              <div className="panel-heading">
                <p className="eyebrow">BIENVENIDO DE VUELTA</p>
                <h2 id="login-title">Entra a tu espacio.</h2>
                <p className="panel-copy">Usa tu cuenta para empezar a ordenar tus finanzas.</p>
              </div>
              <form className="login-form" onSubmit={handleLogin}>
                <label htmlFor="email">Correo electrónico</label>
                <input id="email" type="email" autoComplete="username" value={email} onChange={(event) => setEmail(event.target.value)} required />
                <label htmlFor="password">Contraseña</label>
                <input id="password" type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} required />
                {error && <p className="form-error" role="alert">{error}</p>}
                <button className="primary-button" type="submit" disabled={busy || apiStatus === 'offline'}>
                  {busy ? 'Conectando…' : 'Iniciar sesión'} <span aria-hidden="true">↗</span>
                </button>
              </form>
              <p className="demo-note">Demo local: <strong>demo@finanz.local</strong></p>
            </>
          </section>
        )}
      </section>

      <footer className="footer">
        <span>FinanZ <span className="footer-dot">/</span> Finanzas personales, sin complicaciones.</span>
        <span className="build-tag">PERSONAL FINANCE <span>•</span> 2026</span>
      </footer>
    </main>
  )
}

export default App
