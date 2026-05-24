import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const s = {
  heading: {
    fontSize: 24,
    fontWeight: 800,
    color: '#111827',
    marginBottom: 4,
    display: 'flex',
    alignItems: 'center',
    gap: 8,
  },
  subtitle: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 28,
  },
  inputGroup: {
    position: 'relative',
    marginBottom: 16,
  },
  inputIcon: {
    position: 'absolute',
    left: 14,
    top: '50%',
    transform: 'translateY(-50%)',
    fontSize: 16,
    pointerEvents: 'none',
  },
  input: {
    width: '100%',
    padding: '12px 14px 12px 44px',
    border: '1px solid #E5E7EB',
    borderRadius: 10,
    fontSize: 14,
    background: '#F9FAFB',
    color: '#111827',
    outline: 'none',
    transition: 'all 0.2s ease',
    boxSizing: 'border-box',
  },
  inputFocused: {
    borderColor: '#4F46E5',
    boxShadow: '0 0 0 3px rgba(79,70,229,0.1)',
    background: '#fff',
  },
  passwordToggle: {
    position: 'absolute',
    right: 14,
    top: '50%',
    transform: 'translateY(-50%)',
    cursor: 'pointer',
    fontSize: 14,
    color: '#9CA3AF',
    background: 'none',
    border: 'none',
    padding: 4,
  },
  forgotLink: {
    textAlign: 'right',
    marginBottom: 20,
  },
  forgotLinkA: {
    fontSize: 13,
    color: '#4F46E5',
    fontWeight: 600,
    textDecoration: 'none',
  },
  submitBtn: (loading) => ({
    width: '100%',
    padding: '14px 24px',
    background: loading ? '#818CF8' : 'linear-gradient(135deg, #4F46E5, #3730A3)',
    color: '#fff',
    border: 'none',
    borderRadius: 10,
    fontSize: 15,
    fontWeight: 700,
    cursor: loading ? 'not-allowed' : 'pointer',
    transition: 'all 0.3s ease',
    boxShadow: loading ? 'none' : '0 4px 14px rgba(79,70,229,0.4)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  }),
  divider: {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    margin: '24px 0',
    color: '#9CA3AF',
    fontSize: 13,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    background: '#E5E7EB',
  },
  signupLink: {
    textAlign: 'center',
    fontSize: 14,
    color: '#6B7280',
  },
  signupLinkA: {
    color: '#4F46E5',
    fontWeight: 700,
    textDecoration: 'none',
  },
  errorAlert: {
    background: '#FEF2F2',
    border: '1px solid #FECACA',
    borderRadius: 10,
    padding: '12px 16px',
    marginBottom: 16,
    fontSize: 13,
    color: '#991B1B',
    display: 'flex',
    alignItems: 'center',
    gap: 8,
  },
  spinner: {
    width: 18,
    height: 18,
    border: '2px solid rgba(255,255,255,0.3)',
    borderTop: '2px solid #fff',
    borderRadius: '50%',
    animation: 'spin 0.7s linear infinite',
  },
}

export default function Login() {
  const { login, user } = useAuth()
  const navigate = useNavigate()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [focusedField, setFocusedField] = useState(null)

  useEffect(() => {
    if (user) navigate('/dashboard', { replace: true })
  }, [user, navigate])

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!email.trim() || !password.trim()) {
      setError('Please fill in all fields')
      return
    }
    setError(null)
    setLoading(true)
    try {
      await login(email, password)
    } catch (err) {
      setError(err.response?.data?.message || err.response?.data?.error || 'Invalid email or password')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <h1 style={s.heading}><span role="img" aria-label="wave">👋</span> Welcome back</h1>
      <p style={s.subtitle}>Sign in to your account</p>

      {error && (
        <div style={s.errorAlert}>
          <span>❌</span> {error}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div style={s.inputGroup}>
          <span style={s.inputIcon}>📧</span>
          <input
            type="email"
            placeholder="Email address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            onFocus={() => setFocusedField('email')}
            onBlur={() => setFocusedField(null)}
            style={{
              ...s.input,
              ...(focusedField === 'email' ? s.inputFocused : {}),
            }}
            autoComplete="email"
          />
        </div>

        <div style={s.inputGroup}>
          <span style={s.inputIcon}>🔒</span>
          <input
            type={showPassword ? 'text' : 'password'}
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onFocus={() => setFocusedField('password')}
            onBlur={() => setFocusedField(null)}
            style={{
              ...s.input,
              ...(focusedField === 'password' ? s.inputFocused : {}),
            }}
            autoComplete="current-password"
          />
          <button
            type="button"
            style={s.passwordToggle}
            onClick={() => setShowPassword(!showPassword)}
            tabIndex={-1}
          >
            {showPassword ? '🙈' : '👁️'}
          </button>
        </div>

        <div style={s.forgotLink}>
          <Link to="/forgot-password" style={s.forgotLinkA}>Forgot password?</Link>
        </div>

        <button type="submit" style={s.submitBtn(loading)} disabled={loading}>
          {loading && <div style={s.spinner} />}
          {loading ? 'Signing in...' : 'Sign In'}
        </button>
      </form>

      <div style={s.divider}>
        <span style={s.dividerLine} />
        <span>or</span>
        <span style={s.dividerLine} />
      </div>

      <p style={s.signupLink}>
        Don&apos;t have an account?{' '}
        <Link to="/register" style={s.signupLinkA}>Sign up</Link>
      </p>
    </div>
  )
}
