import { useState, useRef } from 'react'
import axios from '../utils/axios'
import { getInitials } from '../utils/helpers'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'
import ConfirmDialog from '../components/common/ConfirmDialog'
import { toast } from '../components/common/Toast'

const inputStyle = {
  width: '100%', padding: '10px 16px', border: '1px solid var(--border-color)',
  borderRadius: 'var(--border-radius)', fontSize: 14,
  background: 'var(--bg-secondary)', color: 'var(--text-primary)',
  transition: 'all 0.2s', outline: 'none'
}

const inputFocus = (e) => { e.currentTarget.style.borderColor = 'var(--primary)'; e.currentTarget.style.boxShadow = '0 0 0 3px rgba(79,70,229,0.1)' }
const inputBlur = (e) => { e.currentTarget.style.borderColor = 'var(--border-color)'; e.currentTarget.style.boxShadow = 'none' }

const labelStyle = { display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 6, color: 'var(--text-secondary)' }
const sectionTitle = (icon, text) => (
  <h2 style={{ fontSize: 18, fontWeight: 700, margin: '0 0 20px', display: 'flex', alignItems: 'center', gap: 10, color: 'var(--text-primary)' }}>
    <span>{icon}</span> {text}
  </h2>
)

const primaryBtn = (disabled) => ({
  padding: '10px 28px', border: 'none', borderRadius: 'var(--border-radius)', cursor: disabled ? 'not-allowed' : 'pointer',
  fontSize: 14, fontWeight: 600, color: '#fff', opacity: disabled ? 0.6 : 1,
  background: 'linear-gradient(135deg, #4F46E5, #3730A3)',
  boxShadow: '0 4px 14px rgba(79,70,229,0.35)', transition: 'all 0.2s',
  display: 'inline-flex', alignItems: 'center', gap: 8
})

