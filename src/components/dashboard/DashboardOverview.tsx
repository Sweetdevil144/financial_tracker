import { useMemo } from 'react'
import { 
  DollarSign, 
  TrendingUp, 
  TrendingDown, 
  ArrowUpRight,
  Receipt,
  PiggyBank,
  Target,
  AlertTriangle
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { cn } from '@/lib/utils'
import type { Expense, BudgetStatus } from '@/types'

interface DashboardOverviewProps {
  expenses: Expense[]
  budgetStatuses: BudgetStatus[]
  isLoading?: boolean
}

export function DashboardOverview({ expenses, budgetStatuses, isLoading }: DashboardOverviewProps) {
  const stats = useMemo(() => {
    const now = new Date()
    const thisMonth = now.toISOString().slice(0, 7)
    const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1).toISOString().slice(0, 7)

    const thisMonthExpenses = expenses.filter(e => e.date.startsWith(thisMonth))
    const lastMonthExpenses = expenses.filter(e => e.date.startsWith(lastMonth))

    const thisMonthTotal = thisMonthExpenses.reduce((sum, e) => sum + e.convertedAmountUsd, 0)
    const lastMonthTotal = lastMonthExpenses.reduce((sum, e) => sum + e.convertedAmountUsd, 0)

    const changePercent = lastMonthTotal > 0 
      ? ((thisMonthTotal - lastMonthTotal) / lastMonthTotal) * 100 
      : 0

    const expenseCount = thisMonthExpenses.length
    const avgTransaction = expenseCount > 0 ? thisMonthTotal / expenseCount : 0

    return {
      thisMonthTotal,
      changePercent,
      expenseCount,
      avgTransaction
    }
  }, [expenses])

  const budgetOverview = useMemo(() => {
    if (budgetStatuses.length === 0) return null

    const totalBudget = budgetStatuses.reduce((sum, bs) => sum + bs.budget.amount, 0)
    const totalSpent = budgetStatuses.reduce((sum, bs) => sum + bs.spent, 0)
    const overBudget = budgetStatuses.filter(bs => bs.status === 'exceeded').length
    const warnings = budgetStatuses.filter(bs => bs.status === 'warning').length

    return {
      totalBudget,
      totalSpent,
      overBudget,
      warnings,
      utilizationPercent: totalBudget > 0 ? (totalSpent / totalBudget) * 100 : 0
    }
  }, [budgetStatuses])

  if (isLoading) {
    return (
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <Card key={i} className="animate-pulse">
            <CardHeader className="pb-2">
              <div className="h-4 w-24 bg-muted rounded" />
            </CardHeader>
            <CardContent>
              <div className="h-8 w-32 bg-muted rounded" />
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              This Month
            </CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold tabular-nums">
              ${stats.thisMonthTotal.toFixed(2)}
            </div>
            <div className="flex items-center text-xs mt-1">
              {stats.changePercent !== 0 && (
                <>
                  {stats.changePercent > 0 ? (
                    <TrendingUp className="h-3 w-3 text-destructive mr-1" />
                  ) : (
                    <TrendingDown className="h-3 w-3 text-success mr-1" />
                  )}
                  <span className={cn(
                    "font-medium",
                    stats.changePercent > 0 ? "text-destructive" : "text-success"
                  )}>
                    {Math.abs(stats.changePercent).toFixed(1)}%
                  </span>
                  <span className="text-muted-foreground ml-1">vs last month</span>
                </>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Transactions
            </CardTitle>
            <Receipt className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold tabular-nums">
              {stats.expenseCount}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              This month
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Average Transaction
            </CardTitle>
            <ArrowUpRight className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold tabular-nums">
              ${stats.avgTransaction.toFixed(2)}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Per transaction
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Budget Status
            </CardTitle>
            <PiggyBank className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {budgetOverview ? (
              <>
                <div className="text-2xl font-bold tabular-nums">
                  {budgetOverview.utilizationPercent.toFixed(0)}%
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  Budget utilized
                </p>
              </>
            ) : (
              <>
                <div className="text-2xl font-bold">--</div>
                <p className="text-xs text-muted-foreground mt-1">
                  No budgets set
                </p>
              </>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Budget Alerts */}
      {budgetStatuses.some(bs => bs.status !== 'safe') && (
        <Card className="border-warning/50 bg-warning/5">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-warning" />
              Budget Alerts
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {budgetStatuses
              .filter(bs => bs.status !== 'safe')
              .map(bs => (
                <div key={bs.budget.id} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={cn(
                      "w-2 h-2 rounded-full",
                      bs.status === 'exceeded' ? "bg-destructive" : "bg-warning"
                    )} />
                    <span className="text-sm font-medium">{bs.budget.category}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <Progress 
                      value={Math.min(bs.utilizationPercentage, 100)} 
                      className="w-24 h-2"
                    />
                    <span className={cn(
                      "text-sm font-medium tabular-nums",
                      bs.status === 'exceeded' ? "text-destructive" : "text-warning"
                    )}>
                      {bs.utilizationPercentage.toFixed(0)}%
                    </span>
                  </div>
                </div>
              ))}
          </CardContent>
        </Card>
      )}

      {/* Quick Stats Row */}
      {budgetStatuses.length > 0 && (
        <div className="grid gap-4 md:grid-cols-3">
          {budgetStatuses.slice(0, 3).map(bs => (
            <Card key={bs.budget.id}>
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm font-medium">
                    {bs.budget.category}
                  </CardTitle>
                  <span className={cn(
                    "text-xs px-2 py-0.5 rounded-full font-medium",
                    bs.status === 'safe' && "bg-success/10 text-success",
                    bs.status === 'warning' && "bg-warning/10 text-warning",
                    bs.status === 'exceeded' && "bg-destructive/10 text-destructive"
                  )}>
                    {bs.status === 'safe' && 'On Track'}
                    {bs.status === 'warning' && 'Warning'}
                    {bs.status === 'exceeded' && 'Exceeded'}
                  </span>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex items-baseline justify-between mb-2">
                  <span className="text-2xl font-bold tabular-nums">
                    ${bs.spent.toFixed(0)}
                  </span>
                  <span className="text-sm text-muted-foreground">
                    / ${bs.budget.amount.toFixed(0)}
                  </span>
                </div>
                <Progress 
                  value={Math.min(bs.utilizationPercentage, 100)} 
                  className="h-2"
                />
                <p className="text-xs text-muted-foreground mt-2">
                  ${Math.max(bs.remaining, 0).toFixed(2)} remaining
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
