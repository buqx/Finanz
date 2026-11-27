import { useEffect, useState } from 'react'
import { goalsApi } from '../api/client.js'
import GoalCard from '../components/GoalCard.jsx'
import { EmptyState, SectionTitle, StatusBanner } from '../components/UiParts.jsx'

const emptyGoalForm = { name: '', targetAmount: '', deadline: '' }

function GoalsPage({ user }) {
  const [goals, setGoals] = useState([])
  const [refreshKey, setRefreshKey] = useState(0)
  const [form, setForm] = useState(emptyGoalForm)
  const [editingId, setEditingId] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const step = (user?.currency || 'COP') === 'COP' ? '1' : '0.01'
  const placeholder = step === '1' ? '0' : '0.00'

  useEffect(() => {
    let active = true
    goalsApi.list()
      .then((data) => { if (active) setGoals(data) })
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
    const payload = {
      name: form.name.trim(),
      targetAmount: Number(form.targetAmount),
      deadline: form.deadline,
    }
    try {
      if (editingId) {
        await goalsApi.update(editingId, payload)
        setEditingId(null)
        setForm(emptyGoalForm)
        reload('Meta actualizada')
      } else {
        await goalsApi.create(payload)
        setForm(emptyGoalForm)
        reload('Meta creada')
      }
    } catch (err) {
      setError(err.message)
    }
  }

  function startEdit(goal) {
    setEditingId(goal.id)
    setError('')
    setForm({
      name: goal.name,
      targetAmount: String(step === '1' ? Math.round(Number(goal.targetAmount)) : Number(goal.targetAmount)),
      deadline: goal.deadline,
    })
  }

  function cancelEdit() {
    setEditingId(null)
    setForm(emptyGoalForm)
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

  async function handleDelete(goalId) {
    setError('')
    try {
      await goalsApi.remove(goalId)
      if (editingId === goalId) cancelEdit()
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

      <section className="data-section form-section goal-form-section">
        <SectionTitle title={editingId ? 'Editar meta de ahorro' : 'Nueva meta de ahorro'} />
        <form className="data-form goal-form" onSubmit={handleSubmit}>
          <label>
            Nombre
            <input
              maxLength={120}
              required
              value={form.name}
              onChange={(event) => setForm((prev) => ({ ...prev, name: event.target.value }))}
              placeholder="Viaje, portátil, matrícula…"
            />
          </label>
          <label>
            Objetivo
            <input
              type="number"
              min={step}
              step={step}
              required
              value={form.targetAmount}
              onChange={(event) => setForm((prev) => ({ ...prev, targetAmount: event.target.value }))}
              placeholder={placeholder}
            />
          </label>
          <label>
            Fecha límite
            <input
              type="date"
              required
              value={form.deadline}
              onChange={(event) => setForm((prev) => ({ ...prev, deadline: event.target.value }))}
            />
          </label>
          <div className="form-actions">
            <button className="action-button" type="submit">
              {editingId ? 'Actualizar meta' : 'Crear meta'} <span>↗</span>
            </button>
            {editingId && (
              <button type="button" className="secondary-button" onClick={cancelEdit}>Cancelar</button>
            )}
          </div>
        </form>
      </section>

      {loading ? (
        <div className="loading-line" role="status">Cargando metas…</div>
      ) : goals.length ? (
        <div className="goal-grid all-goals">
          {goals.map((goal) => (
            <GoalCard
              key={goal.id}
              goal={goal}
              currency={user?.currency}
              onContribute={handleContribute}
              onEdit={startEdit}
              onDelete={handleDelete}
              onError={setError}
            />
          ))}
        </div>
      ) : (
        <EmptyState text="Todavía no has creado metas." />
      )}
    </div>
  )
}

export default GoalsPage
