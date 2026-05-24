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
  const [loading, setLoading] = useState(false)

  const fetchUser = useCallback(async () => {
    try {
      const res = await api.get('/auth/me')
      setUser(res.data.data)
    } catch {}
  }, [])

  useEffect(() => { fetchUser() }, [fetchUser])

  const login = useCallback(async () => {}, [])
  const register = useCallback(async () => {}, [])
  const logout = useCallback(() => {}, [])
  const updateProfile = useCallback(async (data) => {
    const res = await api.put('/auth/profile', data)
    setUser(prev => ({ ...prev, ...res.data.data }))
    return res.data
  }, [])
  const updatePassword = useCallback(async (currentPassword, newPassword) => {
    const res = await api.put('/auth/password', { currentPassword, newPassword })
    return res.data
  }, [])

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
