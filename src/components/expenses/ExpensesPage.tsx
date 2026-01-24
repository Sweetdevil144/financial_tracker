import { useState } from 'react'
import { Filter, Search, X } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { ExpenseInput } from './ExpenseInput'
import { ExpenseList } from './ExpenseList'
import { EXPENSE_CATEGORIES, CURRENCIES } from '@/lib/blink'
import type { Expense } from '@/types'
import type { ExpenseUpdateFields } from '@/hooks/useExpenses'

interface ExpensesPageProps {
  expenses: Expense[]
  isLoading: boolean
  onAddExpense: (text: string) => Promise<boolean>
  onDeleteExpense: (id: string) => Promise<boolean>
  onUpdateExpense: (id: string, updates: ExpenseUpdateFields) => Promise<boolean>
  onFetchExpenses: () => Promise<void>
}

export function ExpensesPage({
  expenses,
  isLoading,
  onAddExpense,
  onDeleteExpense,
  onUpdateExpense,
  onFetchExpenses
}: ExpensesPageProps) {
  const [searchQuery, setSearchQuery] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('')
  const [isFiltering, setIsFiltering] = useState(false)

  // Edit dialog state
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null)
  const [editForm, setEditForm] = useState({
    amount: '',
    merchant: '',
    category: '',
    date: '',
    currency: '',
    description: ''
  })
  const [isSubmitting, setIsSubmitting] = useState(false)

  const openEditDialog = (expense: Expense) => {
    setEditingExpense(expense)
    setEditForm({
      amount: expense.amount.toString(),
      merchant: expense.merchant,
      category: expense.category,
      date: expense.date,
      currency: expense.currency,
      description: expense.description || ''
    })
  }

  const closeEditDialog = () => {
    setEditingExpense(null)
    setEditForm({
      amount: '',
      merchant: '',
      category: '',
      date: '',
      currency: '',
      description: ''
    })
  }

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editingExpense) return

    setIsSubmitting(true)
    try {
      const updates: ExpenseUpdateFields = {}

      if (editForm.amount !== editingExpense.amount.toString()) {
        updates.amount = parseFloat(editForm.amount)
      }
      if (editForm.merchant !== editingExpense.merchant) {
        updates.merchant = editForm.merchant
      }
      if (editForm.category !== editingExpense.category) {
        updates.category = editForm.category
      }
      if (editForm.date !== editingExpense.date) {
        updates.date = editForm.date
      }
      if (editForm.currency !== editingExpense.currency) {
        updates.currency = editForm.currency
      }
      if (editForm.description !== (editingExpense.description || '')) {
        updates.description = editForm.description
      }

      if (Object.keys(updates).length > 0) {
        await onUpdateExpense(editingExpense.id, updates)
      }
      closeEditDialog()
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleClearFilters = () => {
    setCategoryFilter('')
    setSearchQuery('')
    setIsFiltering(false)
  }

  const hasActiveFilters = categoryFilter || searchQuery

  // Filter expenses locally
  const filteredExpenses = expenses.filter(exp => {
    const matchesSearch = !searchQuery ||
      exp.merchant.toLowerCase().includes(searchQuery.toLowerCase()) ||
      exp.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      exp.category.toLowerCase().includes(searchQuery.toLowerCase())

    const matchesCategory = !categoryFilter || exp.category === categoryFilter

    return matchesSearch && matchesCategory
  })

  return (
    <div className="p-6 space-y-6 max-w-4xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Expenses</h1>
        <p className="text-muted-foreground">Add and manage your expenses using natural language</p>
      </div>

      <Card>
        <CardContent className="pt-6">
          <ExpenseInput onSubmit={onAddExpense} isLoading={isLoading} />
        </CardContent>
      </Card>

      <div className="flex items-center gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search expenses..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
          />
        </div>

        <Popover open={isFiltering} onOpenChange={setIsFiltering}>
          <PopoverTrigger asChild>
            <Button variant={hasActiveFilters ? 'secondary' : 'outline'} size="icon">
              <Filter className="w-4 h-4" />
            </Button>
          </PopoverTrigger>
          <PopoverContent align="end" className="w-72">
            <div className="space-y-4">
              <div className="font-medium">Filters</div>
              <div className="space-y-2">
                <label className="text-sm text-muted-foreground">Category</label>
                <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                  <SelectTrigger>
                    <SelectValue placeholder="All categories" />
                  </SelectTrigger>
                  <SelectContent>
                    {EXPENSE_CATEGORIES.map(cat => (
                      <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <Button variant="outline" size="sm" onClick={handleClearFilters} className="w-full">
                Clear
              </Button>
            </div>
          </PopoverContent>
        </Popover>

        {hasActiveFilters && (
          <Button variant="ghost" size="sm" onClick={handleClearFilters} className="text-muted-foreground">
            <X className="w-4 h-4 mr-1" />
            Clear filters
          </Button>
        )}
      </div>

      <ExpenseList
        expenses={filteredExpenses}
        onDelete={onDeleteExpense}
        onEdit={openEditDialog}
        isLoading={isLoading && expenses.length === 0}
      />

      {/* Edit Expense Dialog */}
      <Dialog open={!!editingExpense} onOpenChange={(open) => !open && closeEditDialog()}>
        <DialogContent className="sm:max-w-md">
          <form onSubmit={handleEditSubmit}>
            <DialogHeader>
              <DialogTitle>Edit Expense</DialogTitle>
              <DialogDescription>
                Update the expense details below
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="edit-amount">Amount</Label>
                  <Input
                    id="edit-amount"
                    type="number"
                    step="0.01"
                    min="0"
                    value={editForm.amount}
                    onChange={(e) => setEditForm({ ...editForm, amount: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-currency">Currency</Label>
                  <Select
                    value={editForm.currency}
                    onValueChange={(val) => setEditForm({ ...editForm, currency: val })}
                  >
                    <SelectTrigger id="edit-currency">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {CURRENCIES.map(c => (
                        <SelectItem key={c} value={c}>{c}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="edit-merchant">Merchant</Label>
                <Input
                  id="edit-merchant"
                  value={editForm.merchant}
                  onChange={(e) => setEditForm({ ...editForm, merchant: e.target.value })}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="edit-category">Category</Label>
                <Select
                  value={editForm.category}
                  onValueChange={(val) => setEditForm({ ...editForm, category: val })}
                >
                  <SelectTrigger id="edit-category">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {EXPENSE_CATEGORIES.map(cat => (
                      <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="edit-date">Date</Label>
                <Input
                  id="edit-date"
                  type="date"
                  value={editForm.date}
                  onChange={(e) => setEditForm({ ...editForm, date: e.target.value })}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="edit-description">Description (optional)</Label>
                <Input
                  id="edit-description"
                  value={editForm.description}
                  onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                  placeholder="Add a note..."
                />
              </div>
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={closeEditDialog}>
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? 'Saving...' : 'Save Changes'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {filteredExpenses.length > 0 && (
        <div className="text-center text-sm text-muted-foreground">
          Showing {filteredExpenses.length} expense{filteredExpenses.length !== 1 ? 's' : ''}
          <span className="ml-1">
            · Total: ${filteredExpenses.reduce((sum, exp) => sum + exp.convertedAmountUsd, 0).toFixed(2)}
          </span>
        </div>
      )}
    </div>
  )
}
