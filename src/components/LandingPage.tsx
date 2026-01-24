import { Sparkles, Zap, Shield, TrendingUp, MessageSquare, PieChart, ArrowRight } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface LandingPageProps {
  onLogin: () => void
}

const features = [
  {
    icon: MessageSquare,
    title: 'Natural Language Input',
    description: 'Just type "coffee at Starbucks $5" and our AI handles the rest. No forms, no friction.',
  },
  {
    icon: Zap,
    title: 'Instant Categorization',
    description: 'AI automatically categorizes every expense. It learns your spending patterns over time.',
  },
  {
    icon: PieChart,
    title: 'Smart Analytics',
    description: 'See where your money goes with beautiful visualizations and actionable insights.',
  },
  {
    icon: TrendingUp,
    title: 'Budget Intelligence',
    description: 'Set budgets by category and get alerts before you overspend. Stay in control.',
  },
  {
    icon: Shield,
    title: 'Bank-Level Security',
    description: 'Your financial data is encrypted and secure. We never sell your information.',
  },
]

export function LandingPage({ onLogin }: LandingPageProps) {
  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <header className="border-b border-border/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
                <Sparkles className="w-4 h-4 text-primary-foreground" />
              </div>
              <span className="font-semibold text-lg tracking-tight">fstat</span>
            </div>
            <Button onClick={onLogin}>
              Get Started
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </div>
        </div>
      </header>

      <main>
        {/* Hero */}
        <section className="relative overflow-hidden">
          {/* Subtle grid pattern */}
          <div className="absolute inset-0 bg-[linear-gradient(to_right,hsl(var(--border)/0.5)_1px,transparent_1px),linear-gradient(to_bottom,hsl(var(--border)/0.5)_1px,transparent_1px)] bg-[size:4rem_4rem]" />
          <div className="absolute inset-0 bg-gradient-to-b from-background via-transparent to-background" />
          
          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 sm:py-32">
            <div className="max-w-3xl mx-auto text-center">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-secondary text-secondary-foreground text-sm font-medium mb-6">
                <Sparkles className="w-3.5 h-3.5" />
                AI-Powered Finance Tracking
              </div>
              
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-foreground mb-6">
                Track expenses with{' '}
                <span className="relative">
                  natural language
                  <svg className="absolute -bottom-1 left-0 w-full" viewBox="0 0 300 12" fill="none">
                    <path d="M2 10C50 4 100 2 150 2C200 2 250 4 298 10" stroke="currentColor" strokeWidth="3" strokeLinecap="round" className="text-primary/30" />
                  </svg>
                </span>
              </h1>
              
              <p className="text-lg sm:text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
                Stop filling out boring forms. Just tell fstat what you spent, and our AI handles categorization, analysis, and budget tracking automatically.
              </p>
              
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <Button size="lg" onClick={onLogin} className="w-full sm:w-auto">
                  Start Tracking Free
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
                <p className="text-sm text-muted-foreground">
                  No credit card required
                </p>
              </div>
            </div>

            {/* Demo Input */}
            <div className="mt-16 max-w-2xl mx-auto">
              <div className="relative bg-card border border-border rounded-xl shadow-lg p-1">
                <div className="flex items-center gap-3 bg-muted/50 rounded-lg px-4 py-3">
                  <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                  <span className="text-muted-foreground">
                    Try: "Spent $12.50 on lunch at Chipotle yesterday"
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Features */}
        <section className="py-24 bg-muted/30">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight mb-4">
                Everything you need to master your finances
              </h2>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                Powered by advanced AI, fstat makes expense tracking effortless and insightful.
              </p>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {features.map((feature, index) => {
                const Icon = feature.icon
                return (
                  <div 
                    key={index}
                    className="group bg-card border border-border rounded-xl p-6 hover:shadow-lg hover:border-border/80 transition-all duration-200"
                  >
                    <div className="w-10 h-10 rounded-lg bg-secondary flex items-center justify-center mb-4 group-hover:bg-primary/10 transition-colors">
                      <Icon className="w-5 h-5 text-foreground" />
                    </div>
                    <h3 className="font-semibold text-lg mb-2">{feature.title}</h3>
                    <p className="text-muted-foreground text-sm leading-relaxed">
                      {feature.description}
                    </p>
                  </div>
                )
              })}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="py-24">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="relative bg-primary rounded-2xl overflow-hidden">
              <div className="absolute inset-0 bg-[linear-gradient(to_right,hsl(var(--primary-foreground)/0.03)_1px,transparent_1px),linear-gradient(to_bottom,hsl(var(--primary-foreground)/0.03)_1px,transparent_1px)] bg-[size:2rem_2rem]" />
              
              <div className="relative px-8 py-16 sm:px-16 text-center">
                <h2 className="text-3xl sm:text-4xl font-bold text-primary-foreground mb-4">
                  Ready to take control of your finances?
                </h2>
                <p className="text-primary-foreground/80 text-lg mb-8 max-w-2xl mx-auto">
                  Join thousands of users who've simplified their expense tracking with AI.
                </p>
                <Button 
                  size="lg" 
                  variant="secondary"
                  onClick={onLogin}
                  className="bg-primary-foreground text-primary hover:bg-primary-foreground/90"
                >
                  Get Started for Free
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-border py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-md bg-primary flex items-center justify-center">
                <Sparkles className="w-3 h-3 text-primary-foreground" />
              </div>
              <span className="text-sm text-muted-foreground">
                fstat © {new Date().getFullYear()}
              </span>
            </div>
            <p className="text-sm text-muted-foreground">
              Built with AI for smarter financial decisions
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}
