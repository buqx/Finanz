import { useState } from 'react'
import { profileApi } from '../api/client.js'
import { SectionTitle, StatusBanner } from '../components/UiParts.jsx'

function ProfilePage({ user, onUserUpdated }) {
  const [form, setForm] = useState(() => ({
    name: user?.name || '',
    email: user?.email || '',
    currency: user?.currency || 'COP',
    compactView: Boolean(user?.compactView),
  }))
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setNotice('')
    setBusy(true)
    try {
      const updated = await profileApi.update({
        name: form.name.trim(),
        email: form.email.trim(),
        currency: form.currency,
        compactView: Boolean(form.compactView),
      })
      onUserUpdated(updated)
      setNotice('Perfil y preferencias actualizados')
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="view-content">
      <StatusBanner
        error={error}
        notice={notice}
        onClearError={() => setError('')}
        onClearNotice={() => setNotice('')}
      />

      <div className="content-grid management-grid">
        <section className="data-section form-section">
          <SectionTitle title="Perfil y preferencias" />
          <p className="section-copy">Actualiza tus datos básicos, moneda de visualización y densidad de la interfaz.</p>
          <form className="data-form single-form" onSubmit={handleSubmit}>
            <label>
              Nombre
              <input
                type="text"
                maxLength={100}
                required
                value={form.name}
                onChange={(event) => setForm((prev) => ({ ...prev, name: event.target.value }))}
              />
            </label>
            <label>
              Correo electrónico
              <input
                type="email"
                maxLength={180}
                required
                value={form.email}
                onChange={(event) => setForm((prev) => ({ ...prev, email: event.target.value }))}
              />
            </label>
            <label>
              Moneda
              <select
                value={form.currency}
                onChange={(event) => setForm((prev) => ({ ...prev, currency: event.target.value }))}
              >
                <option value="COP">COP — Peso colombiano ($)</option>
                <option value="USD">USD — Dólar estadounidense (US$)</option>
                <option value="EUR">EUR — Euro (€)</option>
              </select>
            </label>
            <label className="checkbox-field">
              <input
                type="checkbox"
                checked={form.compactView}
                onChange={(event) => setForm((prev) => ({ ...prev, compactView: event.target.checked }))}
              />
              <span>Activar vista compacta en tablas y tarjetas</span>
            </label>
            <button className="action-button" type="submit" disabled={busy}>
              {busy ? 'Guardando…' : 'Guardar preferencias'} <span>↗</span>
            </button>
          </form>
        </section>

        <section className="data-section">
          <SectionTitle title="Resumen de cuenta" />
          <div className="profile-meta">
            <div><span>Rol asignado</span><strong>{user?.role || 'USER'}</strong></div>
            <div><span>Moneda activa</span><strong>{user?.currency || 'COP'}</strong></div>
            <div><span>Modo de vista</span><strong>{user?.compactView ? 'Compacta' : 'Estándar'}</strong></div>
          </div>
        </section>
      </div>
    </div>
  )
}

export default ProfilePage
