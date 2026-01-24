import { useState, useEffect } from 'react'
import { Toaster } from 'react-hot-toast'
import { Loader2 } from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import { useExpenses } from '@/hooks/useExpenses'
import { useBudgets } from '@/hooks/useBudgets'
import { useAnalytics } from '@/hooks/useAnalytics'
import { LandingPage } from '@/components/LandingPage'
import { AuthModal } from '@/components/auth/AuthModal'
import { DashboardLayout } from '@/components/layout/DashboardLayout'
import { DashboardOverview } from '@/components/dashboard/DashboardOverview'
import { ExpensesPage } from '@/components/expenses/ExpensesPage'
import { AnalyticsDashboard } from '@/components/analytics/AnalyticsDashboard'
import { BudgetManager } from '@/components/budgets/BudgetManager'
import { ErrorToastContainer } from '@/components/ui/error-toast'

function App() {
  const auth = useAuth()
  const [activeTab, setActiveTab] = useState('dashboard')

  const userId = auth.user?.id || ''
  const { expenses, isLoading: expensesLoading, fetchExpenses, addExpense, deleteExpense, updateExpense } = useExpenses(userId)
  const { budgets, budgetStatuses, isLoading: budgetsLoading, fetchBudgets, updateBudgetStatuses, createBudget, updateBudget, deleteBudget } = useBudgets(userId)
  const analytics = useAnalytics({ expenses })

  // Fetch data when user logs in
  useEffect(() => {
    if (userId) {
      fetchExpenses()
      fetchBudgets()
    }
  }, [userId, fetchExpenses, fetchBudgets])

  // Update budget statuses when data changes
  useEffect(() => {
    if (expenses.length > 0 && budgets.length > 0) {
      updateBudgetStatuses(expenses)
    }
  }, [expenses, budgets, updateBudgetStatuses])

  // Loading
  if (auth.isLoading) {
    return (
      <div className="h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  // Not authenticated
  if (!auth.isAuthenticated) {
    return (
      <>
        <ErrorToastContainer />
        <Toaster position="top-center" toastOptions={{ className: 'bg-card border border-border text-foreground', duration: 3000 }} />
        <LandingPage onLogin={auth.login} />
        <AuthModal
          isOpen={auth.showLoginModal}
          onClose={auth.closeModal}
          mode={auth.loginMode}
          onModeChange={auth.setLoginMode}
          onLogin={auth.handleLogin}
          onSignup={auth.handleSignup}
        />
      </>
    )
  }

  // Render page content
  const renderPage = () => {
    const isLoading = expensesLoading || budgetsLoading

    switch (activeTab) {
      case 'dashboard':
        return (
          <div className="p-6 max-w-6xl mx-auto space-y-6">
            <div>
              <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
              <p className="text-muted-foreground">Overview of your financial activity</p>
            </div>
            <DashboardOverview expenses={expenses} budgetStatuses={budgetStatuses} isLoading={isLoading} />
          </div>
        )

      case 'expenses':
        return (
          <ExpensesPage
            expenses={expenses}
            isLoading={expensesLoading}
            onAddExpense={addExpense}
            onDeleteExpense={deleteExpense}
            onUpdateExpense={updateExpense}
            onFetchExpenses={fetchExpenses}
          />
        )

      case 'budgets':
        return (
          <div className="p-6 max-w-4xl mx-auto">
            <BudgetManager
              budgets={budgets}
              budgetStatuses={budgetStatuses}
              onCreateBudget={createBudget}
              onUpdateBudget={updateBudget}
              onDeleteBudget={deleteBudget}
              isLoading={budgetsLoading}
            />
          </div>
        )

      case 'analytics':
        return (
          <div className="p-6 max-w-6xl mx-auto">
            <AnalyticsDashboard analytics={analytics} isLoading={expensesLoading} />
          </div>
        )

      default:
        return null
    }
  }

  return (
    <>
      <ErrorToastContainer />
      <Toaster position="top-center" toastOptions={{ className: 'bg-card border border-border text-foreground', duration: 3000 }} />
      <DashboardLayout
        activeTab={activeTab}
        onTabChange={setActiveTab}
        onLogout={auth.logout}
        userName={auth.user?.displayName || auth.user?.email}
      >
        {renderPage()}
      </DashboardLayout>
    </>
  )
}

export default App
