import { useState } from 'react'
import { Link } from 'react-router-dom'
import { authApi } from '../api/client.js'

function AuthPage({ mode = 'login', apiStatus, onAuthenticated }) {
  const isRegister = mode === 'register'
  const [name, setName] = useState('')
  const [email, setEmail] = useState(isRegister ? '' : 'demo@finanz.local')
  const [password, setPassword] = useState(isRegister ? '' : 'FinanzDemo2026!')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setBusy(true)
    try {
      const payload = isRegister
        ? await authApi.register({ name: name.trim(), email: email.trim(), password })
        : await authApi.login({ email: email.trim(), password })
      onAuthenticated(payload)
    } catch (authError) {
      setError(authError.message || 'No se pudo completar la autenticación')
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="shell">
      <header className="topbar">
        <Link className="wordmark" to="/login" aria-label="FinanZ inicio">
          <span>F</span> finanZ
        </Link>
        <div className={`api-indicator ${apiStatus}`} role="status">
          <span /> API {apiStatus === 'checking' ? 'conectando' : apiStatus === 'online' ? 'en línea' : 'sin conexión'}
        </div>
      </header>

      <section className="workspace">
        <div className="intro">
          <p className="eyebrow">TU DINERO, CON DIRECCIÓN</p>
          <h1>Pequeños pasos.<br /><em>Más libertad.</em></h1>
          <p className="intro-copy">
            Un espacio claro para entender tus gastos, cuidar tus metas y tomar decisiones con calma.
          </p>
          <div className="orbit" aria-hidden="true">
            <div className="orbit-ring ring-one" />
            <div className="orbit-ring ring-two" />
            <div className="orbit-core"><span>$</span></div>
            <i className="orbit-dot dot-one" /><i className="orbit-dot dot-two" /><i className="orbit-dot dot-three" />
          </div>
          <div className="stat-note"><strong>01</strong><span>Un plan sencillo<br />empieza aquí</span></div>
        </div>

        <section className="login-panel" aria-labelledby="auth-title">
          <div className="auth-tabs" role="tablist" aria-label="Modo de acceso">
            <Link
              role="tab"
              aria-selected={!isRegister}
              className={`auth-tab ${!isRegister ? 'active' : ''}`}
              to="/login"
              onClick={() => setError('')}
            >
              Iniciar sesión
            </Link>
            <Link
              role="tab"
              aria-selected={isRegister}
              className={`auth-tab ${isRegister ? 'active' : ''}`}
              to="/register"
              onClick={() => {
                setError('')
                if (email === 'demo@finanz.local') {
                  setEmail('')
                  setPassword('')
                }
              }}
            >
              Crear cuenta
            </Link>
          </div>

          <div className="panel-heading">
            <p className="eyebrow">{isRegister ? 'EMPIEZA HOY' : 'BIENVENIDO DE VUELTA'}</p>
            <h2 id="auth-title">{isRegister ? 'Crea tu espacio.' : 'Entra a tu espacio.'}</h2>
            <p className="panel-copy">
              {isRegister
                ? 'Regístrate gratis para ordenar tus ingresos, presupuestos y metas.'
                : 'Usa tu cuenta para empezar a ordenar tus finanzas.'}
            </p>
          </div>

          <form className="login-form" onSubmit={handleSubmit}>
            {isRegister && (
              <>
                <label htmlFor="name">Nombre completo</label>
                <input
                  id="name"
                  type="text"
                  maxLength={100}
                  autoComplete="name"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="Ej. Camila Rojas"
                  required
                />
              </>
            )}

            <label htmlFor="email">Correo electrónico</label>
            <input
              id="email"
              type="email"
              maxLength={180}
              autoComplete="username"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="correo@ejemplo.com"
              required
            />

            <label htmlFor="password">Contraseña</label>
            <input
              id="password"
              type="password"
              minLength={isRegister ? 8 : undefined}
              maxLength={72}
              autoComplete={isRegister ? 'new-password' : 'current-password'}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder={isRegister ? 'Mínimo 8 caracteres' : '••••••••'}
              required
            />

            {error && <p className="form-error" role="alert">{error}</p>}

            <button className="primary-button" type="submit" disabled={busy || apiStatus === 'offline'}>
              {busy ? 'Conectando…' : isRegister ? 'Crear cuenta' : 'Iniciar sesión'} <span aria-hidden="true">↗</span>
            </button>
          </form>

          {!isRegister && (
            <p className="demo-note">
              Demo local: <strong>demo@finanz.local</strong> · <strong>FinanzDemo2026!</strong>
            </p>
          )}
        </section>
      </section>

      <footer className="footer">
        <span>FinanZ <span className="footer-dot">/</span> Finanzas personales, sin complicaciones.</span>
        <span className="build-tag">PERSONAL FINANCE <span>•</span> 2026</span>
      </footer>
    </main>
  )
}

export default AuthPage
