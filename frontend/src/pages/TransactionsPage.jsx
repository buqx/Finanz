import { useEffect, useState } from 'react'
import { categoriesApi, transactionsApi } from '../api/client.js'
import { SectionTitle, StatusBanner, TransactionList } from '../components/UiParts.jsx'
import { todayValue } from '../utils/format.js'

const emptyForm = () => ({
  amount: '',
  type: 'GASTO',
  transactionDate: todayValue(),
  description: '',
  categoryId: '',
})

const emptyFilters = { from: '', to: '', type: '', categoryId: '' }

function TransactionsPage({ user }) {
  const [transactions, setTransactions] = useState([])
  const [categories, setCategories] = useState([])
  const [filters, setFilters] = useState(emptyFilters)
  const [appliedFilters, setAppliedFilters] = useState(emptyFilters)
  const [refreshKey, setRefreshKey] = useState(0)
  const [form, setForm] = useState(emptyForm)
  const [editingId, setEditingId] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const step = (user?.currency || 'COP') === 'COP' ? '1' : '0.01'
  const placeholder = step === '1' ? '0' : '0.00'

  useEffect(() => {
    let active = true
    categoriesApi.list()
      .then((data) => { if (active) setCategories(data) })
      .catch((err) => { if (active) setError(err.message) })
    return () => { active = false }
  }, [])

  useEffect(() => {
    let active = true
    transactionsApi.list(appliedFilters)
      .then((data) => { if (active) setTransactions(data) })
      .catch((err) => { if (active) setError(err.message) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [appliedFilters, refreshKey])

  function reload(message = '', nextFilters = appliedFilters) {
    setError('')
    if (message) setNotice(message)
    setLoading(true)
    setAppliedFilters(nextFilters)
    setRefreshKey((value) => value + 1)
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    const payload = {
      amount: Number(form.amount),
      type: form.type,
      transactionDate: form.transactionDate,
      description: form.description.trim() || null,
      categoryId: form.categoryId ? Number(form.categoryId) : null,
    }
    try {
      if (editingId) {
        await transactionsApi.update(editingId, payload)
        setEditingId(null)
        setForm(emptyForm())
        reload('Movimiento actualizado')
      } else {
        await transactionsApi.create(payload)
        setForm(emptyForm())
        reload('Movimiento guardado')
      }
    } catch (err) {
      setError(err.message)
    }
  }

  function startEdit(item) {
    setEditingId(item.id)
    setError('')
    setForm({
      amount: String(step === '1' ? Math.round(Number(item.amount)) : Number(item.amount)),
      type: item.type,
      transactionDate: item.transactionDate,
      description: item.description || '',
      categoryId: item.categoryId ? String(item.categoryId) : '',
    })
  }

  function cancelEdit() {
    setEditingId(null)
    setForm(emptyForm())
  }

  async function handleDelete(id) {
    setError('')
    try {
      await transactionsApi.remove(id)
      if (editingId === id) cancelEdit()
      reload('Movimiento eliminado')
    } catch (err) {
      setError(err.message)
    }
  }

  function applyFilters(event) {
    event.preventDefault()
    reload('', { ...filters })
  }

  function clearFilters() {
    setFilters(emptyFilters)
    reload('', emptyFilters)
  }

  const formCategories = categories.filter((category) => category.type === form.type)
  const filterCategories = filters.type
    ? categories.filter((category) => category.type === filters.type)
    : categories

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
          <SectionTitle title={editingId ? 'Editar movimiento' : 'Nuevo movimiento'} />
          <form className="data-form" onSubmit={handleSubmit}>
            <label>
              Tipo
              <select
                value={form.type}
                onChange={(event) => setForm((prev) => ({ ...prev, type: event.target.value, categoryId: '' }))}
              >
                <option value="GASTO">Gasto</option>
                <option value="INGRESO">Ingreso</option>
              </select>
            </label>
            <label>
              Monto
              <input
                type="number"
                min={step}
                step={step}
                required
                value={form.amount}
                onChange={(event) => setForm((prev) => ({ ...prev, amount: event.target.value }))}
                placeholder={placeholder}
              />
            </label>
            <label>
              Fecha
              <input
                type="date"
                required
                value={form.transactionDate}
                onChange={(event) => setForm((prev) => ({ ...prev, transactionDate: event.target.value }))}
              />
            </label>
            <label>
              Categoría
              <select
                value={form.categoryId}
                onChange={(event) => setForm((prev) => ({ ...prev, categoryId: event.target.value }))}
              >
                <option value="">Sin categoría</option>
                {formCategories.map((category) => (
                  <option key={category.id} value={category.id}>{category.name}</option>
                ))}
              </select>
            </label>
            <label className="full-field">
              Descripción
              <input
                maxLength={300}
                value={form.description}
                onChange={(event) => setForm((prev) => ({ ...prev, description: event.target.value }))}
                placeholder="¿En qué consistió?"
              />
            </label>
            <div className="form-actions full-field">
              <button className="action-button" type="submit">
                {editingId ? 'Actualizar movimiento' : 'Guardar movimiento'} <span>↗</span>
              </button>
              {editingId && (
                <button type="button" className="secondary-button" onClick={cancelEdit}>Cancelar</button>
              )}
            </div>
          </form>
        </section>

        <section className="data-section">
          <SectionTitle title="Tus movimientos" />
          <form className="filter-bar" onSubmit={applyFilters} aria-label="Filtrar movimientos">
            <label>
              Desde
              <input
                type="date"
                value={filters.from}
                onChange={(event) => setFilters((prev) => ({ ...prev, from: event.target.value }))}
              />
            </label>
            <label>
              Hasta
              <input
                type="date"
                value={filters.to}
                onChange={(event) => setFilters((prev) => ({ ...prev, to: event.target.value }))}
              />
            </label>
            <label>
              Tipo
              <select
                value={filters.type}
                onChange={(event) => setFilters((prev) => ({ ...prev, type: event.target.value, categoryId: '' }))}
              >
                <option value="">Todos</option>
                <option value="GASTO">Gasto</option>
                <option value="INGRESO">Ingreso</option>
              </select>
            </label>
            <label>
              Categoría
              <select
                value={filters.categoryId}
                onChange={(event) => setFilters((prev) => ({ ...prev, categoryId: event.target.value }))}
              >
                <option value="">Todas</option>
                {filterCategories.map((category) => (
                  <option key={category.id} value={category.id}>{category.name}</option>
                ))}
              </select>
            </label>
            <div className="filter-buttons">
              <button type="submit" className="small-button">Filtrar</button>
              <button type="button" className="secondary-button small-button" onClick={clearFilters}>Limpiar</button>
            </div>
          </form>

          {loading ? (
            <div className="loading-line" role="status">Cargando movimientos…</div>
          ) : (
            <TransactionList
              items={transactions}
              currency={user?.currency}
              onEdit={startEdit}
              onDelete={handleDelete}
            />
          )}
        </section>
      </div>
    </div>
  )
}

export default TransactionsPage
