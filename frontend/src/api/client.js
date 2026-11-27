import axios from 'axios'

export const TOKEN_KEY = 'finanz-token'

export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  timeout: 15000,
})

export function getStoredToken() {
  return localStorage.getItem(TOKEN_KEY)
}

export function setStoredToken(token) {
  localStorage.setItem(TOKEN_KEY, token)
}

export function clearStoredToken() {
  localStorage.removeItem(TOKEN_KEY)
}

apiClient.interceptors.request.use((config) => {
  const token = getStoredToken()
  if (token && !config.headers?.Authorization) {
    config.headers = config.headers || {}
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

export function extractErrorMessage(error, fallback = 'No se pudo completar la solicitud') {
  const data = error?.response?.data
  if (data && typeof data === 'object') {
    if (data.validationErrors && typeof data.validationErrors === 'object') {
      const firstValidation = Object.values(data.validationErrors)[0]
      if (firstValidation) return firstValidation
    }
    if (data.message) return data.message
  }
  if (error?.code === 'ECONNABORTED' || !error?.response) {
    return 'No se pudo conectar con FinanZ API'
  }
  return fallback
}

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const normalized = new Error(extractErrorMessage(error))
    normalized.status = error?.response?.status
    return Promise.reject(normalized)
  },
)

const cleanParams = (params = {}) => Object.fromEntries(
  Object.entries(params).filter(([, value]) => value !== '' && value !== null && value !== undefined),
)

export const healthApi = {
  check: async () => (await apiClient.get('/health')).data,
}

export const authApi = {
  login: async (payload) => (await apiClient.post('/auth/login', payload)).data,
  register: async (payload) => (await apiClient.post('/auth/register', payload)).data,
  logout: async () => {
    try {
      await apiClient.post('/auth/logout')
    } catch {
      // Logout es stateless; el cliente descarta el token aunque no haya red.
    }
  },
}

export const profileApi = {
  get: async () => (await apiClient.get('/profile')).data,
  update: async (payload) => (await apiClient.put('/profile', payload)).data,
}

export const transactionsApi = {
  list: async (filters) => (await apiClient.get('/transactions', { params: cleanParams(filters) })).data,
  create: async (payload) => (await apiClient.post('/transactions', payload)).data,
  update: async (id, payload) => (await apiClient.put(`/transactions/${id}`, payload)).data,
  remove: async (id) => { await apiClient.delete(`/transactions/${id}`) },
}

export const categoriesApi = {
  list: async (type) => (await apiClient.get('/categories', { params: cleanParams({ type }) })).data,
  create: async (payload) => (await apiClient.post('/categories', payload)).data,
  update: async (id, payload) => (await apiClient.put(`/categories/${id}`, payload)).data,
  remove: async (id) => { await apiClient.delete(`/categories/${id}`) },
}

export const budgetsApi = {
  list: async (year, month) => (await apiClient.get('/budgets', { params: cleanParams({ year, month }) })).data,
  create: async (payload) => (await apiClient.post('/budgets', payload)).data,
  update: async (id, payload) => (await apiClient.put(`/budgets/${id}`, payload)).data,
  remove: async (id) => { await apiClient.delete(`/budgets/${id}`) },
  alerts: async (year, month) => (await apiClient.get('/alerts', { params: cleanParams({ year, month }) })).data,
}

export const goalsApi = {
  list: async () => (await apiClient.get('/goals')).data,
  create: async (payload) => (await apiClient.post('/goals', payload)).data,
  update: async (id, payload) => (await apiClient.put(`/goals/${id}`, payload)).data,
  remove: async (id) => { await apiClient.delete(`/goals/${id}`) },
  contributions: async (goalId) => (await apiClient.get(`/goals/${goalId}/contributions`)).data,
  contribute: async (goalId, payload) => (await apiClient.post(`/goals/${goalId}/contributions`, payload)).data,
}

export const statisticsApi = {
  get: async (from, to) => (await apiClient.get('/statistics', { params: { from, to } })).data,
}

export const adminApi = {
  metrics: async () => (await apiClient.get('/admin/metrics')).data,
  listCategories: async () => (await apiClient.get('/admin/categories')).data,
  createCategory: async (payload) => (await apiClient.post('/admin/categories', payload)).data,
  updateCategory: async (id, payload) => (await apiClient.put(`/admin/categories/${id}`, payload)).data,
  deleteCategory: async (id) => { await apiClient.delete(`/admin/categories/${id}`) },
}
