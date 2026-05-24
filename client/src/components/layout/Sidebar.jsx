import { NavLink } from 'react-router-dom'

const sidebarStyles = `
.sidebar-link:hover {
  background: rgba(255,255,255,0.12) !important;
  transform: translateX(4px);
  color: #fff !important;
}
.sidebar-link.active:hover {
  background: #fff !important;
  color: #4F46E5 !important;
  transform: none;
}
`

const navItems = [
  { path: '/dashboard', label: 'Dashboard', icon: '🖥️' },
  { path: '/clients', label: 'Clients', icon: '👥' },
  { path: '/projects', label: 'Projects', icon: '📁' },
  { path: '/tasks', label: 'Tasks', icon: '✅' },
  { path: '/calendar', label: 'Calendar', icon: '📅' },
  { path: '/invoices', label: 'Invoices', icon: '💰' },
  { path: '/files', label: 'Files', icon: '📎' },
  { path: '/time-tracking', label: 'Time Tracking', icon: '⏱️' },
  { path: '/reports', label: 'Reports', icon: '📊' },
  { path: '/settings', label: 'Settings', icon: '⚙️' },
]

const s = {
  sidebar: (collapsed) => ({
    width: collapsed ? 70 : 'var(--sidebar-width)',
    background: 'linear-gradient(180deg, #3730A3, #4F46E5)',
    color: '#fff',
    display: 'flex',
    flexDirection: 'column',
    transition: 'width 0.3s ease',
    overflow: 'hidden',
    boxShadow: '4px 0 24px rgba(79,70,229,0.35)',
    height: '100vh',
    position: 'relative',
    zIndex: 1,
  }),
  logo: (collapsed) => ({
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    padding: collapsed ? '20px 0' : '20px 24px',
    justifyContent: collapsed ? 'center' : 'flex-start',
    fontSize: collapsed ? 0 : 20,
    fontWeight: 700,
    whiteSpace: 'nowrap',
    borderBottom: '1px solid rgba(255,255,255,0.1)',
    minHeight: 64,
    overflow: 'hidden',
    cursor: 'pointer',
  }),
  toggleBtn: {
    position: 'absolute',
    top: 20,
    right: -14,
    width: 28,
    height: 28,
    borderRadius: '50%',
    background: '#fff',
    color: '#4F46E5',
    border: '2px solid #4F46E5',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    fontSize: 12,
    zIndex: 10,
    boxShadow: '0 2px 8px rgba(0,0,0,0.2)',
    transition: 'transform 0.3s ease',
  },
  nav: {
    flex: 1,
    padding: '12px 0',
    overflowY: 'auto',
    overflowX: 'hidden',
  },
  sectionLabel: (collapsed) => ({
    padding: collapsed ? '8px 0' : '8px 24px',
    fontSize: 11,
    fontWeight: 700,
    textTransform: 'uppercase',
    letterSpacing: '0.1em',
    color: 'rgba(255,255,255,0.35)',
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textAlign: collapsed ? 'center' : 'left',
  }),
  divider: {
    height: 1,
    background: 'rgba(255,255,255,0.08)',
    margin: '8px 24px',
  },
  link: (collapsed) => ({
    display: 'flex',
    alignItems: 'center',
    gap: 14,
    padding: collapsed ? '14px 0' : '12px 24px',
    margin: '2px 8px',
    borderRadius: 10,
    color: 'rgba(255,255,255,0.75)',
    fontSize: 14,
    fontWeight: 500,
    transition: 'all 0.2s ease',
    textDecoration: 'none',
    whiteSpace: 'nowrap',
    justifyContent: collapsed ? 'center' : 'flex-start',
    position: 'relative',
  }),
  icon: {
    fontSize: 18,
    width: 24,
    textAlign: 'center',
    flexShrink: 0,
  },
  footer: (collapsed) => ({
    padding: collapsed ? '16px 0' : '16px 24px',
    borderTop: '1px solid rgba(255,255,255,0.1)',
    fontSize: 11,
    color: 'rgba(255,255,255,0.35)',
    textAlign: collapsed ? 'center' : 'left',
    whiteSpace: 'nowrap',
    overflow: 'hidden',
  }),
  overlay: {
    position: 'fixed',
    inset: 0,
    background: 'rgba(0,0,0,0.5)',
    backdropFilter: 'blur(4px)',
    zIndex: 199,
    animation: 'fadeIn 0.2s ease',
  },
  mobileWrapper: (open) => ({
    position: 'fixed',
    left: 0,
    top: 0,
    bottom: 0,
    zIndex: 200,
    transform: open ? 'translateX(0)' : 'translateX(-100%)',
    transition: 'transform 0.3s ease',
  }),
}

function SidebarInner({ collapsed, onToggle, showToggle }) {
  return (
    <div style={{ ...s.sidebar(collapsed), position: 'relative' }}>
      <div style={s.logo(collapsed)}>
        <span style={{ fontSize: 24 }}>📋</span>
        {!collapsed && <span>Freelancer Tracker</span>}
      </div>

      {showToggle && (
        <button
          onClick={onToggle}
          style={s.toggleBtn}
          title={collapsed ? 'Expand' : 'Collapse'}
        >
          {collapsed ? '▶' : '◀'}
        </button>
      )}

      <nav style={s.nav}>
        <div style={s.sectionLabel(collapsed)}>{collapsed ? '—' : 'Main Menu'}</div>
        {navItems.slice(0, 7).map(({ path, label, icon }) => (
          <NavLink
            key={path}
            to={path}
            className={({ isActive }) => `sidebar-link${isActive ? ' active' : ''}`}
            style={({ isActive }) => ({
              ...s.link(collapsed),
              ...(isActive
                ? {
                    background: '#fff',
                    color: '#4F46E5',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                    fontWeight: 600,
                  }
                : {}),
            })}
          >
            <span style={s.icon}>{icon}</span>
            {!collapsed && <span>{label}</span>}
          </NavLink>
        ))}
        <div style={s.divider} />
        <div style={s.sectionLabel(collapsed)}>{collapsed ? '—' : 'More'}</div>
        {navItems.slice(7).map(({ path, label, icon }) => (
          <NavLink
            key={path}
            to={path}
            className={({ isActive }) => `sidebar-link${isActive ? ' active' : ''}`}
            style={({ isActive }) => ({
              ...s.link(collapsed),
              ...(isActive
                ? {
                    background: '#fff',
                    color: '#4F46E5',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                    fontWeight: 600,
                  }
                : {}),
            })}
          >
            <span style={s.icon}>{icon}</span>
            {!collapsed && <span>{label}</span>}
          </NavLink>
        ))}
      </nav>

      <div style={s.footer(collapsed)}>
        {collapsed ? '©' : '© 2026 Freelancer Tracker'}
      </div>
    </div>
  )
}

export default function Sidebar({ collapsed, onToggle, mobileOpen, onMobileClose, isMobile }) {
  if (isMobile) {
    return (
      <>
        <style>{sidebarStyles}</style>
        {mobileOpen && (
          <div
            style={s.overlay}
            onClick={onMobileClose}
            onKeyDown={(e) => e.key === 'Escape' && onMobileClose()}
            role="presentation"
          />
        )}
        <div style={s.mobileWrapper(mobileOpen)}>
          <SidebarInner collapsed={false} />
        </div>
      </>
    )
  }

  return (
    <>
      <style>{sidebarStyles}</style>
      <div style={{ height: '100vh' }}>
        <SidebarInner collapsed={collapsed} onToggle={onToggle} showToggle />
      </div>
    </>
  )
}
