import { useState, useCallback } from 'react'
import { expensesApi, transformExpense } from '@/lib/api'
import type { Expense } from '@/types'
import toast from 'react-hot-toast'
import { showErrorToast } from '@/components/ui/error-toast'

export interface ExpenseUpdateFields {
  amount?: number
  merchant?: string
  category?: string
  date?: string
  description?: string
  currency?: string
}

export function useExpenses(userId: string) {
  const [expenses, setExpenses] = useState<Expense[]>([])
  const [isLoading, setIsLoading] = useState(false)

  const fetchExpenses = useCallback(async () => {
    if (!userId) return

    setIsLoading(true)
    try {
      const { data, error } = await expensesApi.list({ limit: 100 })
      if (error) throw new Error(error)
      if (data?.expenses) {
        setExpenses(data.expenses.map(transformExpense))
      }
    } catch (err) {
      showErrorToast(err instanceof Error ? err.message : 'Failed to fetch expenses')
    } finally {
      setIsLoading(false)
    }
  }, [userId])

  const addExpense = useCallback(async (text: string): Promise<boolean> => {
    if (!userId || !text.trim()) {
      showErrorToast('Please enter an expense description')
      return false
    }

    setIsLoading(true)
    try {
      const { data, error } = await expensesApi.create({ text })
      if (error) throw new Error(error)
      if (data?.success || data?.expense_id) {
        toast.success('Expense added successfully')
        // Refetch expenses to get the updated list
        const { data: listData } = await expensesApi.list({ limit: 100 })
        if (listData?.expenses) {
          setExpenses(listData.expenses.map(transformExpense))
        }
        return true
      }
      throw new Error('Failed to add expense')
    } catch (err) {
      showErrorToast(err instanceof Error ? err.message : 'Failed to add expense')
      return false
    } finally {
      setIsLoading(false)
    }
  }, [userId])

  const deleteExpense = useCallback(async (id: string): Promise<boolean> => {
    try {
      const { error } = await expensesApi.delete(id)
      if (error) throw new Error(error)
      setExpenses(prev => prev.filter(e => e.id !== id))
      toast.success('Expense deleted')
      return true
    } catch (err) {
      showErrorToast(err instanceof Error ? err.message : 'Failed to delete expense')
      return false
    }
  }, [])

  const updateExpense = useCallback(async (id: string, updates: ExpenseUpdateFields): Promise<boolean> => {
    try {
      const { data, error } = await expensesApi.update(id, updates)
      if (error) throw new Error(error)
      if (data?.success) {
        // Update the expense in local state
        setExpenses(prev => prev.map(e =>
          e.id === id
            ? {
                ...e,
                ...updates,
                // Update convertedAmountUsd if amount changed
                convertedAmountUsd: updates.amount ?? e.convertedAmountUsd
              }
            : e
        ))
        toast.success('Expense updated')
        return true
      }
      throw new Error('Failed to update expense')
    } catch (err) {
      showErrorToast(err instanceof Error ? err.message : 'Failed to update expense')
      return false
    }
  }, [])

  return { expenses, isLoading, fetchExpenses, addExpense, deleteExpense, updateExpense }
}
