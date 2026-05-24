import { useState, useRef, useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useTheme } from '../../context/ThemeContext'
import { getInitials, formatDate } from '../../utils/helpers'
import axios from '../../utils/axios'

const navItems = [
  { path: '/dashboard', label: 'Dashboard' },
  { path: '/clients', label: 'Clients' },
  { path: '/projects', label: 'Projects' },
  { path: '/tasks', label: 'Tasks' },
  { path: '/calendar', label: 'Calendar' },
  { path: '/invoices', label: 'Invoices' },
  { path: '/files', label: 'Files' },
  { path: '/time-tracking', label: 'Time Tracking' },
  { path: '/reports', label: 'Reports' },
  { path: '/settings', label: 'Settings' },
]

function getPageTitle(pathname) {
  const item = navItems.find((i) => i.path === pathname)
  return item ? item.label : ''
}

const s = {
  navbar: (dark) => ({
    position: 'fixed',
    top: 0,
    left: 'var(--sidebar-width)',
    right: 0,
    height: 'var(--navbar-height)',
    background: dark ? '#1F2937' : '#fff',
    borderBottom: `1px solid ${dark ? '#374151' : '#E5E7EB'}`,
    boxShadow: dark
      ? '0 2px 8px rgba(0,0,0,0.2)'
      : '0 2px 8px rgba(0,0,0,0.06)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '0 24px',
    zIndex: 100,
    transition: 'left 0.3s ease, background 0.2s ease',
  }),
  left: {
    display: 'flex',
    alignItems: 'center',
    gap: 16,
  },
  hamburger: (isMobile) => ({
    display: isMobile ? 'flex' : 'none',
    fontSize: 22,
    color: 'var(--text-primary)',
    cursor: 'pointer',
    padding: 4,
    background: 'none',
    border: 'none',
    alignItems: 'center',
    justifyContent: 'center',
  }),
  pageTitle: {
    fontSize: 18,
    fontWeight: 600,
    color: 'var(--text-primary)',
  },
  right: {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
  },
  searchBox: (dark) => ({
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    padding: '0 14px',
    height: 38,
    borderRadius: 10,
    background: dark ? '#374151' : '#F3F4F6',
    border: `1px solid ${dark ? '#4B5563' : 'transparent'}`,
    transition: 'all 0.2s ease',
    width: 220,
  }),
  searchInput: {
    border: 'none',
    background: 'transparent',
    outline: 'none',
    fontSize: 13,
    color: 'var(--text-primary)',
    width: '100%',
  },
  iconBtn: {
    width: 38,
    height: 38,
    borderRadius: 10,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    fontSize: 18,
    color: 'var(--text-secondary)',
    transition: 'all 0.2s ease',
    position: 'relative',
    background: 'none',
    border: 'none',
  },
  badge: {
    position: 'absolute',
    top: 2,
    right: 2,
    width: 18,
    height: 18,
    borderRadius: '50%',
    background: '#EF4444',
    color: '#fff',
    fontSize: 10,
    fontWeight: 700,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0 2px 6px rgba(239,68,68,0.4)',
  },
  avatar: (dark) => ({
    width: 38,
    height: 38,
    borderRadius: 10,
    background: 'linear-gradient(135deg, #4F46E5, #818CF8)',
    color: '#fff',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: 14,
    fontWeight: 700,
    cursor: 'pointer',
    boxShadow: '0 2px 8px rgba(79,70,229,0.3)',
    transition: 'all 0.2s ease',
    border: 'none',
    position: 'relative',
  }),
  dropdown: (dark) => ({
    position: 'absolute',
    top: 'calc(100% + 8px)',
    right: 0,
    width: 260,
    background: dark ? '#1F2937' : '#fff',
    borderRadius: 12,
    boxShadow: dark
      ? '0 10px 40px rgba(0,0,0,0.4)'
      : '0 10px 40px rgba(0,0,0,0.12)',
    border: `1px solid ${dark ? '#374151' : '#E5E7EB'}`,
    zIndex: 300,
    animation: 'fadeIn 0.15s ease',
    overflow: 'hidden',
  }),
  dropdownHeader: {
    padding: '16px 20px',
    display: 'flex',
    alignItems: 'center',
    gap: 14,
    borderBottom: '1px solid var(--border-color)',
  },
  dropdownAvatar: {
    width: 44,
    height: 44,
    borderRadius: 12,
    background: 'linear-gradient(135deg, #4F46E5, #818CF8)',
    color: '#fff',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: 16,
    fontWeight: 700,
    flexShrink: 0,
  },
  dropdownUserInfo: {
    flex: 1,
    minWidth: 0,
  },
  dropdownName: {
    fontSize: 14,
    fontWeight: 600,
    color: 'var(--text-primary)',
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
  },
  dropdownEmail: {
    fontSize: 12,
    color: 'var(--text-muted)',
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
  },
  roleBadge: (role) => ({
    display: 'inline-block',
    padding: '2px 10px',
    borderRadius: 20,
    fontSize: 11,
    fontWeight: 600,
    textTransform: 'capitalize',
    background:
      role === 'admin'
        ? '#FEE2E2'
        : role === 'freelancer'
          ? '#DBEAFE'
          : role === 'client'
            ? '#D1FAE5'
            : '#F3F4F6',
    color:
      role === 'admin'
        ? '#DC2626'
        : role === 'freelancer'
          ? '#2563EB'
          : role === 'client'
            ? '#059669'
            : '#6B7280',
  }),
  dropdownItem: {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    padding: '12px 20px',
    fontSize: 14,
    color: 'var(--text-secondary)',
    cursor: 'pointer',
    transition: 'background 0.15s ease',
    textDecoration: 'none',
    border: 'none',
    background: 'none',
    width: '100%',
    textAlign: 'left',
  },
  dropdownDivider: {
    height: 1,
    background: 'var(--border-color)',
  },
  logoutBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    padding: '12px 20px',
    fontSize: 14,
    color: '#EF4444',
    cursor: 'pointer',
    transition: 'background 0.15s ease',
    border: 'none',
    background: 'none',
    width: '100%',
    textAlign: 'left',
  },
  notifDropdown: (dark) => ({
    position: 'absolute',
    top: 'calc(100% + 8px)',
    right: 0,
    width: 320,
    background: dark ? '#1F2937' : '#fff',
    borderRadius: 12,
    boxShadow: dark
      ? '0 10px 40px rgba(0,0,0,0.4)'
      : '0 10px 40px rgba(0,0,0,0.12)',
    border: `1px solid ${dark ? '#374151' : '#E5E7EB'}`,
    zIndex: 300,
    animation: 'fadeIn 0.15s ease',
    overflow: 'hidden',
  }),
  notifHeader: {
    padding: '12px 16px',
    borderBottom: '1px solid var(--border-color)',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    fontSize: 14,
    fontWeight: 600,
    color: 'var(--text-primary)',
  },
}

