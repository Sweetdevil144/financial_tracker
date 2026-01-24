import { useMemo, useState } from 'react'
import { 
  PieChart, 
  BarChart3, 
  TrendingUp,
  Calendar,
  Store,
  ArrowUpRight,
  ArrowDownRight
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { cn } from '@/lib/utils'
import type { SpendingAnalytics } from '@/types'

interface AnalyticsDashboardProps {
  analytics: SpendingAnalytics
  isLoading?: boolean
}

type TimeRange = '7d' | '30d' | '90d' | '1y'

export function AnalyticsDashboard({ analytics, isLoading }: AnalyticsDashboardProps) {
  const [timeRange, setTimeRange] = useState<TimeRange>('30d')

  // Color palette for categories
  const categoryColors = [
    'bg-chart-1',
    'bg-chart-2',
    'bg-chart-3',
    'bg-chart-4',
    'bg-chart-5',
    'bg-muted-foreground',
  ]

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid gap-4 md:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <Card key={i} className="animate-pulse">
              <CardHeader>
                <div className="h-4 w-32 bg-muted rounded" />
              </CardHeader>
              <CardContent>
                <div className="h-40 bg-muted rounded" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    )
  }

  const { totalSpent, categoryBreakdown, topMerchants, dailyAverage, monthOverMonth } = analytics

  return (
    <div className="space-y-6">
      {/* Time Range Selector */}
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Spending Analytics</h2>
        <div className="flex items-center gap-1 bg-muted rounded-lg p-1">
          {(['7d', '30d', '90d', '1y'] as TimeRange[]).map((range) => (
            <Button
              key={range}
              variant={timeRange === range ? 'secondary' : 'ghost'}
              size="sm"
              onClick={() => setTimeRange(range)}
              className="text-xs"
            >
              {range === '7d' && '7 Days'}
              {range === '30d' && '30 Days'}
              {range === '90d' && '90 Days'}
              {range === '1y' && '1 Year'}
            </Button>
          ))}
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Spent
            </CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold tabular-nums">
              ${totalSpent.toFixed(2)}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Across all categories
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Daily Average
            </CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold tabular-nums">
              ${dailyAverage.toFixed(2)}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Per day
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Categories
            </CardTitle>
            <PieChart className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold tabular-nums">
              {categoryBreakdown.length}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Active categories
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Main Analytics Grid */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Category Breakdown */}
        <Card className="lg:row-span-2">
          <CardHeader>
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <PieChart className="h-4 w-4" />
              Spending by Category
            </CardTitle>
          </CardHeader>
          <CardContent>
            {categoryBreakdown.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                No spending data yet
              </div>
            ) : (
              <div className="space-y-4">
                {/* Visual Bar Chart */}
                <div className="space-y-3">
                  {categoryBreakdown.slice(0, 6).map((cat, index) => (
                    <div key={cat.category} className="space-y-1.5">
                      <div className="flex items-center justify-between text-sm">
                        <span className="font-medium truncate mr-2">{cat.category}</span>
                        <span className="text-muted-foreground tabular-nums shrink-0">
                          ${cat.amount.toFixed(2)}
                        </span>
                      </div>
                      <div className="relative">
                        <div className="h-2 bg-muted rounded-full overflow-hidden">
                          <div 
                            className={cn("h-full rounded-full transition-all duration-500", categoryColors[index])}
                            style={{ width: `${cat.percentage}%` }}
                          />
                        </div>
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {cat.percentage.toFixed(1)}% of total
                      </div>
                    </div>
                  ))}
                </div>

                {categoryBreakdown.length > 6 && (
                  <p className="text-xs text-muted-foreground text-center pt-2">
                    +{categoryBreakdown.length - 6} more categories
                  </p>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Top Merchants */}
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Store className="h-4 w-4" />
              Top Merchants
            </CardTitle>
          </CardHeader>
          <CardContent>
            {topMerchants.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                No merchant data yet
              </div>
            ) : (
              <div className="space-y-3">
                {topMerchants.slice(0, 5).map((merchant, index) => (
                  <div 
                    key={merchant.merchant}
                    className="flex items-center justify-between py-2 border-b border-border last:border-0"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-muted flex items-center justify-center text-sm font-medium text-muted-foreground">
                        {index + 1}
                      </div>
                      <div>
                        <p className="font-medium text-sm">{merchant.merchant}</p>
                        <p className="text-xs text-muted-foreground">
                          {merchant.count} transaction{merchant.count !== 1 ? 's' : ''}
                        </p>
                      </div>
                    </div>
                    <span className="font-semibold tabular-nums">
                      ${merchant.amount.toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Monthly Trend */}
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <BarChart3 className="h-4 w-4" />
              Monthly Trend
            </CardTitle>
          </CardHeader>
          <CardContent>
            {monthOverMonth.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                Not enough data for trends
              </div>
            ) : (
              <div className="space-y-3">
                {monthOverMonth.slice(-6).map((month, index, arr) => {
                  const prevAmount = index > 0 ? arr[index - 1].amount : month.amount
                  const change = prevAmount > 0 
                    ? ((month.amount - prevAmount) / prevAmount) * 100 
                    : 0
                  const maxAmount = Math.max(...arr.map(m => m.amount))
                  const barWidth = maxAmount > 0 ? (month.amount / maxAmount) * 100 : 0

                  return (
                    <div key={month.month} className="space-y-1.5">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">
                          {new Date(month.month + '-01').toLocaleDateString('en-US', { 
                            month: 'short', 
                            year: 'numeric' 
                          })}
                        </span>
                        <div className="flex items-center gap-2">
                          <span className="font-medium tabular-nums">
                            ${month.amount.toFixed(0)}
                          </span>
                          {index > 0 && change !== 0 && (
                            <span className={cn(
                              "flex items-center text-xs",
                              change > 0 ? "text-destructive" : "text-success"
                            )}>
                              {change > 0 ? (
                                <ArrowUpRight className="h-3 w-3" />
                              ) : (
                                <ArrowDownRight className="h-3 w-3" />
                              )}
                              {Math.abs(change).toFixed(0)}%
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="h-2 bg-muted rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-foreground rounded-full transition-all duration-500"
                          style={{ width: `${barWidth}%` }}
                        />
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
