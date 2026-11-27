import { useEffect, useState } from 'react'
import { Navigate } from 'react-router-dom'
import { adminApi } from '../api/client.js'
import { SectionTitle, StatusBanner, SummaryCard } from '../components/UiParts.jsx'

const emptyForm = { name: '', type: 'GASTO' }

function AdminPage({ user }) {
  const [metrics, setMetrics] = useState(null)
  const [categories, setCategories] = useState([])
  const [refreshKey, setRefreshKey] = useState(0)
  const [form, setForm] = useState(emptyForm)
  const [editingId, setEditingId] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  useEffect(() => {
    if (user?.role !== 'ADMIN') return
    let active = true
    Promise.all([adminApi.metrics(), adminApi.listCategories()])
      .then(([metricsData, categoryList]) => {
        if (!active) return
        setMetrics(metricsData)
        setCategories(categoryList)
      })
      .catch((err) => { if (active) setError(err.message) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [user?.role, refreshKey])

  if (user?.role !== 'ADMIN') {
    return <Navigate to="/" replace />
  }

  function reload(message = '') {
    setError('')
    if (message) setNotice(message)
    setLoading(true)
    setRefreshKey((value) => value + 1)
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    const payload = { name: form.name.trim(), type: form.type }
    try {
      if (editingId) {
        await adminApi.updateCategory(editingId, payload)
        setEditingId(null)
        setForm(emptyForm)
        reload('Categoría base actualizada')
      } else {
        await adminApi.createCategory(payload)
        setForm(emptyForm)
        reload('Categoría base creada')
      }
    } catch (err) {
      setError(err.message)
    }
  }

  function startEdit(category) {
    setEditingId(category.id)
    setError('')
    setForm({ name: category.name, type: category.type })
  }

  function cancelEdit() {
    setEditingId(null)
    setForm(emptyForm)
  }

  async function handleDelete(id) {
    setError('')
    try {
      await adminApi.deleteCategory(id)
      if (editingId === id) cancelEdit()
      reload('Categoría base eliminada')
    } catch (err) {
      setError(err.message)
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

      {loading && <div className="loading-line" role="status">Cargando métricas…</div>}

      <div className="summary-grid admin-metrics-grid">
        <SummaryCard label="USUARIOS" value={metrics?.users ?? 0} tone="income" note="Totales registrados" />
        <SummaryCard label="MOVIMIENTOS" value={metrics?.transactions ?? 0} tone="balance" note="Conteo agregado" />
        <SummaryCard label="PRESUPUESTOS" value={metrics?.budgets ?? 0} tone="expense" note="Conteo agregado" />
        <SummaryCard label="METAS" value={metrics?.savingGoals ?? 0} tone="income" note="Conteo agregado" />
        <SummaryCard label="CATEGORÍAS BASE" value={metrics?.defaultCategories ?? 0} tone="balance" note="Globales" />
      </div>

      <div className="content-grid management-grid">
        <section className="data-section form-section">
          <SectionTitle title={editingId ? 'Editar categoría base' : 'Nueva categoría base'} />
          <form className="data-form single-form" onSubmit={handleSubmit}>
            <label>
              Nombre
              <input
                maxLength={80}
                required
                value={form.name}
                onChange={(event) => setForm((prev) => ({ ...prev, name: event.target.value }))}
                placeholder="Ej. Vivienda"
              />
            </label>
            <label>
              Tipo
              <select
                value={form.type}
                onChange={(event) => setForm((prev) => ({ ...prev, type: event.target.value }))}
              >
                <option value="GASTO">Gasto</option>
                <option value="INGRESO">Ingreso</option>
              </select>
            </label>
            <div className="form-actions">
              <button className="action-button" type="submit">
                {editingId ? 'Actualizar categoría base' : 'Crear categoría base'} <span>↗</span>
              </button>
              {editingId && (
                <button type="button" className="secondary-button" onClick={cancelEdit}>Cancelar</button>
              )}
            </div>
          </form>
        </section>

        <section className="data-section">
          <SectionTitle title="Categorías base del sistema" />
          <div className="category-list">
            {categories.map((category) => (
              <div className="category-row" key={category.id}>
                <span className={`category-dot ${category.type.toLowerCase()}`} />
                <div>
                  <strong>{category.name}</strong>
                  <small>{category.type === 'GASTO' ? 'Gasto' : 'Ingreso'} · Base global</small>
                </div>
                <div className="row-actions">
                  <button
                    type="button"
                    className="icon-button edit-action"
                    aria-label={`Editar categoría base ${category.name}`}
                    onClick={() => startEdit(category)}
                  >
                    ✎
                  </button>
                  <button
                    type="button"
                    className="icon-button danger-action"
                    aria-label={`Eliminar categoría base ${category.name}`}
                    onClick={() => handleDelete(category.id)}
                  >
                    ×
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  )
}

export default AdminPage
