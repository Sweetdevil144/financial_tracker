import { useMemo } from 'react'
import type { Expense, SpendingAnalytics } from '@/types'

interface UseAnalyticsOptions {
  expenses: Expense[]
  dateRange?: { start: Date; end: Date }
}

export function useAnalytics({ expenses, dateRange }: UseAnalyticsOptions): SpendingAnalytics {
  return useMemo(() => {
    // Filter by date range if provided
    let filtered = expenses
    if (dateRange) {
      filtered = expenses.filter(exp => {
        const date = new Date(exp.date)
        return date >= dateRange.start && date <= dateRange.end
      })
    }

    // Total spent
    const totalSpent = filtered.reduce((sum, exp) => sum + exp.convertedAmountUsd, 0)

    // Category breakdown
    const categoryMap = new Map<string, number>()
    filtered.forEach(exp => {
      const current = categoryMap.get(exp.category) || 0
      categoryMap.set(exp.category, current + exp.convertedAmountUsd)
    })
    
    const categoryBreakdown = Array.from(categoryMap.entries())
      .map(([category, amount]) => ({
        category,
        amount,
        percentage: totalSpent > 0 ? (amount / totalSpent) * 100 : 0,
      }))
      .sort((a, b) => b.amount - a.amount)

    // Top merchants
    const merchantMap = new Map<string, { amount: number; count: number }>()
    filtered.forEach(exp => {
      const current = merchantMap.get(exp.merchant) || { amount: 0, count: 0 }
      merchantMap.set(exp.merchant, {
        amount: current.amount + exp.convertedAmountUsd,
        count: current.count + 1,
      })
    })
    
    const topMerchants = Array.from(merchantMap.entries())
      .map(([merchant, data]) => ({ merchant, ...data }))
      .sort((a, b) => b.amount - a.amount)
      .slice(0, 10)

    // Daily average
    const days = dateRange 
      ? Math.ceil((dateRange.end.getTime() - dateRange.start.getTime()) / (1000 * 60 * 60 * 24)) + 1
      : 30
    const dailyAverage = days > 0 ? totalSpent / days : 0

    // Month over month
    const monthMap = new Map<string, number>()
    filtered.forEach(exp => {
      const month = exp.date.substring(0, 7) // YYYY-MM
      const current = monthMap.get(month) || 0
      monthMap.set(month, current + exp.convertedAmountUsd)
    })
    
    const monthOverMonth = Array.from(monthMap.entries())
      .map(([month, amount]) => ({ month, amount }))
      .sort((a, b) => a.month.localeCompare(b.month))
      .slice(-12) // Last 12 months

    return {
      totalSpent,
      categoryBreakdown,
      topMerchants,
      dailyAverage,
      monthOverMonth,
    }
  }, [expenses, dateRange])
}
