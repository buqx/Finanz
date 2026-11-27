import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import App from './App.jsx'

function jsonResponse(body, ok = true) {
  return {
    ok,
    json: async () => body,
  }
}

function mockDashboardResponses() {
  fetch
    .mockResolvedValueOnce(jsonResponse([]))
    .mockResolvedValueOnce(jsonResponse([]))
    .mockResolvedValueOnce(jsonResponse([]))
    .mockResolvedValueOnce(jsonResponse([]))
    .mockResolvedValueOnce(jsonResponse({ incomeTotal: 0, expenseTotal: 0, netBalance: 0, expenseDistribution: [] }))
}

describe('FinanZ sign-in screen', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn())
  })

  it('shows the API as online after a successful health check', async () => {
    fetch.mockResolvedValueOnce(jsonResponse({ status: 'UP' }))

    render(<App />)

    expect(await screen.findByRole('status')).toHaveTextContent('API en línea')
    expect(fetch).toHaveBeenCalledWith('/api/health')
    expect(screen.getByRole('button', { name: /iniciar sesión/i })).toBeEnabled()
  })

  it('sends credentials, stores the token, and shows the signed-in state', async () => {
    fetch
      .mockResolvedValueOnce(jsonResponse({ status: 'UP' }))
      .mockResolvedValueOnce(jsonResponse({
        token: 'test-jwt-token',
        user: { id: 8, name: 'Alex Demo', email: 'demo@finanz.local' },
      }))
      .mockResolvedValueOnce(jsonResponse({ id: 8, name: 'Alex Demo', email: 'demo@finanz.local', currency: 'COP' }))
    mockDashboardResponses()

    const user = userEvent.setup()
    render(<App />)

    await screen.findByText('API en línea')
    await user.click(screen.getByRole('button', { name: /iniciar sesión/i }))

    expect(await screen.findByRole('heading', { name: 'Hola, Alex.' })).toBeInTheDocument()
    expect(fetch).toHaveBeenNthCalledWith(2, '/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'demo@finanz.local', password: 'FinanzDemo2026!' }),
    })
    expect(localStorage.getItem('finanz-token')).toBe('test-jwt-token')
  })

  it('shows the API error message when credentials are rejected', async () => {
    fetch
      .mockResolvedValueOnce(jsonResponse({ status: 'UP' }))
      .mockResolvedValueOnce(jsonResponse({ message: 'Correo o contraseña inválidos' }, false))

    const user = userEvent.setup()
    render(<App />)

    await screen.findByText('API en línea')
    await user.click(screen.getByRole('button', { name: /iniciar sesión/i }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Correo o contraseña inválidos')
    expect(localStorage.getItem('finanz-token')).toBeNull()
  })

  it('disables login when the API health check fails', async () => {
    fetch.mockRejectedValueOnce(new Error('network unavailable'))

    render(<App />)

    expect(await screen.findByRole('status')).toHaveTextContent('API sin conexión')
    expect(screen.getByRole('button', { name: /iniciar sesión/i })).toBeDisabled()
  })

  it('restores a stored session and clears it on logout', async () => {
    localStorage.setItem('finanz-token', 'previous-token')
    fetch
      .mockResolvedValueOnce(jsonResponse({ status: 'UP' }))
      .mockResolvedValueOnce(jsonResponse({ id: 8, name: 'Alex Demo', email: 'demo@finanz.local', currency: 'COP' }))
    mockDashboardResponses()

    const user = userEvent.setup()
    render(<App />)

    expect(await screen.findByRole('heading', { name: 'Hola, Alex.' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Salir' }))

    expect(screen.getByRole('heading', { name: 'Entra a tu espacio.' })).toBeInTheDocument()
    expect(localStorage.getItem('finanz-token')).toBeNull()
  })

  it('opens the finance dashboard with navigation after login', async () => {
    fetch
      .mockResolvedValueOnce(jsonResponse({ status: 'UP' }))
      .mockResolvedValueOnce(jsonResponse({
        token: 'dashboard-token',
        user: { id: 12, name: 'Sam Usuario', email: 'sam@example.test' },
      }))
      .mockResolvedValueOnce(jsonResponse({ id: 12, name: 'Sam Usuario', email: 'sam@example.test', currency: 'COP' }))
    fetch
      .mockResolvedValueOnce(jsonResponse([]))
      .mockResolvedValueOnce(jsonResponse([]))
      .mockResolvedValueOnce(jsonResponse([]))
      .mockResolvedValueOnce(jsonResponse([]))
      .mockResolvedValueOnce(jsonResponse({ incomeTotal: 50000, expenseTotal: 0, netBalance: 50000, expenseDistribution: [] }))

    const user = userEvent.setup()
    render(<App />)
    await screen.findByText('API en línea')
    await user.click(screen.getByRole('button', { name: /iniciar sesión/i }))

    expect(await screen.findByRole('heading', { name: 'Hola, Sam.' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Pequeños pasos. Más libertad.' })).not.toBeInTheDocument()
    expect(screen.getByRole('navigation', { name: 'Secciones' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Movimientos/ })).toBeInTheDocument()
    expect(screen.getByText(/ingresos del periodo/i)).toBeInTheDocument()
    expect((await screen.findAllByText(/\$\s*50\.000$/)).length).toBeGreaterThanOrEqual(1)
  })
})
