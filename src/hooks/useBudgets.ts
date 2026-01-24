import { useState, useCallback } from 'react'
import { budgetsApi, transformBudget } from '@/lib/api'
import type { Budget, BudgetStatus, Expense } from '@/types'
import toast from 'react-hot-toast'
import { showErrorToast } from '@/components/ui/error-toast'

export function useBudgets(userId: string) {
  const [budgets, setBudgets] = useState<Budget[]>([])
  const [budgetStatuses, setBudgetStatuses] = useState<BudgetStatus[]>([])
  const [isLoading, setIsLoading] = useState(false)

  const fetchBudgets = useCallback(async () => {
    if (!userId) return

    setIsLoading(true)
    try {
      const { data, error } = await budgetsApi.list()
      if (error) throw new Error(error)
      if (data?.budgets) {
        setBudgets(data.budgets.map(transformBudget))
      }
    } catch (err) {
      showErrorToast(err instanceof Error ? err.message : 'Failed to fetch budgets')
    } finally {
      setIsLoading(false)
    }
  }, [userId])

  const updateBudgetStatuses = useCallback((expenses: Expense[]) => {
    const statuses = budgets.map(budget => {
      const now = new Date()
      let startDate: Date

      switch (budget.period) {
        case 'weekly':
          startDate = new Date(now)
          startDate.setDate(now.getDate() - now.getDay())
          break
        case 'monthly':
          startDate = new Date(now.getFullYear(), now.getMonth(), 1)
          break
        case 'yearly':
          startDate = new Date(now.getFullYear(), 0, 1)
          break
      }

      const spent = expenses
        .filter(e => e.category === budget.category && new Date(e.date) >= startDate)
        .reduce((sum, e) => sum + e.convertedAmountUsd, 0)

      const remaining = budget.amount - spent
      const utilizationPercentage = (spent / budget.amount) * 100

      let status: 'safe' | 'warning' | 'exceeded' = 'safe'
      if (utilizationPercentage >= 100) status = 'exceeded'
      else if (utilizationPercentage >= 80) status = 'warning'

      return { budget, spent, remaining, utilizationPercentage, status }
    })

    setBudgetStatuses(statuses)
  }, [budgets])

  const createBudget = useCallback(async (data: {
    category: string
    amount: number
    currency: string
    period: 'weekly' | 'monthly' | 'yearly'
  }): Promise<boolean> => {
    if (!userId) return false

    try {
      const now = new Date()
      let endDate: Date

      switch (data.period) {
        case 'weekly':
          endDate = new Date(now)
          endDate.setDate(now.getDate() + 7)
          break
        case 'monthly':
          endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0)
          break
        case 'yearly':
          endDate = new Date(now.getFullYear(), 11, 31)
          break
      }

      const { data: response, error } = await budgetsApi.create({
        ...data,
        start_date: now.toISOString().split('T')[0],
        end_date: endDate.toISOString().split('T')[0],
      })

      if (error) throw new Error(error)

      if (response?.success && response.budget_id) {
        const newBudget: Budget = {
          id: response.budget_id,
          userId,
          ...data,
          startDate: now.toISOString().split('T')[0],
          createdAt: now.toISOString(),
        }
        setBudgets(prev => [newBudget, ...prev])
        toast.success(`Budget set for ${data.category}`)
        return true
      }
      throw new Error('Failed to create budget')
    } catch (err) {
      showErrorToast(err instanceof Error ? err.message : 'Failed to create budget')
      return false
    }
  }, [userId])

  const updateBudget = useCallback(async (id: string, updates: Partial<Budget>): Promise<boolean> => {
    try {
      const { error } = await budgetsApi.update(id, updates)
      if (error) throw new Error(error)
      setBudgets(prev => prev.map(b => b.id === id ? { ...b, ...updates } : b))
      toast.success('Budget updated')
      return true
    } catch (err) {
      showErrorToast(err instanceof Error ? err.message : 'Failed to update budget')
      return false
    }
  }, [])

  const deleteBudget = useCallback(async (id: string): Promise<boolean> => {
    try {
      const { error } = await budgetsApi.delete(id)
      if (error) throw new Error(error)
      setBudgets(prev => prev.filter(b => b.id !== id))
      toast.success('Budget deleted')
      return true
    } catch (err) {
      showErrorToast(err instanceof Error ? err.message : 'Failed to delete budget')
      return false
    }
  }, [])

  return {
    budgets,
    budgetStatuses,
    isLoading,
    fetchBudgets,
    updateBudgetStatuses,
    createBudget,
    updateBudget,
    deleteBudget,
  }
}
