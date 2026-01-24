const API_BASE_URL = import.meta.env.VITE_API_URL || '/api'

interface ApiResponse<T> {
  data?: T
  error?: string
}

async function request<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<ApiResponse<T>> {
  const url = `${API_BASE_URL}${endpoint}`

  const config: RequestInit = {
    ...options,
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  }

  try {
    const response = await fetch(url, config)
    const data = await response.json()

    if (!response.ok) {
      return { error: data.detail || data.message || 'Request failed' }
    }

    return { data }
  } catch (error) {
    return { error: error instanceof Error ? error.message : 'Network error' }
  }
}

// Auth API
export const authApi = {
  signup: async (email: string, password: string, name: string) => {
    return request<{ success: boolean; message: string; user_id?: string; token?: string }>(
      '/v1/auth/signup',
      {
        method: 'POST',
        body: JSON.stringify({ email, password, name }),
      }
    )
  },

  login: async (email: string, password: string) => {
    return request<{ success: boolean; message: string; user_id?: string; token?: string }>(
      '/v1/auth/login',
      {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      }
    )
  },

  logout: async () => {
    return request<{ success: boolean; message: string }>('/v1/auth/logout', {
      method: 'POST',
    })
  },

  me: async () => {
    return request<{ user_id: string; email: string; name: string }>('/v1/auth/me')
  },
}

// Expenses API
export interface ExpenseFromApi {
  _id: string
  user_id: string
  amount: number
  currency: string
  converted_amount_usd?: number  // Optional - backend may not provide this
  description: string | null
  merchant: string
  category: string
  date: string
  created_at: string
  tags?: string[]
  notes?: string | null
}

export const expensesApi = {
  list: async (filters?: {
    category?: string
    startDate?: string
    endDate?: string
    minAmount?: number
    maxAmount?: number
    limit?: number
    sortBy?: string
  }) => {
    const params = new URLSearchParams()
    if (filters?.category) params.set('category', filters.category)
    if (filters?.startDate) params.set('start_date', filters.startDate)
    if (filters?.endDate) params.set('end_date', filters.endDate)
    if (filters?.minAmount) params.set('min_amount', filters.minAmount.toString())
    if (filters?.maxAmount) params.set('max_amount', filters.maxAmount.toString())
    if (filters?.limit) params.set('limit', filters.limit.toString())
    if (filters?.sortBy) params.set('sort_by', filters.sortBy)

    const query = params.toString() ? `?${params.toString()}` : ''
    return request<{ expenses: ExpenseFromApi[]; count: number }>(`/v1/expenses${query}`)
  },

  get: async (id: string) => {
    return request<{ expense: ExpenseFromApi }>(`/v1/expenses/${id}`)
  },

  create: async (data: { text: string; amount?: number; category?: string; currency?: string }) => {
    return request<{ success: boolean; message: string; expense_id: string; errors: string[]; warnings: string[] }>('/v1/expenses/', {
      method: 'POST',
      body: JSON.stringify(data),
    })
  },

  update: async (id: string, updates: Record<string, unknown>) => {
    return request<{ success: boolean; matched: number; modified: number }>(
      `/v1/expenses/${id}`,
      {
        method: 'PUT',
        body: JSON.stringify({ update_fields: updates }),
      }
    )
  },

  delete: async (id: string) => {
    return request<{ success: boolean; matched: number; modified: number }>(
      `/v1/expenses/${id}`,
      {
        method: 'DELETE',
      }
    )
  },
}

// Budgets API
export interface BudgetFromApi {
  _id: string
  user_id: string
  category: string
  amount: number
  currency: string
  period: 'weekly' | 'monthly' | 'yearly'
  start_date: string
  end_date?: string
  description?: string
  created_at: string
}

export const budgetsApi = {
  list: async () => {
    return request<{ success: boolean; budgets: BudgetFromApi[] }>('/v1/budgets')
  },

  getStatus: async () => {
    return request<{ status: unknown }>('/v1/budgets/status')
  },

  create: async (data: {
    category: string
    amount: number
    currency: string
    period: 'weekly' | 'monthly' | 'yearly'
    start_date: string
    end_date: string
    description?: string
  }) => {
    return request<{ success: boolean; budget_id?: string }>('/v1/budgets/', {
      method: 'POST',
      body: JSON.stringify(data),
    })
  },

  update: async (id: string, updates: Record<string, unknown>) => {
    return request<{ success: boolean; matched: number; modified: number }>(
      `/v1/budgets/${id}`,
      {
        method: 'PUT',
        body: JSON.stringify({ update_fields: updates }),
      }
    )
  },

  delete: async (id: string) => {
    return request<{ success: boolean; matched: number; modified: number }>(
      `/v1/budgets/${id}`,
      {
        method: 'DELETE',
      }
    )
  },
}

// Analytics API
export const analyticsApi = {
  analyze: async (startDate?: string, endDate?: string) => {
    const params = new URLSearchParams()
    if (startDate) params.set('start_date', startDate)
    if (endDate) params.set('end_date', endDate)
    const query = params.toString() ? `?${params.toString()}` : ''
    return request<{ success: boolean; response: unknown }>(`/v1/analytics/analyze${query}`)
  },

  trends: async (startDate?: string, endDate?: string) => {
    const params = new URLSearchParams()
    if (startDate) params.set('start_date', startDate)
    if (endDate) params.set('end_date', endDate)
    const query = params.toString() ? `?${params.toString()}` : ''
    return request<{ success: boolean; response: unknown }>(`/v1/analytics/trends${query}`)
  },

  average: async (period?: 'weekly' | 'monthly' | 'yearly') => {
    const params = new URLSearchParams()
    if (period) params.set('period', period)
    const query = params.toString() ? `?${params.toString()}` : ''
    return request<{ success: boolean; response: unknown }>(`/v1/analytics/average${query}`)
  },

  topMerchants: async (startDate?: string, endDate?: string, limit?: number) => {
    const params = new URLSearchParams()
    if (startDate) params.set('start_date', startDate)
    if (endDate) params.set('end_date', endDate)
    if (limit) params.set('limit', limit.toString())
    const query = params.toString() ? `?${params.toString()}` : ''
    return request<{ success: boolean; response: unknown }>(`/v1/analytics/top${query}`)
  },
}

// Helper to transform API expense to frontend format
export function transformExpense(expense: ExpenseFromApi) {
  return {
    id: expense._id,
    userId: expense.user_id,
    amount: expense.amount,
    currency: expense.currency,
    // Fallback to amount if converted_amount_usd is not provided by backend
    convertedAmountUsd: expense.converted_amount_usd ?? expense.amount,
    description: expense.description,
    merchant: expense.merchant,
    category: expense.category,
    date: expense.date,
    createdAt: expense.created_at,
    tags: expense.tags,
    notes: expense.notes,
  }
}

// Helper to transform API budget to frontend format
export function transformBudget(budget: BudgetFromApi) {
  return {
    id: budget._id,
    userId: budget.user_id,
    category: budget.category,
    amount: budget.amount,
    currency: budget.currency,
    period: budget.period,
    startDate: budget.start_date,
    createdAt: budget.created_at,
  }
}
