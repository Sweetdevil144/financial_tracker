import { useState } from 'react'
import { 
  Plus, 
  Trash2, 
  Pencil, 
  PiggyBank,
  AlertTriangle,
  CheckCircle,
  Target
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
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
import { EXPENSE_CATEGORIES, BUDGET_PERIODS } from '@/lib/blink'
import type { Budget, BudgetStatus } from '@/types'

interface BudgetManagerProps {
  budgets: Budget[]
  budgetStatuses: BudgetStatus[]
  onCreateBudget: (data: {
    category: string
    amount: number
    currency: string
    period: 'weekly' | 'monthly' | 'yearly'
  }) => Promise<boolean>
  onUpdateBudget: (id: string, updates: Partial<Budget>) => Promise<boolean>
  onDeleteBudget: (id: string) => Promise<boolean>
  isLoading?: boolean
}

export function BudgetManager({
  budgets,
  budgetStatuses,
  onCreateBudget,
  onUpdateBudget,
  onDeleteBudget,
  isLoading
}: BudgetManagerProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingBudget, setEditingBudget] = useState<Budget | null>(null)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Form state
  const [category, setCategory] = useState('')
  const [amount, setAmount] = useState('')
  const [period, setPeriod] = useState<'weekly' | 'monthly' | 'yearly'>('monthly')

  const resetForm = () => {
    setCategory('')
    setAmount('')
    setPeriod('monthly')
    setEditingBudget(null)
  }

  const openCreateDialog = () => {
    resetForm()
    setIsDialogOpen(true)
  }

  const openEditDialog = (budget: Budget) => {
    setEditingBudget(budget)
    setCategory(budget.category)
    setAmount(budget.amount.toString())
    setPeriod(budget.period)
    setIsDialogOpen(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!category || !amount) return

    setIsSubmitting(true)

    try {
      if (editingBudget) {
        await onUpdateBudget(editingBudget.id, {
          category,
          amount: parseFloat(amount),
          period
        })
      } else {
        await onCreateBudget({
          category,
          amount: parseFloat(amount),
          currency: 'USD',
          period
        })
      }
      setIsDialogOpen(false)
      resetForm()
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDelete = async () => {
    if (deleteId) {
      await onDeleteBudget(deleteId)
      setDeleteId(null)
    }
  }

  // Get status for a budget
  const getStatus = (budgetId: string): BudgetStatus | undefined => {
    return budgetStatuses.find(bs => bs.budget.id === budgetId)
  }

  // Categories not yet budgeted
  const availableCategories = EXPENSE_CATEGORIES.filter(
    cat => !budgets.some(b => b.category === cat) || editingBudget?.category === cat
  )

  if (isLoading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map((i) => (
          <Card key={i} className="animate-pulse">
            <CardContent className="pt-6">
              <div className="h-20 bg-muted rounded" />
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold">Budget Management</h2>
          <p className="text-sm text-muted-foreground">
            Set spending limits by category
          </p>
        </div>
        <Button onClick={openCreateDialog}>
          <Plus className="w-4 h-4 mr-2" />
          Add Budget
        </Button>
      </div>

      {/* Budget Cards */}
      {budgets.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="py-12 text-center">
            <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
              <PiggyBank className="w-6 h-6 text-muted-foreground" />
            </div>
            <h3 className="font-medium text-foreground mb-1">No budgets set</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Create your first budget to start tracking spending limits
            </p>
            <Button onClick={openCreateDialog} variant="outline">
              <Plus className="w-4 h-4 mr-2" />
              Create Budget
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {budgets.map(budget => {
            const status = getStatus(budget.id)
            const spent = status?.spent || 0
            const utilization = status?.utilizationPercentage || 0
            const budgetStatus = status?.status || 'safe'

            return (
              <Card 
                key={budget.id}
                className={cn(
                  "transition-all hover:shadow-sm",
                  budgetStatus === 'exceeded' && "border-destructive/50",
                  budgetStatus === 'warning' && "border-warning/50"
                )}
              >
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-2">
                      <CardTitle className="text-base font-medium">
                        {budget.category}
                      </CardTitle>
                      {budgetStatus === 'safe' && (
                        <CheckCircle className="w-4 h-4 text-success" />
                      )}
                      {budgetStatus === 'warning' && (
                        <AlertTriangle className="w-4 h-4 text-warning" />
                      )}
                      {budgetStatus === 'exceeded' && (
                        <AlertTriangle className="w-4 h-4 text-destructive" />
                      )}
                    </div>
                    <div className="flex items-center gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        onClick={() => openEditDialog(budget)}
                      >
                        <Pencil className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-destructive hover:text-destructive"
                        onClick={() => setDeleteId(budget.id)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-baseline justify-between">
                    <span className="text-2xl font-bold tabular-nums">
                      ${spent.toFixed(0)}
                    </span>
                    <span className="text-sm text-muted-foreground">
                      / ${budget.amount.toFixed(0)}
                    </span>
                  </div>

                  <Progress 
                    value={Math.min(utilization, 100)} 
                    className={cn(
                      "h-2",
                      budgetStatus === 'exceeded' && "[&>div]:bg-destructive",
                      budgetStatus === 'warning' && "[&>div]:bg-warning"
                    )}
                  />

                  <div className="flex items-center justify-between text-sm">
                    <span className={cn(
                      "font-medium",
                      budgetStatus === 'safe' && "text-success",
                      budgetStatus === 'warning' && "text-warning",
                      budgetStatus === 'exceeded' && "text-destructive"
                    )}>
                      {utilization.toFixed(0)}% used
                    </span>
                    <span className="text-muted-foreground capitalize">
                      {budget.period}
                    </span>
                  </div>

                  {status && (
                    <p className="text-xs text-muted-foreground">
                      {status.remaining > 0 
                        ? `$${status.remaining.toFixed(2)} remaining`
                        : `$${Math.abs(status.remaining).toFixed(2)} over budget`
                      }
                    </p>
                  )}
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}

      {/* Create/Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <form onSubmit={handleSubmit}>
            <DialogHeader>
              <DialogTitle>
                {editingBudget ? 'Edit Budget' : 'Create Budget'}
              </DialogTitle>
              <DialogDescription>
                Set a spending limit for a category
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="category">Category</Label>
                <Select
                  value={category}
                  onValueChange={setCategory}
                >
                  <SelectTrigger id="category">
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    {availableCategories.map(cat => (
                      <SelectItem key={cat} value={cat}>
                        {cat}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="amount">Budget Amount (USD)</Label>
                <Input
                  id="amount"
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="500.00"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="period">Period</Label>
                <Select
                  value={period}
                  onValueChange={(val) => setPeriod(val as typeof period)}
                >
                  <SelectTrigger id="period">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {BUDGET_PERIODS.map(p => (
                      <SelectItem key={p} value={p}>
                        {p.charAt(0).toUpperCase() + p.slice(1)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsDialogOpen(false)}
              >
                Cancel
              </Button>
              <Button 
                type="submit" 
                disabled={!category || !amount || isSubmitting}
              >
                {isSubmitting ? 'Saving...' : editingBudget ? 'Update' : 'Create'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={!!deleteId} onOpenChange={(open) => !open && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete budget?</AlertDialogTitle>
            <AlertDialogDescription>
              This will remove the budget for this category. Your expense history will not be affected.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
