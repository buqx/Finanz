import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { apiClient } from './api/client.js'
import { AppRoutes } from './App.jsx'

function renderApp(initialEntries = ['/login']) {
  return render(
    <MemoryRouter initialEntries={initialEntries}>
      <AppRoutes />
    </MemoryRouter>,
  )
}

function okResponse(data, config, status = 200) {
  return Promise.resolve({ data, status, statusText: 'OK', headers: {}, config })
}

function errorResponse(status, data, config) {
  const err = new Error('Request failed')
  err.response = { status, data }
  err.config = config
  return Promise.reject(err)
}

describe('FinanZ application', () => {
  let adapterMock

  beforeEach(() => {
    adapterMock = vi.fn()
    apiClient.defaults.adapter = adapterMock
  })

  it('shows the API as online after a successful health check', async () => {
    adapterMock.mockImplementation((config) => okResponse({ status: 'UP' }, config))

    renderApp()

    expect(await screen.findByRole('status')).toHaveTextContent('API en línea')
    expect(adapterMock).toHaveBeenCalledWith(expect.objectContaining({ url: '/health', method: 'get' }))
    expect(screen.getByRole('button', { name: /iniciar sesión/i })).toBeEnabled()
  })

  it('disables auth submit when the API health check fails', async () => {
    adapterMock.mockImplementation((config) => Promise.reject(Object.assign(new Error('Network Error'), { config })))

    renderApp()

    expect(await screen.findByRole('status')).toHaveTextContent('API sin conexión')
    expect(screen.getByRole('button', { name: /iniciar sesión/i })).toBeDisabled()
  })

  it('logs in via Axios, stores the JWT, and renders dashboard COP metrics', async () => {
    adapterMock.mockImplementation((config) => {
      if (config.url === '/health') return okResponse({ status: 'UP' }, config)
      if (config.url === '/auth/login') {
        return okResponse({
          token: 'test-jwt-token',
          user: { id: 8, name: 'Alex Demo', email: 'demo@finanz.local', currency: 'COP', compactView: false, role: 'USER' },
        }, config)
      }
      if (config.url === '/transactions') return okResponse([], config)
      if (config.url === '/budgets') return okResponse([], config)
      if (config.url === '/alerts') return okResponse([], config)
      if (config.url === '/goals') return okResponse([], config)
      if (config.url === '/statistics') {
        return okResponse({ incomeTotal: 50000, expenseTotal: 0, netBalance: 50000, expenseDistribution: [] }, config)
      }
      return okResponse([], config)
    })

    const user = userEvent.setup()
    renderApp()

    await screen.findByText('API en línea')
    await user.click(screen.getByRole('button', { name: /iniciar sesión/i }))

    expect(await screen.findByRole('heading', { name: 'Hola, Alex.' })).toBeInTheDocument()
    expect(localStorage.getItem('finanz-token')).toBe('test-jwt-token')
    expect((await screen.findAllByText(/\$\s*50\.000$/)).length).toBeGreaterThanOrEqual(1)
    expect(screen.getByRole('navigation', { name: 'Secciones' })).toBeInTheDocument()
  })

  it('shows normalized API error message when credentials are rejected', async () => {
    adapterMock.mockImplementation((config) => {
      if (config.url === '/health') return okResponse({ status: 'UP' }, config)
      if (config.url === '/auth/login') {
        return errorResponse(401, { message: 'Correo o contraseña inválidos' }, config)
      }
      return okResponse({}, config)
    })

    const user = userEvent.setup()
    renderApp()

    await screen.findByText('API en línea')
    await user.click(screen.getByRole('button', { name: /iniciar sesión/i }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Correo o contraseña inválidos')
    expect(localStorage.getItem('finanz-token')).toBeNull()
  })

  it('supports user registration from the register route', async () => {
    adapterMock.mockImplementation((config) => {
      if (config.url === '/health') return okResponse({ status: 'UP' }, config)
      if (config.url === '/auth/register') {
        return okResponse({
          token: 'new-user-token',
          user: { id: 15, name: 'Camila Rojas', email: 'camila@finanz.local', currency: 'COP', compactView: false, role: 'USER' },
        }, config, 201)
      }
      if (config.url === '/statistics') {
        return okResponse({ incomeTotal: 0, expenseTotal: 0, netBalance: 0, expenseDistribution: [] }, config)
      }
      return okResponse([], config)
    })

    const user = userEvent.setup()
    renderApp(['/register'])

    await screen.findByText('API en línea')
    await user.type(screen.getByLabelText('Nombre completo'), 'Camila Rojas')
    await user.type(screen.getByLabelText('Correo electrónico'), 'camila@finanz.local')
    await user.type(screen.getByLabelText('Contraseña'), 'ClaveSegura2026!')
    await user.click(screen.getByRole('button', { name: /crear cuenta/i }))

    expect(await screen.findByRole('heading', { name: 'Hola, Camila.' })).toBeInTheDocument()
    expect(localStorage.getItem('finanz-token')).toBe('new-user-token')
  })

  it('restores a stored session, navigates between routes, and clears session on logout', async () => {
    localStorage.setItem('finanz-token', 'previous-token')
    adapterMock.mockImplementation((config) => {
      if (config.url === '/health') return okResponse({ status: 'UP' }, config)
      if (config.url === '/profile' && config.method === 'get') {
        return okResponse({ id: 8, name: 'Alex Demo', email: 'demo@finanz.local', currency: 'COP', compactView: false, role: 'USER' }, config)
      }
      if (config.url === '/profile' && config.method === 'put') {
        return okResponse({ id: 8, name: 'Alex Actualizado', email: 'demo@finanz.local', currency: 'COP', compactView: true, role: 'USER' }, config)
      }
      if (config.url === '/statistics') {
        return okResponse({ incomeTotal: 0, expenseTotal: 0, netBalance: 0, expenseDistribution: [] }, config)
      }
      return okResponse([], config)
    })

    const user = userEvent.setup()
    renderApp(['/'])

    expect(await screen.findByRole('heading', { name: 'Hola, Alex.' })).toBeInTheDocument()

    await user.click(screen.getByRole('link', { name: /Perfil/ }))
    expect(await screen.findByRole('heading', { name: 'Perfil y preferencias' })).toBeInTheDocument()

    const nameInput = screen.getByLabelText('Nombre')
    await user.clear(nameInput)
    await user.type(nameInput, 'Alex Actualizado')
    await user.click(screen.getByRole('button', { name: /guardar preferencias/i }))

    expect(await screen.findByRole('heading', { name: 'Hola, Alex.' })).toBeInTheDocument()
    expect(await screen.findByText('Perfil y preferencias actualizados')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Salir' }))

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Entra a tu espacio.' })).toBeInTheDocument()
    })
    expect(localStorage.getItem('finanz-token')).toBeNull()
  })
})
