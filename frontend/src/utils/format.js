export function dateValue(date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function todayValue() {
  return dateValue(new Date())
}

export function currentMonthPeriod() {
  const now = new Date()
  return { year: now.getFullYear(), month: now.getMonth() + 1 }
}

export function monthBounds(year, month) {
  const start = new Date(year, month - 1, 1)
  const end = new Date(year, month, 0)
  return {
    from: dateValue(start),
    to: dateValue(end),
    label: new Intl.DateTimeFormat('es-ES', { month: 'long', year: 'numeric' }).format(start),
  }
}

export function money(value, currency = 'COP') {
  const code = currency || 'COP'
  const isCop = code === 'COP'
  return new Intl.NumberFormat(isCop ? 'es-CO' : 'es-ES', {
    style: 'currency',
    currency: code,
    minimumFractionDigits: isCop ? 0 : 2,
    maximumFractionDigits: isCop ? 0 : 2,
  }).format(Number(value || 0))
}

export function dateLabel(value) {
  if (!value) return '—'
  return new Intl.DateTimeFormat('es-ES', { day: '2-digit', month: 'short', year: 'numeric' })
    .format(new Date(`${value}T12:00:00`))
}

export function dateTimeLabel(value) {
  if (!value) return '—'
  return new Intl.DateTimeFormat('es-ES', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(value))
}

export function currencySymbol(currency = 'COP') {
  if (currency === 'EUR') return '€'
  if (currency === 'USD') return 'US$'
  return '$'
}

export const MONTH_OPTIONS = [
  { value: 1, label: 'Enero' },
  { value: 2, label: 'Febrero' },
  { value: 3, label: 'Marzo' },
  { value: 4, label: 'Abril' },
  { value: 5, label: 'Mayo' },
  { value: 6, label: 'Junio' },
  { value: 7, label: 'Julio' },
  { value: 8, label: 'Agosto' },
  { value: 9, label: 'Septiembre' },
  { value: 10, label: 'Octubre' },
  { value: 11, label: 'Noviembre' },
  { value: 12, label: 'Diciembre' },
]
