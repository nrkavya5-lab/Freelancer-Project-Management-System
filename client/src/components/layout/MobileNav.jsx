import { useState } from 'react'
import { NavLink } from 'react-router-dom'
import { useTheme } from '../../context/ThemeContext'

const mainLinks = [
  { path: '/dashboard', label: 'Dashboard', icon: '🖥️' },
  { path: '/clients', label: 'Clients', icon: '👥' },
  { path: '/projects', label: 'Projects', icon: '📁' },
  { path: '/tasks', label: 'Tasks', icon: '✅' },
]

const moreLinks = [
  { path: '/calendar', label: 'Calendar', icon: '📅' },
  { path: '/invoices', label: 'Invoices', icon: '💰' },
  { path: '/files', label: 'Files', icon: '📎' },
  { path: '/time-tracking', label: 'Time Tracking', icon: '⏱️' },
  { path: '/reports', label: 'Reports', icon: '📊' },
  { path: '/settings', label: 'Settings', icon: '⚙️' },
  { path: '/logout', label: 'Logout', icon: '🚪' },
]

const s = {
  nav: (dark) => ({
    position: 'fixed',
    bottom: 0,
    left: 0,
    right: 0,
    height: 60,
    background: dark ? '#1F2937' : '#fff',
    borderTop: `1px solid ${dark ? '#374151' : '#E5E7EB'}`,
    boxShadow: dark
      ? '0 -4px 20px rgba(0,0,0,0.3)'
      : '0 -4px 20px rgba(0,0,0,0.08)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-around',
    zIndex: 300,
    paddingBottom: 'env(safe-area-inset-bottom, 0px)',
    animation: 'slideUp 0.3s ease',
  }),
  link: (isActive) => ({
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: 2,
    padding: '6px 12px',
    borderRadius: 12,
    textDecoration: 'none',
    color: isActive ? '#4F46E5' : 'var(--text-muted)',
    fontSize: 10,
    fontWeight: isActive ? 600 : 400,
    transition: 'all 0.2s ease',
    position: 'relative',
    minWidth: 56,
  }),
  activeBar: {
    position: 'absolute',
    top: -1,
    left: '50%',
    transform: 'translateX(-50%)',
    width: 24,
    height: 3,
    borderRadius: '0 0 3px 3px',
    background: '#4F46E5',
  },
  icon: (isActive) => ({
    fontSize: 20,
    transition: 'transform 0.2s ease',
    transform: isActive ? 'scale(1.15)' : 'scale(1)',
  }),
  label: {
    fontSize: 10,
    whiteSpace: 'nowrap',
  },
  moreBtn: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: 2,
    padding: '6px 12px',
    borderRadius: 12,
    border: 'none',
    background: 'none',
    color: 'var(--text-muted)',
    fontSize: 10,
    cursor: 'pointer',
    minWidth: 56,
    transition: 'all 0.2s ease',
    fontFamily: 'inherit',
  },
  overlay: {
    position: 'fixed',
    inset: 0,
    background: 'rgba(0,0,0,0.5)',
    backdropFilter: 'blur(4px)',
    zIndex: 299,
    animation: 'fadeIn 0.2s ease',
  },
  moreMenu: (dark) => ({
    position: 'fixed',
    bottom: 70,
    left: '50%',
    transform: 'translateX(-50%)',
    width: 'calc(100% - 32px)',
    maxWidth: 360,
    background: dark ? '#1F2937' : '#fff',
    borderRadius: 16,
    boxShadow: dark
      ? '0 10px 40px rgba(0,0,0,0.4)'
      : '0 10px 40px rgba(0,0,0,0.12)',
    border: `1px solid ${dark ? '#374151' : '#E5E7EB'}`,
    zIndex: 300,
    padding: 8,
    animation: 'slideUp 0.2s ease',
  }),
  moreItem: (dark) => ({
    display: 'flex',
    alignItems: 'center',
    gap: 14,
    padding: '12px 16px',
    borderRadius: 10,
    textDecoration: 'none',
    color: 'var(--text-primary)',
    fontSize: 14,
    fontWeight: 500,
    transition: 'background 0.15s ease',
  }),
  moreItemIcon: {
    fontSize: 18,
    width: 24,
    textAlign: 'center',
  },
}

export default function MobileNav() {
  const { isDark: darkMode } = useTheme()
  const [moreOpen, setMoreOpen] = useState(false)

  return (
    <>
      <style>{`
        .mnav-link:hover { background: var(--gray-100) !important; }
        .dark .mnav-link:hover { background: #374151 !important; }
        .mnav-more-item:hover { background: var(--gray-50) !important; }
        .dark .mnav-more-item:hover { background: #374151 !important; }
        .mnav-more-btn:hover { background: var(--gray-100) !important; }
        .dark .mnav-more-btn:hover { background: #374151 !important; }
      `}</style>

      <nav style={s.nav(darkMode)} className="bottom-nav">
        {mainLinks.map(({ path, label, icon }) => (
          <NavLink
            key={path}
            to={path}
            style={({ isActive }) => s.link(isActive)}
            className="mnav-link"
          >
            {({ isActive }) => (
              <>
                {isActive && <div style={s.activeBar} />}
                <span style={s.icon(isActive)}>{icon}</span>
                <span style={s.label}>{label}</span>
              </>
            )}
          </NavLink>
        ))}

        <button
          style={s.moreBtn}
          className="mnav-more-btn"
          onClick={() => setMoreOpen(true)}
        >
          <span style={{ fontSize: 20 }}>⋯</span>
          <span style={s.label}>More</span>
        </button>
      </nav>

      {moreOpen && (
        <>
          <div
            style={s.overlay}
            onClick={() => setMoreOpen(false)}
            onKeyDown={(e) => e.key === 'Escape' && setMoreOpen(false)}
            role="presentation"
          />
          <div style={s.moreMenu(darkMode)}>
            {moreLinks.map(({ path, label, icon }) => {
              if (path === '/logout') {
                return (
                  <button
                    key={path}
                    onClick={() => {
                      setMoreOpen(false)
                      localStorage.removeItem('token')
                      localStorage.removeItem('user')
                      window.location.href = '/login'
                    }}
                    style={{ ...s.moreItem(darkMode), color: '#EF4444' }}
                    className="mnav-more-item"
                  >
                    <span style={s.moreItemIcon}>{icon}</span>
                    <span>{label}</span>
                  </button>
                )
              }
              return (
                <NavLink
                  key={path}
                  to={path}
                  onClick={() => setMoreOpen(false)}
                  style={({ isActive }) => ({
                    ...s.moreItem(darkMode),
                    ...(isActive ? { color: '#4F46E5', fontWeight: 600 } : {}),
                  })}
                  className="mnav-more-item"
                >
                  <span style={s.moreItemIcon}>{icon}</span>
                  <span>{label}</span>
                </NavLink>
              )
            })}
          </div>
        </>
      )}
    </>
  )
}
