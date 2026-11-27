import { useEffect, useState } from 'react'
import { categoriesApi } from '../api/client.js'
import { SectionTitle, StatusBanner } from '../components/UiParts.jsx'

const emptyCategoryForm = { name: '', type: 'GASTO' }

function CategoriesPage() {
  const [categories, setCategories] = useState([])
  const [refreshKey, setRefreshKey] = useState(0)
  const [form, setForm] = useState(emptyCategoryForm)
  const [editingId, setEditingId] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  useEffect(() => {
    let active = true
    categoriesApi.list()
      .then((data) => { if (active) setCategories(data) })
      .catch((err) => { if (active) setError(err.message) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [refreshKey])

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
        await categoriesApi.update(editingId, payload)
        setEditingId(null)
        setForm(emptyCategoryForm)
        reload('Categoría actualizada')
      } else {
        await categoriesApi.create(payload)
        setForm(emptyCategoryForm)
        reload('Categoría creada')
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
    setForm(emptyCategoryForm)
  }

  async function handleDelete(categoryId) {
    setError('')
    try {
      await categoriesApi.remove(categoryId)
      if (editingId === categoryId) cancelEdit()
      reload('Categoría eliminada')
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

      <div className="content-grid management-grid">
        <section className="data-section form-section">
          <SectionTitle title={editingId ? 'Editar categoría personal' : 'Nueva categoría personal'} />
          <form className="data-form single-form" onSubmit={handleSubmit}>
            <label>
              Nombre
              <input
                maxLength={80}
                required
                value={form.name}
                onChange={(event) => setForm((prev) => ({ ...prev, name: event.target.value }))}
                placeholder="Ej. Salud"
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
                {editingId ? 'Actualizar categoría' : 'Crear categoría'} <span>↗</span>
              </button>
              {editingId && (
                <button type="button" className="secondary-button" onClick={cancelEdit}>Cancelar</button>
              )}
            </div>
          </form>
        </section>

        <section className="data-section">
          <SectionTitle title="Categorías disponibles" />
          {loading ? (
            <div className="loading-line" role="status">Cargando categorías…</div>
          ) : (
            <div className="category-list">
              {categories.map((category) => (
                <div className="category-row" key={category.id}>
                  <span className={`category-dot ${category.type.toLowerCase()}`} />
                  <div>
                    <strong>{category.name}</strong>
                    <small>{category.type === 'GASTO' ? 'Gasto' : 'Ingreso'} · {category.defaultCategory ? 'Base' : 'Personal'}</small>
                  </div>
                  {!category.defaultCategory && (
                    <div className="row-actions">
                      <button
                        type="button"
                        className="icon-button edit-action"
                        aria-label={`Editar ${category.name}`}
                        title="Editar"
                        onClick={() => startEdit(category)}
                      >
                        ✎
                      </button>
                      <button
                        type="button"
                        className="icon-button danger-action"
                        aria-label={`Eliminar ${category.name}`}
                        title="Eliminar"
                        onClick={() => handleDelete(category.id)}
                      >
                        ×
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  )
}

export default CategoriesPage
