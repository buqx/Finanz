import { Link } from 'react-router-dom'
import { dateLabel, money } from '../utils/format.js'

export function StatusBanner({ error, notice, onClearError, onClearNotice }) {
  return (
    <>
      {error && (
        <div className="dashboard-message error-message" role="alert">
          <span>{error}</span>
          <button type="button" onClick={onClearError} aria-label="Cerrar aviso">×</button>
        </div>
      )}
      {notice && (
        <div className="dashboard-message success-message" role="status">
          <span>{notice}</span>
          <button type="button" onClick={onClearNotice} aria-label="Cerrar aviso">×</button>
        </div>
      )}
    </>
  )
}

export function SummaryCard({ label, value, tone, note }) {
  return (
    <section className={`summary-card ${tone}`}>
      <p>{label}</p>
      <strong>{value}</strong>
      <span>{note || (tone === 'balance' ? 'Ingresos − gastos' : 'En el periodo')}</span>
    </section>
  )
}

export function SectionTitle({ title, to, actionLabel, extra }) {
  return (
    <div className="section-heading">
      <h2>{title}</h2>
      <div className="section-heading-actions">
        {extra}
        {to && <Link className="inline-link" to={to}>{actionLabel} <span>↗</span></Link>}
      </div>
    </div>
  )
}

export function EmptyState({ text, to, action }) {
  return (
    <div className="empty-state">
      <span aria-hidden="true">—</span>
      <p>{text}</p>
      {to && <Link className="inline-link" to={to}>{action} ↗</Link>}
    </div>
  )
}

export function TransactionList({ items, currency, onEdit, onDelete }) {
  if (!items.length) return <EmptyState text="Todavía no hay movimientos para mostrar." />
  return (
    <div className="transaction-list">
      {items.map((item) => (
        <div className="transaction-row" key={item.id}>
          <span className={`transaction-symbol ${item.type.toLowerCase()}`}>
            {item.type === 'INGRESO' ? '+' : '−'}
          </span>
          <div className="transaction-detail">
            <strong>{item.description || item.categoryName || (item.type === 'GASTO' ? 'Gasto' : 'Ingreso')}</strong>
            <small>{item.categoryName || 'Sin categoría'} · {dateLabel(item.transactionDate)}</small>
          </div>
          <strong className={`transaction-amount ${item.type.toLowerCase()}`}>
            {item.type === 'GASTO' ? '−' : '+'}{money(item.amount, currency)}
          </strong>
          {(onEdit || onDelete) && (
            <div className="row-actions">
              {onEdit && (
                <button
                  type="button"
                  className="icon-button edit-action"
                  aria-label={`Editar movimiento ${item.description || item.id}`}
                  title="Editar"
                  onClick={() => onEdit(item)}
                >
                  ✎
                </button>
              )}
              {onDelete && (
                <button
                  type="button"
                  className="icon-button danger-action"
                  aria-label={`Eliminar movimiento ${item.description || item.id}`}
                  title="Eliminar"
                  onClick={() => onDelete(item.id)}
                >
                  ×
                </button>
              )}
            </div>
          )}
        </div>
      ))}
    </div>
  )
}

export function BudgetMeter({ budget, currency, onEdit, onDelete }) {
  const percentage = Math.max(0, Number(budget.consumedPercent || 0))
  return (
    <div className="budget-meter">
      <div className="budget-meter-heading">
        <div>
          <strong>
            {budget.categoryName || 'Presupuesto global'}
            {budget.alertTriggered && <span className="pill-alert">Alerta {budget.alertThreshold}%</span>}
          </strong>
          <small>{money(budget.spent, currency)} de {money(budget.amountLimit, currency)}</small>
        </div>
        {(onEdit || onDelete) && (
          <div className="row-actions">
            {onEdit && (
              <button
                type="button"
                className="icon-button edit-action"
                aria-label={`Editar presupuesto ${budget.categoryName || 'global'}`}
                title="Editar"
                onClick={() => onEdit(budget)}
              >
                ✎
              </button>
            )}
            {onDelete && (
              <button
                type="button"
                className="icon-button danger-action"
                aria-label={`Eliminar presupuesto ${budget.categoryName || 'global'}`}
                title="Eliminar"
                onClick={() => onDelete(budget.id)}
              >
                ×
              </button>
            )}
          </div>
        )}
      </div>
      <div className="meter-track">
        <i className={budget.alertTriggered ? 'over-limit' : ''} style={{ width: `${Math.min(percentage, 100)}%` }} />
      </div>
      <div className="meter-footer">
        <span>{percentage.toFixed(2)}% consumido</span>
        <span>{money(budget.remaining, currency)} restante</span>
      </div>
    </div>
  )
}
