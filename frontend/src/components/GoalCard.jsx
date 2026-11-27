import { useState } from 'react'
import { goalsApi } from '../api/client.js'
import { dateLabel, dateTimeLabel, money } from '../utils/format.js'

function GoalCard({ goal, currency, onContribute, onEdit, onDelete, onError }) {
  const [amount, setAmount] = useState('')
  const [note, setNote] = useState('')
  const [showHistory, setShowHistory] = useState(false)
  const [history, setHistory] = useState([])
  const [loadingHistory, setLoadingHistory] = useState(false)

  const target = Number(goal.targetAmount || 0)
  const contributed = Number(goal.contributed || 0)
  const progress = Math.min(100, Number(goal.progressPercent || 0))
  const step = (currency || 'COP') === 'COP' ? '1' : '0.01'
  const statusLabel = goal.status === 'COMPLETED'
    ? 'OBJETIVO ALCANZADO'
    : goal.status === 'CANCELLED'
      ? 'META CANCELADA'
      : 'META DE AHORRO'

  async function handleSubmit(event) {
    event.preventDefault()
    const ok = await onContribute(goal.id, {
      amount: Number(amount),
      note: note.trim() || null,
    })
    if (ok) {
      setAmount('')
      setNote('')
      if (showHistory) {
        loadHistory()
      }
    }
  }

  async function loadHistory() {
    setLoadingHistory(true)
    try {
      const items = await goalsApi.contributions(goal.id)
      setHistory(items)
    } catch (err) {
      if (onError) onError(err.message)
    } finally {
      setLoadingHistory(false)
    }
  }

  async function toggleHistory() {
    const next = !showHistory
    setShowHistory(next)
    if (next) {
      await loadHistory()
    }
  }

  return (
    <article className="goal-card">
      <div className="goal-card-top">
        <div>
          <p className="eyebrow">{statusLabel}</p>
          <h3>{goal.name}</h3>
        </div>
        <div className="row-actions">
          {onEdit && (
            <button
              type="button"
              className="icon-button edit-action"
              aria-label={`Editar meta ${goal.name}`}
              title="Editar"
              onClick={() => onEdit(goal)}
            >
              ✎
            </button>
          )}
          <button
            type="button"
            className="icon-button danger-action"
            aria-label={`Eliminar meta ${goal.name}`}
            title="Eliminar"
            onClick={() => onDelete(goal.id)}
          >
            ×
          </button>
        </div>
      </div>

      <div className="goal-progress-line">
        <strong>{progress.toFixed(2)}%</strong>
        <span>límite {dateLabel(goal.deadline)}</span>
      </div>
      <div className="meter-track"><i style={{ width: `${progress}%` }} /></div>
      <div className="goal-amounts">
        <strong>{money(contributed, currency)}</strong>
        <span>de {money(target, currency)}</span>
      </div>

      {goal.status !== 'CANCELLED' && (
        <form className="contribution-form" onSubmit={handleSubmit}>
          <input
            aria-label={`Aporte para ${goal.name}`}
            type="number"
            min={step}
            step={step}
            required
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
            placeholder="Aporte"
          />
          <input
            aria-label={`Nota de aporte para ${goal.name}`}
            type="text"
            maxLength={200}
            value={note}
            onChange={(event) => setNote(event.target.value)}
            placeholder="Nota (opcional)"
          />
          <button type="submit">Aportar</button>
        </form>
      )}

      <div className="goal-card-footer">
        <button type="button" className="inline-link" onClick={toggleHistory}>
          {showHistory ? 'Ocultar aportes' : 'Ver aportes'}
        </button>
      </div>

      {showHistory && (
        <div className="contribution-history">
          {loadingHistory ? (
            <small>Cargando aportes…</small>
          ) : history.length ? (
            history.map((item) => (
              <div className="contribution-item" key={item.id}>
                <div>
                  <strong>+{money(item.amount, currency)}</strong>
                  {item.note && <small>{item.note}</small>}
                </div>
                <small>{dateTimeLabel(item.contributedAt)}</small>
              </div>
            ))
          ) : (
            <small>Sin aportes registrados.</small>
          )}
        </div>
      )}
    </article>
  )
}

export default GoalCard
