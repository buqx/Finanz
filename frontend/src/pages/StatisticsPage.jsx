import { useEffect, useState } from 'react'
import { statisticsApi } from '../api/client.js'
import { EmptyState, SectionTitle, StatusBanner } from '../components/UiParts.jsx'
import { currentMonthPeriod, dateLabel, dateValue, money, monthBounds } from '../utils/format.js'

function defaultRange() {
  const { year, month } = currentMonthPeriod()
  const bounds = monthBounds(year, month)
  return { from: bounds.from, to: bounds.to }
}

function StatisticsPage({ user }) {
  const [range, setRange] = useState(defaultRange)
  const [activeRange, setActiveRange] = useState(defaultRange)
  const [statistics, setStatistics] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    statisticsApi.get(activeRange.from, activeRange.to)
      .then((data) => { if (active) setStatistics(data) })
      .catch((err) => { if (active) setError(err.message) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [activeRange.from, activeRange.to])

  function applyRange(nextRange) {
    setError('')
    setLoading(true)
    setActiveRange(nextRange)
  }

  function handlePreset(kind) {
    const now = new Date()
    let nextRange
    if (kind === 'current') {
      const bounds = monthBounds(now.getFullYear(), now.getMonth() + 1)
      nextRange = { from: bounds.from, to: bounds.to }
    } else if (kind === 'previous') {
      const prev = new Date(now.getFullYear(), now.getMonth() - 1, 1)
      const bounds = monthBounds(prev.getFullYear(), prev.getMonth() + 1)
      nextRange = { from: bounds.from, to: bounds.to }
    } else {
      const start = new Date(now)
      start.setDate(start.getDate() - 89)
      nextRange = { from: dateValue(start), to: dateValue(now) }
    }
    setRange(nextRange)
    applyRange(nextRange)
  }

  function handleSubmit(event) {
    event.preventDefault()
    applyRange({ ...range })
  }

  const income = Number(statistics?.incomeTotal || 0)
  const expense = Number(statistics?.expenseTotal || 0)
  const savingsRate = income > 0 ? Math.max(-100, ((income - expense) / income) * 100) : 0
  const maxCategory = statistics?.expenseDistribution?.length
    ? Math.max(...statistics.expenseDistribution.map((item) => Number(item.total)))
    : 0

  return (
    <div className="view-content">
      <StatusBanner error={error} notice="" onClearError={() => setError('')} onClearNotice={() => {}} />

      <section className="data-section form-section">
        <div className="stats-toolbar">
          <form className="range-form" onSubmit={handleSubmit}>
            <label>
              Desde
              <input
                type="date"
                required
                value={range.from}
                onChange={(event) => setRange((prev) => ({ ...prev, from: event.target.value }))}
              />
            </label>
            <label>
              Hasta
              <input
                type="date"
                required
                value={range.to}
                onChange={(event) => setRange((prev) => ({ ...prev, to: event.target.value }))}
              />
            </label>
            <button type="submit" className="small-button">Aplicar periodo</button>
          </form>
          <div className="preset-buttons">
            <button type="button" className="secondary-button small-button" onClick={() => handlePreset('current')}>Mes actual</button>
            <button type="button" className="secondary-button small-button" onClick={() => handlePreset('previous')}>Mes anterior</button>
            <button type="button" className="secondary-button small-button" onClick={() => handlePreset('90d')}>Últimos 90 días</button>
          </div>
        </div>
      </section>

      {loading ? (
        <div className="loading-line" role="status">Calculando estadísticas…</div>
      ) : (
        <div className="content-grid stats-grid">
          <section className="data-section">
            <SectionTitle title="Balance del periodo" />
            <div className="stat-balance">{money(statistics?.netBalance, user?.currency)}</div>
            <p className="section-copy">
              {dateLabel(range.from)} — {dateLabel(range.to)}
            </p>
            <div className="stats-pair">
              <span>Ingresos <strong>{money(statistics?.incomeTotal, user?.currency)}</strong></span>
              <span>Gastos <strong>{money(statistics?.expenseTotal, user?.currency)}</strong></span>
            </div>
            <div className="stats-rate">
              <span>Tasa de ahorro neta</span>
              <strong>{savingsRate.toFixed(1)}%</strong>
            </div>
          </section>

          <section className="data-section">
            <SectionTitle title="Gastos por categoría" />
            {statistics?.expenseDistribution?.length ? (
              statistics.expenseDistribution.map((item) => {
                const width = maxCategory > 0 ? Math.max(4, (Number(item.total) / maxCategory) * 100) : 0
                const share = expense > 0 ? ((Number(item.total) / expense) * 100).toFixed(1) : '0.0'
                return (
                  <div className="distribution-row" key={`${item.categoryId ?? 'none'}-${item.categoryName ?? 'none'}`}>
                    <div>
                      <span>{item.categoryName || 'Sin categoría'} ({share}%)</span>
                      <strong>{money(item.total, user?.currency)}</strong>
                    </div>
                    <div className="distribution-track"><i style={{ width: `${width}%` }} /></div>
                  </div>
                )
              })
            ) : (
              <EmptyState text="Aún no hay gastos registrados en este periodo." />
            )}
          </section>
        </div>
      )}
    </div>
  )
}

export default StatisticsPage
