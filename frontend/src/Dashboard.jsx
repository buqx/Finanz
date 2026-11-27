import { useEffect, useState } from 'react'
import './Dashboard.css'

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || '/api'
const today = new Date()
const dateValue = (date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
const monthStart = dateValue(new Date(today.getFullYear(), today.getMonth(), 1))
const monthEnd = dateValue(new Date(today.getFullYear(), today.getMonth() + 1, 0))
const money = (value, currency = 'COP') => new Intl.NumberFormat('es-CO', {
  style: 'currency',
  currency,
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
}).format(Number(value || 0))
const dateLabel = (value) => new Intl.DateTimeFormat('es-ES', { day: '2-digit', month: 'short', year: 'numeric' }).format(new Date(`${value}T12:00:00`))

async function apiRequest(path, token, options = {}) {
  const response = await fetch(`${apiBaseUrl}${path}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${token}`,
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...options.headers,
    },
  })
  const payload = response.status === 204 ? null : await response.json()
  if (!response.ok) throw new Error(payload?.message || 'No se pudo completar la solicitud')
  return payload
}

function Dashboard({ token, user, onLogout, apiStatus }) {
  const [activeView, setActiveView] = useState('Resumen')
  const [transactions, setTransactions] = useState([])
  const [budgets, setBudgets] = useState([])
  const [goals, setGoals] = useState([])
  const [categories, setCategories] = useState([])
  const [statistics, setStatistics] = useState(null)
  const [loading, setLoading] = useState(true)
  const [refreshKey, setRefreshKey] = useState(0)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [transactionType, setTransactionType] = useState('GASTO')
  const [contributionAmounts, setContributionAmounts] = useState({})
  const [transactionForm, setTransactionForm] = useState({ amount: '', type: 'GASTO', transactionDate: dateValue(today), description: '', categoryId: '' })
  const [budgetForm, setBudgetForm] = useState({ amountLimit: '', alertThreshold: 80 })
  const [goalForm, setGoalForm] = useState({ name: '', targetAmount: '', deadline: '' })
  const [categoryForm, setCategoryForm] = useState({ name: '', type: 'GASTO' })

  useEffect(() => {
    let active = true
    Promise.allSettled([
      apiRequest('/transactions', token),
      apiRequest(`/budgets?year=${today.getFullYear()}&month=${today.getMonth() + 1}`, token),
      apiRequest('/goals', token),
      apiRequest('/categories', token),
      apiRequest(`/statistics?from=${monthStart}&to=${monthEnd}`, token),
    ]).then((results) => {
      if (!active) return
      const [transactionResult, budgetResult, goalResult, categoryResult, statisticsResult] = results
      const failed = results.find((result) => result.status === 'rejected')
      if (failed) setError(failed.reason?.message || 'No se pudieron cargar todos los datos')
      if (transactionResult.status === 'fulfilled') setTransactions(transactionResult.value)
      if (budgetResult.status === 'fulfilled') setBudgets(budgetResult.value)
      if (goalResult.status === 'fulfilled') setGoals(goalResult.value)
      if (categoryResult.status === 'fulfilled') setCategories(categoryResult.value)
      if (statisticsResult.status === 'fulfilled') setStatistics(statisticsResult.value)
      setLoading(false)
    })
    return () => { active = false }
  }, [token, refreshKey])

  function refresh(message = '') {
    setError('')
    setNotice(message)
    setLoading(true)
    setRefreshKey((value) => value + 1)
  }

  async function submitTransaction(event) {
    event.preventDefault()
    setError('')
    try {
      await apiRequest('/transactions', token, {
        method: 'POST',
        body: JSON.stringify({
          ...transactionForm,
          amount: Number(transactionForm.amount),
          categoryId: transactionForm.categoryId ? Number(transactionForm.categoryId) : null,
        }),
      })
      setTransactionForm({ amount: '', type: transactionType, transactionDate: dateValue(today), description: '', categoryId: '' })
      refresh('Movimiento guardado')
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  async function deleteTransaction(id) {
    try {
      await apiRequest(`/transactions/${id}`, token, { method: 'DELETE' })
      refresh('Movimiento eliminado')
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  async function submitBudget(event) {
    event.preventDefault()
    try {
      await apiRequest('/budgets', token, {
        method: 'POST',
        body: JSON.stringify({
          year: today.getFullYear(),
          month: today.getMonth() + 1,
          amountLimit: Number(budgetForm.amountLimit),
          alertThreshold: Number(budgetForm.alertThreshold),
          categoryId: null,
        }),
      })
      setBudgetForm({ amountLimit: '', alertThreshold: 80 })
      refresh('Presupuesto creado')
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  async function submitGoal(event) {
    event.preventDefault()
    try {
      await apiRequest('/goals', token, {
        method: 'POST',
        body: JSON.stringify({ ...goalForm, targetAmount: Number(goalForm.targetAmount) }),
      })
      setGoalForm({ name: '', targetAmount: '', deadline: '' })
      refresh('Meta creada')
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  async function submitContribution(event, goalId) {
    event.preventDefault()
    const amount = contributionAmounts[goalId]
    try {
      await apiRequest(`/goals/${goalId}/contributions`, token, {
        method: 'POST',
        body: JSON.stringify({ amount: Number(amount) }),
      })
      setContributionAmounts((current) => ({ ...current, [goalId]: '' }))
      refresh('Aporte registrado')
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  async function deleteGoal(goalId) {
    try {
      await apiRequest(`/goals/${goalId}`, token, { method: 'DELETE' })
      refresh('Meta eliminada')
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  async function submitCategory(event) {
    event.preventDefault()
    try {
      await apiRequest('/categories', token, { method: 'POST', body: JSON.stringify(categoryForm) })
      setCategoryForm({ name: '', type: 'GASTO' })
      refresh('Categoría creada')
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  async function deleteCategory(categoryId) {
    try {
      await apiRequest(`/categories/${categoryId}`, token, { method: 'DELETE' })
      refresh('Categoría eliminada')
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  async function deleteBudget(budgetId) {
    try {
      await apiRequest(`/budgets/${budgetId}`, token, { method: 'DELETE' })
      refresh('Presupuesto eliminado')
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  const firstName = user?.name?.split(' ')[0] || 'FinanZ'
  const monthLabel = new Intl.DateTimeFormat('es-ES', { month: 'long', year: 'numeric' }).format(today)
  const navigation = ['Resumen', 'Movimientos', 'Presupuestos', 'Metas', 'Estadísticas', 'Categorías']
  const expenseCategories = categories.filter((category) => category.type === transactionForm.type)

  return (
    <section className="app-frame" aria-label="Aplicación de finanzas">
      <header className="app-topbar">
        <div className="app-brand"><span>F</span><strong>finanZ</strong><small>MI ESPACIO</small></div>
        <div className="app-account">
          <span className={`api-indicator ${apiStatus}`}><span /> API {apiStatus === 'online' ? 'en línea' : 'sin conexión'}</span>
          <span className="account-name">{user?.name || user?.email}</span>
          <button className="text-button" onClick={onLogout}>Salir</button>
        </div>
      </header>

      <div className="app-layout">
        <nav className="side-nav" aria-label="Secciones">
          <p className="nav-caption">FINANZAS</p>
          {navigation.map((item, index) => (
            <button key={item} className={`nav-item ${activeView === item ? 'selected' : ''}`} onClick={() => setActiveView(item)}>
              <span className="nav-index">0{index + 1}</span>{item}
            </button>
          ))}
          <div className="side-note"><span className="side-note-mark">$</span><p>Una decisión a la vez.</p></div>
        </nav>

        <main className="dashboard-main">
          <div className="dashboard-heading">
            <div>
              <p className="eyebrow">{monthLabel.toUpperCase()}</p>
              <h1>Hola, {firstName}.</h1>
              <p className="dashboard-subtitle">Este es el estado de tus finanzas personales.</p>
            </div>
            {activeView !== 'Resumen' && <span className="view-kicker">{activeView}</span>}
          </div>

          {error && <div className="dashboard-message error-message" role="alert">{error}<button onClick={() => setError('')} aria-label="Cerrar aviso">×</button></div>}
          {notice && <div className="dashboard-message success-message" role="status">{notice}<button onClick={() => setNotice('')} aria-label="Cerrar aviso">×</button></div>}
          {loading && <div className="loading-line" role="status">Actualizando tus datos…</div>}

          {activeView === 'Resumen' && (
            <div className="view-content">
              <div className="summary-grid">
                <SummaryCard label="INGRESOS DEL PERIODO" value={money(statistics?.incomeTotal, user?.currency)} tone="income" />
                <SummaryCard label="GASTOS DEL PERIODO" value={money(statistics?.expenseTotal, user?.currency)} tone="expense" />
                <SummaryCard label="BALANCE NETO" value={money(statistics?.netBalance, user?.currency)} tone="balance" />
              </div>
              <div className="content-grid overview-grid">
                <section className="data-section">
                  <SectionTitle title="Actividad reciente" action={() => setActiveView('Movimientos')} actionLabel="Ver movimientos" />
                  <TransactionList items={transactions.slice(0, 5)} currency={user?.currency} onDelete={deleteTransaction} />
                </section>
                <section className="data-section budget-preview">
                  <SectionTitle title="Presupuestos" action={() => setActiveView('Presupuestos')} actionLabel="Gestionar" />
                  {budgets.length ? budgets.slice(0, 3).map((budget) => <BudgetMeter key={budget.id} budget={budget} currency={user?.currency} />)
                    : <EmptyState text="Aún no tienes presupuestos para este mes." action="Crear presupuesto" onClick={() => setActiveView('Presupuestos')} />}
                  {budgets.some((budget) => budget.alertTriggered) && <p className="alert-note">Tienes presupuestos en el umbral configurado.</p>}
                </section>
              </div>
              <section className="data-section goals-preview">
                <SectionTitle title="Metas de ahorro" action={() => setActiveView('Metas')} actionLabel="Ver metas" />
                {goals.length ? <div className="goal-grid">{goals.slice(0, 3).map((goal) => <GoalCard key={goal.id} goal={goal} currency={user?.currency} onContribute={submitContribution} amount={contributionAmounts[goal.id] || ''} onAmount={(value) => setContributionAmounts((current) => ({ ...current, [goal.id]: value }))} onDelete={deleteGoal} />)}</div>
                  : <EmptyState text="Crea una meta para empezar a seguir tu ahorro." action="Crear meta" onClick={() => setActiveView('Metas')} />}
              </section>
            </div>
          )}

          {activeView === 'Movimientos' && (
            <div className="content-grid management-grid">
              <section className="data-section form-section">
                <SectionTitle title="Nuevo movimiento" />
                <form className="data-form" onSubmit={submitTransaction}>
                  <label>Tipo<select value={transactionForm.type} onChange={(event) => { setTransactionType(event.target.value); setTransactionForm((form) => ({ ...form, type: event.target.value, categoryId: '' })) }}><option value="GASTO">Gasto</option><option value="INGRESO">Ingreso</option></select></label>
                  <label>Monto<input type="number" min="1" step="1" required value={transactionForm.amount} onChange={(event) => setTransactionForm((form) => ({ ...form, amount: event.target.value }))} placeholder="0" /></label>
                  <label>Fecha<input type="date" required value={transactionForm.transactionDate} onChange={(event) => setTransactionForm((form) => ({ ...form, transactionDate: event.target.value }))} /></label>
                  <label>Categoría<select value={transactionForm.categoryId} onChange={(event) => setTransactionForm((form) => ({ ...form, categoryId: event.target.value }))}><option value="">Sin categoría</option>{expenseCategories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select></label>
                  <label className="full-field">Descripción<input maxLength="300" value={transactionForm.description} onChange={(event) => setTransactionForm((form) => ({ ...form, description: event.target.value }))} placeholder="¿En qué consistió?" /></label>
                  <button className="action-button" type="submit">Guardar movimiento <span>↗</span></button>
                </form>
              </section>
              <section className="data-section">
                <SectionTitle title="Tus movimientos" />
                <TransactionList items={transactions} currency={user?.currency} onDelete={deleteTransaction} />
              </section>
            </div>
          )}

          {activeView === 'Presupuestos' && (
            <div className="content-grid management-grid">
              <section className="data-section form-section">
                <SectionTitle title="Presupuesto mensual" />
                <p className="section-copy">Se aplicará al gasto total de {monthLabel}.</p>
                <form className="data-form single-form" onSubmit={submitBudget}>
                  <label>Límite mensual<input type="number" min="1" step="1" required value={budgetForm.amountLimit} onChange={(event) => setBudgetForm((form) => ({ ...form, amountLimit: event.target.value }))} placeholder="0" /></label>
                  <label>Umbral de alerta<select value={budgetForm.alertThreshold} onChange={(event) => setBudgetForm((form) => ({ ...form, alertThreshold: event.target.value }))}><option value="50">50%</option><option value="75">75%</option><option value="80">80%</option><option value="90">90%</option><option value="100">100%</option></select></label>
                  <button className="action-button" type="submit">Crear presupuesto <span>↗</span></button>
                </form>
              </section>
              <section className="data-section"><SectionTitle title={`Consumo · ${monthLabel}`} />{budgets.length ? budgets.map((budget) => <BudgetMeter key={budget.id} budget={budget} currency={user?.currency} onDelete={deleteBudget} />) : <EmptyState text="No hay presupuestos para este mes." />}</section>
            </div>
          )}

          {activeView === 'Metas' && (
            <div className="view-content">
              <section className="data-section form-section goal-form-section">
                <SectionTitle title="Nueva meta de ahorro" />
                <form className="data-form goal-form" onSubmit={submitGoal}>
                  <label>Nombre<input maxLength="120" required value={goalForm.name} onChange={(event) => setGoalForm((form) => ({ ...form, name: event.target.value }))} placeholder="Viaje, portátil, matrícula…" /></label>
                  <label>Objetivo<input type="number" min="1" step="1" required value={goalForm.targetAmount} onChange={(event) => setGoalForm((form) => ({ ...form, targetAmount: event.target.value }))} placeholder="0" /></label>
                  <label>Fecha límite<input type="date" required value={goalForm.deadline} onChange={(event) => setGoalForm((form) => ({ ...form, deadline: event.target.value }))} /></label>
                  <button className="action-button" type="submit">Crear meta <span>↗</span></button>
                </form>
              </section>
              <div className="goal-grid all-goals">{goals.length ? goals.map((goal) => <GoalCard key={goal.id} goal={goal} currency={user?.currency} onContribute={submitContribution} amount={contributionAmounts[goal.id] || ''} onAmount={(value) => setContributionAmounts((current) => ({ ...current, [goal.id]: value }))} onDelete={deleteGoal} />) : <EmptyState text="Todavía no has creado metas." />}</div>
            </div>
          )}

          {activeView === 'Estadísticas' && (
            <div className="content-grid stats-grid">
              <section className="data-section"><SectionTitle title="Balance del periodo" /><div className="stat-balance">{money(statistics?.netBalance, user?.currency)}</div><p className="section-copy">Ingresos menos gastos · {monthLabel}</p><div className="stats-pair"><span>Ingresos <strong>{money(statistics?.incomeTotal, user?.currency)}</strong></span><span>Gastos <strong>{money(statistics?.expenseTotal, user?.currency)}</strong></span></div></section>
              <section className="data-section"><SectionTitle title="Gastos por categoría" />{statistics?.expenseDistribution?.length ? statistics.expenseDistribution.map((item) => { const max = Math.max(...statistics.expenseDistribution.map((entry) => Number(entry.total))); const width = max > 0 ? Math.max(4, Number(item.total) / max * 100) : 0; return <div className="distribution-row" key={`${item.categoryId}-${item.categoryName}`}><div><span>{item.categoryName || 'Sin categoría'}</span><strong>{money(item.total, user?.currency)}</strong></div><div className="distribution-track"><i style={{ width: `${width}%` }} /></div></div> }) : <EmptyState text="Aún no hay gastos registrados en este periodo." />}</section>
            </div>
          )}

          {activeView === 'Categorías' && (
            <div className="content-grid management-grid">
              <section className="data-section form-section"><SectionTitle title="Nueva categoría personal" /><form className="data-form single-form" onSubmit={submitCategory}><label>Nombre<input maxLength="80" required value={categoryForm.name} onChange={(event) => setCategoryForm((form) => ({ ...form, name: event.target.value }))} placeholder="Ej. Salud" /></label><label>Tipo<select value={categoryForm.type} onChange={(event) => setCategoryForm((form) => ({ ...form, type: event.target.value }))}><option value="GASTO">Gasto</option><option value="INGRESO">Ingreso</option></select></label><button className="action-button" type="submit">Crear categoría <span>↗</span></button></form></section>
              <section className="data-section"><SectionTitle title="Categorías disponibles" /><div className="category-list">{categories.map((category) => <div className="category-row" key={category.id}><span className={`category-dot ${category.type.toLowerCase()}`} /><div><strong>{category.name}</strong><small>{category.type === 'GASTO' ? 'Gasto' : 'Ingreso'} · {category.defaultCategory ? 'Base' : 'Personal'}</small></div>{!category.defaultCategory && <button className="icon-button danger-action" aria-label={`Eliminar ${category.name}`} onClick={() => deleteCategory(category.id)}>×</button>}</div>)}</div></section>
            </div>
          )}
        </main>
      </div>
    </section>
  )
}

function SummaryCard({ label, value, tone }) {
  return <section className={`summary-card ${tone}`}><p>{label}</p><strong>{value}</strong><span>{tone === 'balance' ? 'Ingresos − gastos' : 'Este mes'}</span></section>
}

function SectionTitle({ title, action, actionLabel }) {
  return <div className="section-heading"><h2>{title}</h2>{action && <button className="inline-link" onClick={action}>{actionLabel} <span>↗</span></button>}</div>
}

function TransactionList({ items, currency, onDelete }) {
  if (!items.length) return <EmptyState text="Todavía no hay movimientos para mostrar." />
  return <div className="transaction-list">{items.map((item) => <div className="transaction-row" key={item.id}><span className={`transaction-symbol ${item.type.toLowerCase()}`}>{item.type === 'INGRESO' ? '+' : '−'}</span><div className="transaction-detail"><strong>{item.description || item.categoryName || (item.type === 'GASTO' ? 'Gasto' : 'Ingreso')}</strong><small>{item.categoryName || 'Sin categoría'} · {dateLabel(item.transactionDate)}</small></div><strong className={`transaction-amount ${item.type.toLowerCase()}`}>{item.type === 'GASTO' ? '−' : '+'}{money(item.amount, currency)}</strong><button className="icon-button danger-action" aria-label={`Eliminar movimiento ${item.description || item.id}`} onClick={() => onDelete(item.id)}>×</button></div>)}</div>
}

function BudgetMeter({ budget, currency, onDelete }) {
  const percentage = Math.max(0, Number(budget.consumedPercent || 0))
  return <div className="budget-meter"><div className="budget-meter-heading"><div><strong>{budget.categoryName || 'Presupuesto global'}</strong><small>{money(budget.spent, currency)} de {money(budget.amountLimit, currency)}</small></div>{onDelete && <button className="icon-button danger-action" aria-label="Eliminar presupuesto" onClick={() => onDelete(budget.id)}>×</button>}</div><div className="meter-track"><i className={budget.alertTriggered ? 'over-limit' : ''} style={{ width: `${Math.min(percentage, 100)}%` }} /></div><div className="meter-footer"><span>{percentage.toFixed(2)}% consumido</span><span>{money(budget.remaining, currency)} restante</span></div></div>
}

function GoalCard({ goal, currency, onContribute, amount, onAmount, onDelete }) {
  const target = Number(goal.targetAmount || 0)
  const contributed = Number(goal.contributed || 0)
  const progress = Math.min(100, Number(goal.progressPercent || 0))
  return <article className="goal-card"><div className="goal-card-top"><div><p className="eyebrow">{goal.status === 'COMPLETED' ? 'OBJETIVO ALCANZADO' : 'META DE AHORRO'}</p><h3>{goal.name}</h3></div><button className="icon-button danger-action" aria-label={`Eliminar meta ${goal.name}`} onClick={() => onDelete(goal.id)}>×</button></div><div className="goal-progress-line"><strong>{progress.toFixed(2)}%</strong><span>límite {dateLabel(goal.deadline)}</span></div><div className="meter-track"><i style={{ width: `${progress}%` }} /></div><div className="goal-amounts"><strong>{money(contributed, currency)}</strong><span>de {money(target, currency)}</span></div><form className="contribution-form" onSubmit={(event) => onContribute(event, goal.id)}><input aria-label={`Aporte para ${goal.name}`} type="number" min="1" step="1" required value={amount} onChange={(event) => onAmount(event.target.value)} placeholder="Aporte" /><button type="submit">Aportar</button></form></article>
}

function EmptyState({ text, action, onClick }) {
  return <div className="empty-state"><span aria-hidden="true">—</span><p>{text}</p>{action && <button className="inline-link" onClick={onClick}>{action} ↗</button>}</div>
}

export default Dashboard
