import { useState } from 'react'
import { format, parseISO, isToday, isYesterday } from 'date-fns'
import { 
  MoreHorizontal, 
  Trash2, 
  Pencil, 
  Coffee, 
  Car, 
  ShoppingBag, 
  Film, 
  Zap, 
  Heart, 
  Plane, 
  BookOpen, 
  Sparkles,
  ShoppingCart,
  CreditCard,
  MoreVertical,
  Receipt
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { cn } from '@/lib/utils'
import type { Expense } from '@/types'

interface ExpenseListProps {
  expenses: Expense[]
  onDelete: (id: string) => Promise<boolean>
  onEdit?: (expense: Expense) => void
  isLoading?: boolean
}

const categoryIcons: Record<string, React.ComponentType<{ className?: string }>> = {
  'Food & Dining': Coffee,
  'Transportation': Car,
  'Shopping': ShoppingBag,
  'Entertainment': Film,
  'Bills & Utilities': Zap,
  'Healthcare': Heart,
  'Travel': Plane,
  'Education': BookOpen,
  'Personal Care': Sparkles,
  'Groceries': ShoppingCart,
  'Subscriptions': CreditCard,
  'Other': Receipt,
}

function formatExpenseDate(dateStr: string): string {
  const date = parseISO(dateStr)
  if (isToday(date)) return 'Today'
  if (isYesterday(date)) return 'Yesterday'
  return format(date, 'MMM d, yyyy')
}

export function ExpenseList({ expenses, onDelete, onEdit, isLoading }: ExpenseListProps) {
  const [deleteId, setDeleteId] = useState<string | null>(null)

  const handleDelete = async () => {
    if (deleteId) {
      await onDelete(deleteId)
      setDeleteId(null)
    }
  }

  if (isLoading) {
    return (
      <div className="space-y-3">
        {[1, 2, 3].map((i) => (
          <div key={i} className="bg-card border border-border rounded-xl p-4 animate-pulse">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-muted" />
              <div className="flex-1 space-y-2">
                <div className="h-4 bg-muted rounded w-1/3" />
                <div className="h-3 bg-muted rounded w-1/4" />
              </div>
              <div className="h-5 bg-muted rounded w-16" />
            </div>
          </div>
        ))}
      </div>
    )
  }

  if (expenses.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
          <Receipt className="w-6 h-6 text-muted-foreground" />
        </div>
        <h3 className="font-medium text-foreground mb-1">No expenses yet</h3>
        <p className="text-sm text-muted-foreground">
          Add your first expense using natural language above
        </p>
      </div>
    )
  }

  // Group expenses by date
  const groupedExpenses = expenses.reduce((acc, expense) => {
    const dateKey = formatExpenseDate(expense.date)
    if (!acc[dateKey]) acc[dateKey] = []
    acc[dateKey].push(expense)
    return acc
  }, {} as Record<string, Expense[]>)

  return (
    <>
      <div className="space-y-6">
        {Object.entries(groupedExpenses).map(([date, dateExpenses]) => (
          <div key={date}>
            <h3 className="text-sm font-medium text-muted-foreground mb-3 px-1">
              {date}
            </h3>
            <div className="space-y-2">
              {dateExpenses.map((expense) => {
                const Icon = categoryIcons[expense.category] || Receipt
                return (
                  <div
                    key={expense.id}
                    className="group bg-card border border-border rounded-xl p-4 hover:shadow-sm hover:border-border/80 transition-all duration-150"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center shrink-0">
                        <Icon className="w-5 h-5 text-muted-foreground" />
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-foreground truncate">
                            {expense.merchant}
                          </span>
                          <span className="text-xs px-1.5 py-0.5 rounded bg-secondary text-secondary-foreground">
                            {expense.category}
                          </span>
                        </div>
                        {expense.description && (
                          <p className="text-sm text-muted-foreground truncate mt-0.5">
                            {expense.description}
                          </p>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-foreground tabular-nums">
                          ${expense.amount.toFixed(2)}
                        </span>
                        {expense.currency !== 'USD' && (
                          <span className="text-xs text-muted-foreground">
                            {expense.currency}
                          </span>
                        )}
                        
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button 
                              variant="ghost" 
                              size="icon"
                              className="opacity-0 group-hover:opacity-100 transition-opacity h-8 w-8"
                            >
                              <MoreVertical className="w-4 h-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => onEdit?.(expense)}>
                              <Pencil className="w-4 h-4 mr-2" />
                              Edit
                            </DropdownMenuItem>
                            <DropdownMenuItem 
                              onClick={() => setDeleteId(expense.id)}
                              className="text-destructive focus:text-destructive"
                            >
                              <Trash2 className="w-4 h-4 mr-2" />
                              Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        ))}
      </div>

      <AlertDialog open={!!deleteId} onOpenChange={(open) => !open && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete expense?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete this expense from your records.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