export default function Settings() {
  const { user, updateProfile, updatePassword } = useAuth()
  const { theme, toggleTheme } = useTheme()
  const fileRef = useRef(null)

  const [profile, setProfile] = useState({ name: user?.name || '', email: user?.email || '', phone: user?.phone || '' })
  const [profileSaving, setProfileSaving] = useState(false)

  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' })
  const [passwordSaving, setPasswordSaving] = useState(false)
  const [passwordError, setPasswordError] = useState('')

  const [prefs, setPrefs] = useState({ notifications: true, language: 'en' })
  const [showDelete, setShowDelete] = useState(false)

  const handleProfileSave = async () => {
    if (!profile.name.trim()) { toast.error('Name is required'); return }
    setProfileSaving(true)
    try {
      await updateProfile(profile)
      toast.success('Profile updated successfully')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update profile')
    } finally {
      setProfileSaving(false)
    }
  }

  const handlePasswordSave = async () => {
    setPasswordError('')
    if (!passwords.currentPassword || !passwords.newPassword || !passwords.confirmPassword) {
      setPasswordError('All password fields are required')
      return
    }
    if (passwords.newPassword.length < 6) {
      setPasswordError('New password must be at least 6 characters')
      return
    }
    if (passwords.newPassword !== passwords.confirmPassword) {
      setPasswordError('New passwords do not match')
      return
    }
    setPasswordSaving(true)
    try {
      await updatePassword(passwords.currentPassword, passwords.newPassword)
      toast.success('Password updated successfully')
      setPasswords({ currentPassword: '', newPassword: '', confirmPassword: '' })
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update password')
    } finally {
      setPasswordSaving(false)
    }
  }

  const handleAvatarChange = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      const formData = new FormData()
      formData.append('avatar', file)
      const res = await axios.put('/auth/profile', formData, { headers: { 'Content-Type': 'multipart/form-data' } })
      if (res.data?.data?.avatar) setProfile(prev => ({ ...prev, avatar: res.data.data.avatar }))
      toast.success('Avatar updated')
    } catch {
      toast.error('Failed to update avatar')
    }
  }

  const handleDeleteAccount = async () => {
    try {
      await axios.delete('/auth/account')
      toast.success('Account deleted')
      setTimeout(() => { window.location.href = '/login' }, 1500)
    } catch {
      toast.error('Failed to delete account')
    }
  }

  return (
    <div style={{ padding: 24, maxWidth: 900, margin: '0 auto' }}>
      <h1 style={{
        fontSize: 28, fontWeight: 800,
        background: 'linear-gradient(135deg, #4F46E5, #7C3AED)',
        WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
        display: 'flex', alignItems: 'center', gap: 10, marginBottom: 32
      }}>
        ⚙️ Settings
      </h1>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
        <div className="card" style={{ padding: 28, background: 'var(--bg-card)', borderRadius: 'var(--border-radius-lg)', boxShadow: '0 4px 20px rgba(0,0,0,0.08)', border: '1px solid var(--border-color)' }}>
          {sectionTitle('👤', 'Profile')}
          <div style={{ display: 'flex', alignItems: 'center', gap: 24, marginBottom: 24, flexWrap: 'wrap' }}>
            <div style={{
              width: 80, height: 80, borderRadius: '50%',
              background: 'linear-gradient(135deg, #4F46E5, #7C3AED)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 32, fontWeight: 800, color: '#fff',
              boxShadow: '0 4px 14px rgba(79,70,229,0.35)',
              flexShrink: 0, position: 'relative', overflow: 'hidden'
            }}>
              {user?.avatar ? (
                <img src={user.avatar} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              ) : (
                getInitials(user?.name || 'User')
              )}
            </div>
            <div>
              <p style={{ margin: '0 0 4px', fontSize: 18, fontWeight: 700, color: 'var(--text-primary)' }}>{user?.name || 'User'}</p>
              <p style={{ margin: '0 0 8px', fontSize: 13, color: 'var(--text-muted)' }}>{user?.email}</p>
              <button
                onClick={() => fileRef.current?.click()}
                style={{
                  padding: '8px 16px', border: '1px solid var(--border-color)', borderRadius: 'var(--border-radius)',
                  background: 'var(--bg-card)', cursor: 'pointer', fontSize: 12, fontWeight: 600,
                  color: 'var(--text-primary)', transition: 'all 0.15s'
                }}
                onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--gray-100, #F3F4F6)' }}
                onMouseLeave={(e) => { e.currentTarget.style.background = 'var(--bg-card)' }}
              >
                📷 Change Photo
              </button>
              <input ref={fileRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handleAvatarChange} />
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 16 }}>
            <div>
              <label style={labelStyle}>Full Name</label>
              <input
                style={inputStyle}
                value={profile.name}
                onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                onFocus={inputFocus} onBlur={inputBlur}
                placeholder="Your full name"
              />
            </div>
            <div>
              <label style={labelStyle}>Email</label>
              <input
                style={inputStyle}
                value={profile.email}
                onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                onFocus={inputFocus} onBlur={inputBlur}
                placeholder="your@email.com"
              />
            </div>
            <div>
              <label style={labelStyle}>Phone</label>
              <input
                style={inputStyle}
                value={profile.phone}
                onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                onFocus={inputFocus} onBlur={inputBlur}
                placeholder="+1 (555) 000-0000"
              />
            </div>
          </div>
          <div style={{ marginTop: 20 }}>
            <button
              onClick={handleProfileSave}
              disabled={profileSaving}
              style={primaryBtn(profileSaving)}
              onMouseEnter={(e) => { if (!profileSaving) { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 6px 20px rgba(79,70,229,0.45)' } }}
              onMouseLeave={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 4px 14px rgba(79,70,229,0.35)' }}
            >
              {profileSaving ? '⏳' : '💾'} {profileSaving ? 'Saving...' : 'Save Profile'}
            </button>
          </div>
        </div>

        <div className="card" style={{ padding: 28, background: 'var(--bg-card)', borderRadius: 'var(--border-radius-lg)', boxShadow: '0 4px 20px rgba(0,0,0,0.08)', border: '1px solid var(--border-color)' }}>
          {sectionTitle('🔒', 'Password')}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
            <div>
              <label style={labelStyle}>Current Password</label>
              <input
                type="password" style={inputStyle}
                value={passwords.currentPassword}
                onChange={(e) => setPasswords({ ...passwords, currentPassword: e.target.value })}
                onFocus={inputFocus} onBlur={inputBlur}
                placeholder="Enter current password"
              />
            </div>
            <div>
              <label style={labelStyle}>New Password</label>
              <input
                type="password" style={inputStyle}
                value={passwords.newPassword}
                onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })}
                onFocus={inputFocus} onBlur={inputBlur}
                placeholder="Min 6 characters"
              />
            </div>
            <div>
              <label style={labelStyle}>Confirm New Password</label>
              <input
                type="password" style={inputStyle}
                value={passwords.confirmPassword}
                onChange={(e) => setPasswords({ ...passwords, confirmPassword: e.target.value })}
                onFocus={inputFocus} onBlur={inputBlur}
                placeholder="Repeat new password"
              />
            </div>
          </div>
          {passwordError && (
            <p style={{ margin: '12px 0 0', fontSize: 13, color: '#DC2626', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 6 }}>
              ❌ {passwordError}
            </p>
          )}
          <div style={{ marginTop: 20 }}>
            <button
              onClick={handlePasswordSave}
              disabled={passwordSaving}
              style={primaryBtn(passwordSaving)}
              onMouseEnter={(e) => { if (!passwordSaving) { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 6px 20px rgba(79,70,229,0.45)' } }}
              onMouseLeave={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 4px 14px rgba(79,70,229,0.35)' }}
            >
              {passwordSaving ? '⏳' : '🔑'} {passwordSaving ? 'Updating...' : 'Update Password'}
            </button>
          </div>
        </div>

        <div className="card" style={{ padding: 28, background: 'var(--bg-card)', borderRadius: 'var(--border-radius-lg)', boxShadow: '0 4px 20px rgba(0,0,0,0.08)', border: '1px solid var(--border-color)' }}>
          {sectionTitle('🎨', 'Preferences')}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 20px', background: 'var(--gray-50, #F9FAFB)', borderRadius: 12, border: '1px solid var(--border-color)' }}>
              <div>
                <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' }}>{theme === 'dark' ? '🌙 Dark Mode' : '☀️ Light Mode'}</span>
                <p style={{ margin: '4px 0 0', fontSize: 12, color: 'var(--text-muted)' }}>Toggle between light and dark theme</p>
              </div>
              <button
                onClick={toggleTheme}
                style={{
                  width: 56, height: 30, borderRadius: 999, border: 'none', cursor: 'pointer',
                  background: theme === 'dark' ? 'linear-gradient(135deg, #4F46E5, #7C3AED)' : '#D1D5DB',
                  position: 'relative', transition: 'background 0.3s', flexShrink: 0
                }}
              >
                <span style={{
                  position: 'absolute', top: 3, width: 24, height: 24, borderRadius: '50%',
                  background: '#fff', boxShadow: '0 2px 4px rgba(0,0,0,0.2)',
                  left: theme === 'dark' ? 29 : 3, transition: 'left 0.3s',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12
                }}>
                  {theme === 'dark' ? '🌙' : '☀️'}
                </span>
              </button>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 20px', background: 'var(--gray-50, #F9FAFB)', borderRadius: 12, border: '1px solid var(--border-color)' }}>
              <div>
                <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' }}>🔔 Email Notifications</span>
                <p style={{ margin: '4px 0 0', fontSize: 12, color: 'var(--text-muted)' }}>Receive notifications about project updates</p>
              </div>
              <button
                onClick={() => setPrefs({ ...prefs, notifications: !prefs.notifications })}
                style={{
                  width: 56, height: 30, borderRadius: 999, border: 'none', cursor: 'pointer',
                  background: prefs.notifications ? 'linear-gradient(135deg, #10B981, #059669)' : '#D1D5DB',
                  position: 'relative', transition: 'background 0.3s', flexShrink: 0
                }}
              >
                <span style={{
                  position: 'absolute', top: 3, width: 24, height: 24, borderRadius: '50%',
                  background: '#fff', boxShadow: '0 2px 4px rgba(0,0,0,0.2)',
                  left: prefs.notifications ? 29 : 3, transition: 'left 0.3s'
                }} />
              </button>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 20px', background: 'var(--gray-50, #F9FAFB)', borderRadius: 12, border: '1px solid var(--border-color)' }}>
              <div>
                <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' }}>🌐 Language</span>
                <p style={{ margin: '4px 0 0', fontSize: 12, color: 'var(--text-muted)' }}>Select your preferred language</p>
              </div>
              <select
                value={prefs.language}
                onChange={(e) => setPrefs({ ...prefs, language: e.target.value })}
                style={{
                  padding: '8px 16px', borderRadius: 'var(--border-radius)', border: '1px solid var(--border-color)',
                  background: 'var(--bg-card)', color: 'var(--text-primary)', fontSize: 14, fontWeight: 500, cursor: 'pointer'
                }}
              >
                <option value="en">🇺🇸 English</option>
                <option value="es">🇪🇸 Español</option>
                <option value="fr">🇫🇷 Français</option>
                <option value="de">🇩🇪 Deutsch</option>
              </select>
            </div>
          </div>
        </div>

        <div className="card" style={{
          padding: 28, borderRadius: 'var(--border-radius-lg)',
          border: '2px solid #FECACA', background: 'linear-gradient(135deg, #FEF2F2, #FEE2E2)'
        }}>
          {sectionTitle('⚠️', 'Danger Zone')}
          <p style={{ fontSize: 14, color: '#991B1B', margin: '0 0 16px', lineHeight: 1.6 }}>
            Once you delete your account, there is no going back. Please be certain.
          </p>
          <button
            onClick={() => setShowDelete(true)}
            style={{
              padding: '12px 28px', border: 'none', borderRadius: 'var(--border-radius)', cursor: 'pointer',
              fontSize: 14, fontWeight: 700, color: '#fff',
              background: 'linear-gradient(135deg, #EF4444, #DC2626)',
              boxShadow: '0 4px 14px rgba(239,68,68,0.35)',
              transition: 'all 0.2s', display: 'inline-flex', alignItems: 'center', gap: 8
            }}
            onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 6px 20px rgba(239,68,68,0.45)' }}
            onMouseLeave={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 4px 14px rgba(239,68,68,0.35)' }}
          >
            🗑️ Delete My Account
          </button>
        </div>
      </div>

      <ConfirmDialog
        isOpen={showDelete}
        onClose={() => setShowDelete(false)}
        onConfirm={handleDeleteAccount}
        title="Delete Account"
        message="Are you sure you want to permanently delete your account? This action cannot be undone. All your data will be lost."
        confirmText="Delete Forever"
        confirmClass="danger"
      />
    </div>
  )
}
