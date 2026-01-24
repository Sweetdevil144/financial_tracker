import { useEffect, useState } from 'react'
import { X, AlertCircle } from 'lucide-react'

interface Toast {
  id: number
  message: string
  visible: boolean
}

let toastId = 0
let addToastFn: ((message: string) => void) | null = null

export function showErrorToast(message: string) {
  addToastFn?.(message)
}

export function ErrorToastContainer() {
  const [toasts, setToasts] = useState<Toast[]>([])

  useEffect(() => {
    addToastFn = (message: string) => {
      const id = ++toastId
      setToasts(prev => [...prev, { id, message, visible: true }])

      // Start exit after 5s
      setTimeout(() => {
        setToasts(prev => prev.map(t => t.id === id ? { ...t, visible: false } : t))
      }, 5000)

      // Remove after animation
      setTimeout(() => {
        setToasts(prev => prev.filter(t => t.id !== id))
      }, 5300)
    }

    return () => { addToastFn = null }
  }, [])

  const dismiss = (id: number) => {
    setToasts(prev => prev.map(t => t.id === id ? { ...t, visible: false } : t))
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id))
    }, 300)
  }

  if (toasts.length === 0) return null

  return (
    <div className="fixed top-4 right-4 z-50 flex flex-col gap-2">
      {toasts.map(toast => (
        <div
          key={toast.id}
          className={`flex items-center gap-3 px-4 py-3 bg-destructive text-destructive-foreground rounded-lg shadow-lg max-w-sm transition-all duration-300 ${
            toast.visible ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-2'
          }`}
        >
          <AlertCircle className="w-5 h-5 shrink-0" />
          <p className="text-sm font-medium flex-1">{toast.message}</p>
          <button onClick={() => dismiss(toast.id)} className="p-1 hover:bg-white/20 rounded">
            <X className="w-4 h-4" />
          </button>
        </div>
      ))}
    </div>
  )
}
