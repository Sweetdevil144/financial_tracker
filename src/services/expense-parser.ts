import { EXPENSE_CATEGORIES, CURRENCIES } from '@/lib/blink'
import type { ParsedExpense } from '@/types'

// Validate parsed expense
export function validateExpense(parsed: ParsedExpense): { isValid: boolean; errors: string[] } {
  const errors: string[] = []

  if (parsed.amount <= 0) {
    errors.push('Amount must be greater than zero')
  }

  if (parsed.amount > 100000) {
    errors.push('Amount seems unusually high. Please verify.')
  }

  if (!parsed.merchant || parsed.merchant.trim() === '') {
    errors.push('Merchant name is required')
  }

  const expenseDate = new Date(parsed.date)
  if (isNaN(expenseDate.getTime())) {
    errors.push('Invalid date format')
  } else if (expenseDate > new Date()) {
    errors.push('Date cannot be in the future')
  }

  if (!EXPENSE_CATEGORIES.includes(parsed.category as typeof EXPENSE_CATEGORIES[number])) {
    errors.push('Invalid category')
  }

  if (!CURRENCIES.includes(parsed.currency as typeof CURRENCIES[number])) {
    errors.push('Invalid currency')
  }

  return {
    isValid: errors.length === 0,
    errors
  }
}

// Convert currency to USD (simplified - in production use real API)
export function convertToUsd(amount: number, currency: string): number {
  const rates: Record<string, number> = {
    USD: 1,
    EUR: 1.08,
    GBP: 1.26,
    CAD: 0.74,
    AUD: 0.65,
    JPY: 0.0067,
    INR: 0.012,
    CNY: 0.14,
  }
  return amount * (rates[currency] || 1)
}
