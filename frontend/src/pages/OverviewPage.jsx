import { useEffect, useState } from 'react'
import { budgetsApi, goalsApi, statisticsApi, transactionsApi } from '../api/client.js'
import GoalCard from '../components/GoalCard.jsx'
import { BudgetMeter, EmptyState, SectionTitle, StatusBanner, SummaryCard, TransactionList } from '../components/UiParts.jsx'
import { currentMonthPeriod, money, monthBounds } from '../utils/format.js'

function OverviewPage({ user }) {
  const [transactions, setTransactions] = useState([])
  const [budgets, setBudgets] = useState([])
  const [alerts, setAlerts] = useState([])
  const [goals, setGoals] = useState([])
  const [statistics, setStatistics] = useState(null)
  const [loading, setLoading] = useState(true)
  const [refreshKey, setRefreshKey] = useState(0)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  useEffect(() => {
    let active = true
    const { year, month } = currentMonthPeriod()
    const { from, to } = monthBounds(year, month)
    Promise.allSettled([
      transactionsApi.list(),
      budgetsApi.list(year, month),
      budgetsApi.alerts(year, month),
      goalsApi.list(),
      statisticsApi.get(from, to),
    ]).then((results) => {
      if (!active) return
      const [txRes, budgetRes, alertRes, goalRes, statRes] = results
      const failed = results.find((item) => item.status === 'rejected')
      if (failed) setError(failed.reason?.message || 'No se pudieron cargar todos los datos')
      if (txRes.status === 'fulfilled') setTransactions(txRes.value)
      if (budgetRes.status === 'fulfilled') setBudgets(budgetRes.value)
      if (alertRes.status === 'fulfilled') setAlerts(alertRes.value)
      if (goalRes.status === 'fulfilled') setGoals(goalRes.value)
      if (statRes.status === 'fulfilled') setStatistics(statRes.value)
      setLoading(false)
    })
    return () => { active = false }
  }, [refreshKey])

  function reload(message = '') {
    setError('')
    setNotice(message)
    setLoading(true)
    setRefreshKey((value) => value + 1)
  }

  async function handleDeleteTransaction(id) {
    setError('')
    try {
      await transactionsApi.remove(id)
      reload('Movimiento eliminado')
    } catch (err) {
      setError(err.message)
    }
  }

  async function handleContribute(goalId, payload) {
    setError('')
    try {
      await goalsApi.contribute(goalId, payload)
      reload('Aporte registrado')
      return true
    } catch (err) {
      setError(err.message)
      return false
    }
  }

  async function handleDeleteGoal(goalId) {
    setError('')
    try {
      await goalsApi.remove(goalId)
      reload('Meta eliminada')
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
      {loading && <div className="loading-line" role="status">Actualizando tus datos…</div>}

      <div className="summary-grid">
        <SummaryCard label="INGRESOS DEL PERIODO" value={money(statistics?.incomeTotal, user?.currency)} tone="income" note="Este mes" />
        <SummaryCard label="GASTOS DEL PERIODO" value={money(statistics?.expenseTotal, user?.currency)} tone="expense" note="Este mes" />
        <SummaryCard label="BALANCE NETO" value={money(statistics?.netBalance, user?.currency)} tone="balance" note="Ingresos − gastos" />
      </div>

      <div className="content-grid overview-grid">
        <section className="data-section">
          <SectionTitle title="Actividad reciente" to="/movimientos" actionLabel="Ver movimientos" />
          <TransactionList items={transactions.slice(0, 5)} currency={user?.currency} onDelete={handleDeleteTransaction} />
        </section>

        <section className="data-section budget-preview">
          <SectionTitle title="Presupuestos" to="/presupuestos" actionLabel="Gestionar" />
          {budgets.length ? (
            budgets.slice(0, 3).map((budget) => (
              <BudgetMeter key={budget.id} budget={budget} currency={user?.currency} />
            ))
          ) : (
            <EmptyState text="Aún no tienes presupuestos para este mes." to="/presupuestos" action="Crear presupuesto" />
          )}
          {alerts.length > 0 && (
            <p className="alert-note" role="status">
              Tienes {alerts.length} {alerts.length === 1 ? 'presupuesto que alcanzó' : 'presupuestos que alcanzaron'} el umbral configurado.
            </p>
          )}
        </section>
      </div>

      <section className="data-section goals-preview">
        <SectionTitle title="Metas de ahorro" to="/metas" actionLabel="Ver metas" />
        {goals.length ? (
          <div className="goal-grid">
            {goals.slice(0, 3).map((goal) => (
              <GoalCard
                key={goal.id}
                goal={goal}
                currency={user?.currency}
                onContribute={handleContribute}
                onDelete={handleDeleteGoal}
                onError={setError}
              />
            ))}
          </div>
        ) : (
          <EmptyState text="Crea una meta para empezar a seguir tu ahorro." to="/metas" action="Crear meta" />
        )}
      </section>
    </div>
  )
}

export default OverviewPage
