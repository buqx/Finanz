import { useEffect, useState } from 'react'
import { budgetsApi, categoriesApi } from '../api/client.js'
import { BudgetMeter, EmptyState, SectionTitle, StatusBanner } from '../components/UiParts.jsx'
import { currentMonthPeriod, money, MONTH_OPTIONS, monthBounds } from '../utils/format.js'

const emptyBudgetForm = { amountLimit: '', alertThreshold: 80, categoryId: '' }

function BudgetsPage({ user }) {
  const [period, setPeriod] = useState(currentMonthPeriod)
  const [refreshKey, setRefreshKey] = useState(0)
  const [budgets, setBudgets] = useState([])
  const [alerts, setAlerts] = useState([])
  const [expenseCategories, setExpenseCategories] = useState([])
  const [form, setForm] = useState(emptyBudgetForm)
  const [editingId, setEditingId] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const step = (user?.currency || 'COP') === 'COP' ? '1' : '0.01'
  const placeholder = step === '1' ? '0' : '0.00'
  const { label: periodLabel } = monthBounds(period.year, period.month)

  useEffect(() => {
    let active = true
    categoriesApi.list('GASTO')
      .then((data) => { if (active) setExpenseCategories(data) })
      .catch((err) => { if (active) setError(err.message) })
    return () => { active = false }
  }, [])

  useEffect(() => {
    let active = true
    Promise.all([
      budgetsApi.list(period.year, period.month),
      budgetsApi.alerts(period.year, period.month),
    ])
      .then(([budgetList, alertList]) => {
        if (!active) return
        setBudgets(budgetList)
        setAlerts(alertList)
      })
      .catch((err) => { if (active) setError(err.message) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [period.year, period.month, refreshKey])

  function reload(message = '') {
    setError('')
    if (message) setNotice(message)
    setLoading(true)
    setRefreshKey((value) => value + 1)
  }

  function handlePeriodChange(nextPeriod) {
    setError('')
    setLoading(true)
    setPeriod(nextPeriod)
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    const payload = {
      year: Number(period.year),
      month: Number(period.month),
      amountLimit: Number(form.amountLimit),
      alertThreshold: Number(form.alertThreshold),
      categoryId: form.categoryId ? Number(form.categoryId) : null,
    }
    try {
      if (editingId) {
        await budgetsApi.update(editingId, payload)
        setEditingId(null)
        setForm(emptyBudgetForm)
        reload('Presupuesto actualizado')
      } else {
        await budgetsApi.create(payload)
        setForm(emptyBudgetForm)
        reload('Presupuesto creado')
      }
    } catch (err) {
      setError(err.message)
    }
  }

  function startEdit(budget) {
    setEditingId(budget.id)
    setError('')
    setForm({
      amountLimit: String(step === '1' ? Math.round(Number(budget.amountLimit)) : Number(budget.amountLimit)),
      alertThreshold: budget.alertThreshold,
      categoryId: budget.categoryId ? String(budget.categoryId) : '',
    })
  }

  function cancelEdit() {
    setEditingId(null)
    setForm(emptyBudgetForm)
  }

  async function handleDelete(id) {
    setError('')
    try {
      await budgetsApi.remove(id)
      if (editingId === id) cancelEdit()
      reload('Presupuesto eliminado')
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
          <SectionTitle title={editingId ? 'Editar presupuesto' : 'Presupuesto mensual'} />
          <p className="section-copy">Se aplicará a {periodLabel}.</p>
          <form className="data-form single-form" onSubmit={handleSubmit}>
            <label>
              Categoría (opcional)
              <select
                value={form.categoryId}
                onChange={(event) => setForm((prev) => ({ ...prev, categoryId: event.target.value }))}
              >
                <option value="">Presupuesto global (todos los gastos)</option>
                {expenseCategories.map((category) => (
                  <option key={category.id} value={category.id}>{category.name}</option>
                ))}
              </select>
            </label>
            <label>
              Límite mensual
              <input
                type="number"
                min={step}
                step={step}
                required
                value={form.amountLimit}
                onChange={(event) => setForm((prev) => ({ ...prev, amountLimit: event.target.value }))}
                placeholder={placeholder}
              />
            </label>
            <label>
              Umbral de alerta
              <select
                value={form.alertThreshold}
                onChange={(event) => setForm((prev) => ({ ...prev, alertThreshold: Number(event.target.value) }))}
              >
                <option value="50">50%</option>
                <option value="75">75%</option>
                <option value="80">80%</option>
                <option value="90">90%</option>
                <option value="100">100%</option>
              </select>
            </label>
            <div className="form-actions">
              <button className="action-button" type="submit">
                {editingId ? 'Actualizar presupuesto' : 'Crear presupuesto'} <span>↗</span>
              </button>
              {editingId && (
                <button type="button" className="secondary-button" onClick={cancelEdit}>Cancelar</button>
              )}
            </div>
          </form>
        </section>

        <section className="data-section">
          <SectionTitle
            title={`Consumo · ${periodLabel}`}
            extra={(
              <div className="inline-period">
                <select
                  aria-label="Mes del presupuesto"
                  value={period.month}
                  onChange={(event) => handlePeriodChange({ ...period, month: Number(event.target.value) })}
                >
                  {MONTH_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                  ))}
                </select>
                <input
                  aria-label="Año del presupuesto"
                  type="number"
                  min={2000}
                  max={2100}
                  value={period.year}
                  onChange={(event) => {
                    const nextYear = Number(event.target.value)
                    if (nextYear >= 2000) handlePeriodChange({ ...period, year: nextYear })
                  }}
                />
              </div>
            )}
          />

          {alerts.length > 0 && (
            <div className="alerts-box" role="status">
              <strong>Alertas activas ({alerts.length})</strong>
              {alerts.map((alert) => (
                <p key={alert.budgetId}>
                  {alert.message}: {money(alert.spent, user?.currency)} de {money(alert.amountLimit, user?.currency)} ({Number(alert.consumedPercent).toFixed(2)}%)
                </p>
              ))}
            </div>
          )}

          {loading ? (
            <div className="loading-line" role="status">Cargando presupuestos…</div>
          ) : budgets.length ? (
            budgets.map((budget) => (
              <BudgetMeter
                key={budget.id}
                budget={budget}
                currency={user?.currency}
                onEdit={startEdit}
                onDelete={handleDelete}
              />
            ))
          ) : (
            <EmptyState text="No hay presupuestos para este mes." />
          )}
        </section>
      </div>
    </div>
  )
}

export default BudgetsPage
