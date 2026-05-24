import { createContext, useContext, useState, useCallback, useEffect } from 'react'
import api from '../utils/axios'

const AuthContext = createContext(null)

const DEFAULT_USER = {
  _id: '507f1f77bcf86cd799439011',
  name: 'Alex Freelancer',
  email: 'alex@example.com',
  role: 'freelancer'
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(DEFAULT_USER)
  const [token, setToken] = useState('dev-bypass-token')
  const [loading, setLoading] = useState(false)

  api.defaults.headers.common['Authorization'] = 'Bearer dev-bypass-token'

  const login = useCallback(async () => {}, [])
  const register = useCallback(async () => {}, [])
  const logout = useCallback(() => {}, [])
  const updateProfile = useCallback(async (data) => {
    setUser(prev => ({ ...prev, ...data }))
    return { success: true, data: { ...user, ...data } }
  }, [user])
  const updatePassword = useCallback(async () => ({ success: true }), [])

  return (
    <AuthContext.Provider value={{
      user, token, loading, error: null, isAuthenticated: true,
      login, register, logout, updateProfile, updatePassword
    }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}

export default AuthContext