export default function Navbar({ isMobile, sidebarCollapsed, onToggleSidebar }) {
  const { user, logout } = useAuth()
  const { isDark: darkMode, toggleTheme } = useTheme()
  const location = useLocation()
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const dropdownRef = useRef(null)
  const [notifOpen, setNotifOpen] = useState(false)
  const [notifications, setNotifications] = useState([])
  const [notifLoading, setNotifLoading] = useState(false)
  const notifRef = useRef(null)

  useEffect(() => {
    function handleClick(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  useEffect(() => {
    function handleClick(e) {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotifOpen(false)
      }
    }
    if (notifOpen) {
      document.addEventListener('mousedown', handleClick)
      return () => document.removeEventListener('mousedown', handleClick)
    }
  }, [notifOpen])

  useEffect(() => {
    setNotifLoading(true)
    axios.get('/api/activities', { params: { limit: 5 } })
      .then(res => {
        const d = res.data.data || res.data
        setNotifications(Array.isArray(d) ? d : d?.data || [])
      })
      .catch(() => setNotifications([]))
      .finally(() => setNotifLoading(false))
  }, [])

  const pageTitle = getPageTitle(location.pathname)
  const initials = getInitials(user?.name || 'User')
  const role = user?.role || 'freelancer'
  const notifCount = notifications.length

  return (
    <>
      <style>{`
        .navbar-icon-btn:hover { background: var(--gray-100) !important; }
        .dark .navbar-icon-btn:hover { background: #374151 !important; }
        .navbar-dropdown-item:hover { background: var(--gray-50) !important; }
        .dark .navbar-dropdown-item:hover { background: #374151 !important; }
        .navbar-logout-btn:hover { background: #FEF2F2 !important; }
        .dark .navbar-logout-btn:hover { background: #7F1D1D33 !important; }

        .navbar-search:focus-within {
          border-color: #4F46E5 !important;
          box-shadow: 0 0 0 3px rgba(79,70,229,0.1) !important;
          background: var(--bg-secondary) !important;
        }
      `}</style>

      <nav
        style={{
          ...s.navbar(darkMode),
          left: isMobile ? 0 : sidebarCollapsed ? 70 : 'var(--sidebar-width)',
        }}
        className="navbar"
      >
        <div style={s.left}>
          <button
            style={s.hamburger(isMobile)}
            className="navbar-hamburger"
            onClick={onToggleSidebar}
            aria-label="Toggle sidebar"
          >
            <span role="img" aria-label="menu">☰</span>
          </button>
          {pageTitle && <span style={s.pageTitle}>{pageTitle}</span>}
        </div>

        <div style={s.right}>
          {/* Search */}
          <div style={s.searchBox(darkMode)} className="navbar-search hide-sm">
            <span role="img" aria-label="search" style={{ fontSize: 14, color: 'var(--text-muted)' }}>🔍</span>
            <input
              style={s.searchInput}
              type="text"
              placeholder="Search anything..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          {/* Theme toggle */}
          <button
            style={s.iconBtn}
            className="navbar-icon-btn"
            onClick={toggleTheme}
            title={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {darkMode ? <span role="img" aria-label="sun">☀️</span> : <span role="img" aria-label="moon">🌙</span>}
          </button>

          {/* Notifications */}
          <div style={{ position: 'relative' }} ref={notifRef}>
            <button
              style={s.iconBtn}
              className="navbar-icon-btn"
              onClick={() => setNotifOpen(!notifOpen)}
              title="Notifications"
            >
              <span role="img" aria-label="notifications">🔔</span>
              {notifCount > 0 && <span style={s.badge}>{notifCount > 9 ? '9+' : notifCount}</span>}
            </button>

            {notifOpen && (
              <div style={s.notifDropdown(darkMode)}>
                <div style={s.notifHeader}>
                  <span>🔔 Notifications</span>
                  <Link to="/dashboard" style={{ fontSize: 12, color: 'var(--primary)', textDecoration: 'none' }} onClick={() => setNotifOpen(false)}>View All</Link>
                </div>
                <div style={{ maxHeight: 320, overflowY: 'auto' }}>
                  {notifLoading ? (
                    <div style={{ padding: 20, textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>Loading...</div>
                  ) : notifications.length === 0 ? (
                    <div style={{ padding: 20, textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>No new notifications</div>
                  ) : notifications.map((n, i) => {
                    const emojis = { create: '📝', update: '✏️', delete: '🗑️' }
                    return (
                      <div key={n._id || i} style={{
                        padding: '12px 16px', borderBottom: i < notifications.length - 1 ? '1px solid var(--border-color)' : 'none',
                        cursor: 'pointer', transition: 'background 0.15s', fontSize: 13
                      }}
                        onMouseEnter={e => e.currentTarget.style.background = 'var(--gray-50)'}
                        onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                        onClick={() => setNotifOpen(false)}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <span>{emojis[n.action] || '📌'}</span>
                          <strong style={{ color: 'var(--text-primary)' }}>{n.user?.name || 'System'}</strong>
                          <span style={{ color: 'var(--text-muted)', marginLeft: 'auto', fontSize: 11 }}>
                            {formatDate(n.createdAt)}
                          </span>
                        </div>
                        <div style={{ color: 'var(--text-secondary)', marginTop: 2, marginLeft: 24 }}>
                          {n.action}d {n.resource}{n.details?.name ? ` — "${n.details.name}"` : ''}
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Profile */}
          <div style={{ position: 'relative' }} ref={dropdownRef}>
            <button
              style={s.avatar(darkMode)}
              onClick={() => setDropdownOpen(!dropdownOpen)}
              title={user?.name || 'User'}
              className="navbar-avatar"
            >
              {initials}
            </button>

            {dropdownOpen && (
              <div style={s.dropdown(darkMode)}>
                <div style={s.dropdownHeader}>
                  <div style={s.dropdownAvatar}>{initials}</div>
                  <div style={s.dropdownUserInfo}>
                    <div style={s.dropdownName}>{user?.name || 'User'}</div>
                    <div style={s.dropdownEmail}>{user?.email || 'user@example.com'}</div>
                    <div style={{ marginTop: 6 }}>
                      <span style={s.roleBadge(role)}>{role}</span>
                    </div>
                  </div>
                </div>

                <Link
                  to="/settings"
                  style={s.dropdownItem}
                  className="navbar-dropdown-item"
                  onClick={() => setDropdownOpen(false)}
                >
                  <span>⚙️</span> Settings
                </Link>

                <div style={s.dropdownDivider} />

                <button
                  style={s.logoutBtn}
                  className="navbar-logout-btn"
                  onClick={() => {
                    setDropdownOpen(false)
                    logout()
                  }}
                >
                  <span>🚪</span> Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </nav>
    </>
  )
}
