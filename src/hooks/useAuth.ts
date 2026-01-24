import { useState, useEffect, useCallback } from 'react'
import { authApi } from '@/lib/api'

interface User {
  id: string
  email: string
  displayName?: string
}

interface AuthState {
  user: User | null
  isLoading: boolean
  isAuthenticated: boolean
}

const AUTH_STORAGE_KEY = 'auth_user'

export function useAuth() {
  const [authState, setAuthState] = useState<AuthState>({
    user: null,
    isLoading: true,
    isAuthenticated: false,
  })
  const [showLoginModal, setShowLoginModal] = useState(false)
  const [loginMode, setLoginMode] = useState<'login' | 'signup'>('login')

  // Check for existing auth on mount
  useEffect(() => {
    const storedUser = localStorage.getItem(AUTH_STORAGE_KEY)
    if (storedUser) {
      try {
        const user = JSON.parse(storedUser) as User
        setAuthState({
          user,
          isLoading: false,
          isAuthenticated: true,
        })
      } catch {
        localStorage.removeItem(AUTH_STORAGE_KEY)
        setAuthState({
          user: null,
          isLoading: false,
          isAuthenticated: false,
        })
      }
    } else {
      setAuthState({
        user: null,
        isLoading: false,
        isAuthenticated: false,
      })
    }
  }, [])

  const login = useCallback(() => {
    setLoginMode('login')
    setShowLoginModal(true)
  }, [])

  const openSignup = useCallback(() => {
    setLoginMode('signup')
    setShowLoginModal(true)
  }, [])

  const closeModal = useCallback(() => {
    setShowLoginModal(false)
  }, [])

  const handleLogin = useCallback(async (email: string, password: string): Promise<{ success: boolean; error?: string }> => {
    const { data, error } = await authApi.login(email, password)

    if (error || !data?.success) {
      return { success: false, error: error || data?.message || 'Login failed' }
    }

    const user: User = {
      id: data.user_id!,
      email,
      displayName: email.split('@')[0],
    }

    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user))
    setAuthState({
      user,
      isLoading: false,
      isAuthenticated: true,
    })
    setShowLoginModal(false)

    return { success: true }
  }, [])

  const handleSignup = useCallback(async (email: string, password: string, name: string): Promise<{ success: boolean; error?: string }> => {
    const { data, error } = await authApi.signup(email, password, name)

    if (error || !data?.success) {
      return { success: false, error: error || data?.message || 'Signup failed' }
    }

    const user: User = {
      id: data.user_id!,
      email,
      displayName: name,
    }

    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user))
    setAuthState({
      user,
      isLoading: false,
      isAuthenticated: true,
    })
    setShowLoginModal(false)

    return { success: true }
  }, [])

  const logout = useCallback(async () => {
    await authApi.logout()
    localStorage.removeItem(AUTH_STORAGE_KEY)
    setAuthState({
      user: null,
      isLoading: false,
      isAuthenticated: false,
    })
  }, [])

  return {
    ...authState,
    login,
    logout,
    openSignup,
    showLoginModal,
    closeModal,
    loginMode,
    setLoginMode,
    handleLogin,
    handleSignup,
  }
}
