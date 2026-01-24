export interface Expense {
  id: string
  userId: string
  amount: number
  currency: string
  convertedAmountUsd: number
  description: string
  merchant: string
  category: string
  date: string
  createdAt: string
  tags?: string
  notes?: string
}

export interface Budget {
  id: string
  userId: string
  category: string
  amount: number
  currency: string
  period: 'weekly' | 'monthly' | 'yearly'
  startDate: string
  createdAt: string
}

export interface UserPreferences {
  id: string
  userId: string
  defaultCurrency: string
  categories: string // JSON string of custom categories
  createdAt: string
}

export interface ParsedExpense {
  amount: number
  currency: string
  merchant: string
  category: string
  date: string
  description: string
  notes?: string
  confidence: number
  warnings: string[]
}

export interface SpendingAnalytics {
  totalSpent: number
  categoryBreakdown: { category: string; amount: number; percentage: number }[]
  topMerchants: { merchant: string; amount: number; count: number }[]
  dailyAverage: number
  monthOverMonth: { month: string; amount: number }[]
}

export interface BudgetStatus {
  budget: Budget
  spent: number
  remaining: number
  utilizationPercentage: number
  status: 'safe' | 'warning' | 'exceeded'
}
