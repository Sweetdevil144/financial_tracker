import { useState, useRef, useEffect } from 'react'
import { Send, Loader2, Sparkles } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface ExpenseInputProps {
  onSubmit: (text: string) => Promise<boolean>
  isLoading?: boolean
}

const EXAMPLES = [
  "Coffee at Starbucks $5.50",
  "Uber to airport $35",
  "Groceries at Costco $50",
]

export function ExpenseInput({ onSubmit, isLoading }: ExpenseInputProps) {
  const [input, setInput] = useState('')
  const inputRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    if (!isLoading) inputRef.current?.focus()
  }, [isLoading])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim() || isLoading) return

    const success = await onSubmit(input.trim())
    if (success) setInput('')
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSubmit(e)
    }
  }

  return (
    <div className="space-y-3">
      <form onSubmit={handleSubmit}>
        <div className="bg-card border rounded-xl overflow-hidden focus-within:border-primary/50 focus-within:ring-1 focus-within:ring-primary/20">
          <div className="flex items-center gap-2 px-4 py-2 border-b bg-muted/30">
            <Sparkles className="w-4 h-4 text-muted-foreground" />
            <span className="text-xs font-medium text-muted-foreground">AI-Powered Expense Entry</span>
          </div>
          <div className="flex items-end gap-2 p-3">
            <textarea
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Type your expense in natural language..."
              className="flex-1 min-h-[60px] max-h-[120px] resize-none bg-transparent text-sm placeholder:text-muted-foreground focus:outline-none"
              disabled={isLoading}
              rows={2}
            />
            <Button type="submit" size="icon" disabled={!input.trim() || isLoading}>
              {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            </Button>
          </div>
        </div>
      </form>

      <div className="flex items-center gap-2 flex-wrap">
        <span className="text-xs text-muted-foreground">Try:</span>
        {EXAMPLES.map((example, i) => (
          <button
            key={i}
            onClick={() => { setInput(example); inputRef.current?.focus() }}
            className="text-xs px-2 py-1 rounded-md bg-secondary hover:bg-secondary/80 text-secondary-foreground transition-colors"
          >
            {example}
          </button>
        ))}
      </div>
    </div>
  )
}
