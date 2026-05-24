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
  select: {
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
    appearance: 'none',
    cursor: 'pointer',
  },
  inputFocused: {
    borderColor: '#4F46E5',
    boxShadow: '0 0 0 3px rgba(79,70,229,0.1)',
    background: '#fff',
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
    marginTop: 4,
  }),
  loginLink: {
    textAlign: 'center',
    marginTop: 24,
    fontSize: 14,
    color: '#6B7280',
  },
  loginLinkA: {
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
  fieldError: {
    fontSize: 12,
    color: '#DC2626',
    marginTop: 4,
    paddingLeft: 4,
  },
  spinner: {
    width: 18,
    height: 18,
    border: '2px solid rgba(255,255,255,0.3)',
    borderTop: '2px solid #fff',
    borderRadius: '50%',
    animation: 'spin 0.7s linear infinite',
  },
  selectArrow: {
    position: 'absolute',
    right: 14,
    top: '50%',
    transform: 'translateY(-50%)',
    fontSize: 12,
    color: '#9CA3AF',
    pointerEvents: 'none',
  },
}

const roleOptions = [
  { value: 'freelancer', label: 'Freelancer', icon: '🧑‍💻' },
  { value: 'team', label: 'Team Member', icon: '👥' },
  { value: 'client', label: 'Client', icon: '🤝' },
]

export default function Register() {
  const { register, user } = useAuth()
  const navigate = useNavigate()

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [role, setRole] = useState('freelancer')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [fieldErrors, setFieldErrors] = useState({})
  const [focusedField, setFocusedField] = useState(null)

  useEffect(() => {
    if (user) navigate('/dashboard', { replace: true })
  }, [user, navigate])

  const validate = () => {
    const errors = {}
    if (!name.trim()) errors.name = 'Name is required'
    if (!email.trim()) errors.email = 'Email is required'
    else if (!/\S+@\S+\.\S+/.test(email)) errors.email = 'Invalid email format'
    if (!password) errors.password = 'Password is required'
    else if (password.length < 6) errors.password = 'Must be at least 6 characters'
    if (!confirmPassword) errors.confirmPassword = 'Please confirm your password'
    else if (password !== confirmPassword) errors.confirmPassword = 'Passwords do not match'
    setFieldErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError(null)
    if (!validate()) return

    setLoading(true)
    try {
      await register(name, email, password, role)
    } catch (err) {
      setError(err.response?.data?.message || err.response?.data?.error || 'Registration failed')
    } finally {
      setLoading(false)
    }
  }

  const selectedRole = roleOptions.find((r) => r.value === role)

  return (
    <div>
      <h1 style={s.heading}><span role="img" aria-label="rocket">🚀</span> Create Account</h1>
      <p style={s.subtitle}>Join Freelancer Tracker today</p>

      {error && (
        <div style={s.errorAlert}>
          <span>❌</span> {error}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div style={s.inputGroup}>
          <span style={s.inputIcon}>👤</span>
          <input
            type="text"
            placeholder="Full name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            onFocus={() => setFocusedField('name')}
            onBlur={() => setFocusedField(null)}
            style={{
              ...s.input,
              ...(focusedField === 'name' ? s.inputFocused : {}),
            }}
            autoComplete="name"
          />
          {fieldErrors.name && <div style={s.fieldError}>{fieldErrors.name}</div>}
        </div>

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
          {fieldErrors.email && <div style={s.fieldError}>{fieldErrors.email}</div>}
        </div>

        <div style={s.inputGroup}>
          <span style={s.inputIcon}>🔒</span>
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onFocus={() => setFocusedField('password')}
            onBlur={() => setFocusedField(null)}
            style={{
              ...s.input,
              ...(focusedField === 'password' ? s.inputFocused : {}),
            }}
            autoComplete="new-password"
          />
          {fieldErrors.password && <div style={s.fieldError}>{fieldErrors.password}</div>}
        </div>

        <div style={s.inputGroup}>
          <span style={s.inputIcon}>🔐</span>
          <input
            type="password"
            placeholder="Confirm password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            onFocus={() => setFocusedField('confirmPassword')}
            onBlur={() => setFocusedField(null)}
            style={{
              ...s.input,
              ...(focusedField === 'confirmPassword' ? s.inputFocused : {}),
            }}
            autoComplete="new-password"
          />
          {fieldErrors.confirmPassword && <div style={s.fieldError}>{fieldErrors.confirmPassword}</div>}
        </div>

        <div style={s.inputGroup}>
          <span style={s.inputIcon}>{selectedRole ? selectedRole.icon : '👤'}</span>
          <select
            value={role}
            onChange={(e) => setRole(e.target.value)}
            onFocus={() => setFocusedField('role')}
            onBlur={() => setFocusedField(null)}
            style={{
              ...s.select,
              ...(focusedField === 'role' ? s.inputFocused : {}),
            }}
          >
            {roleOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.icon} {opt.label}
              </option>
            ))}
          </select>
          <span style={s.selectArrow}>▼</span>
        </div>

        <button type="submit" style={s.submitBtn(loading)} disabled={loading}>
          {loading && <div style={s.spinner} />}
          {loading ? 'Creating account...' : 'Create Account'}
        </button>
      </form>

      <p style={s.loginLink}>
        Already have an account?{' '}
        <Link to="/login" style={s.loginLinkA}>Sign in</Link>
      </p>
    </div>
  )
}
