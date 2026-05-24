import { Outlet } from 'react-router-dom'

const s = {
  wrapper: {
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: 'linear-gradient(135deg, #3730A3 0%, #4F46E5 40%, #0D9488 100%)',
    padding: 24,
    position: 'relative',
    overflow: 'hidden',
  },
  bgCircle1: {
    position: 'absolute',
    top: '-20%',
    right: '-10%',
    width: 500,
    height: 500,
    borderRadius: '50%',
    background: 'radial-gradient(circle, rgba(129,140,248,0.3) 0%, transparent 70%)',
    pointerEvents: 'none',
  },
  bgCircle2: {
    position: 'absolute',
    bottom: '-15%',
    left: '-10%',
    width: 400,
    height: 400,
    borderRadius: '50%',
    background: 'radial-gradient(circle, rgba(13,148,136,0.25) 0%, transparent 70%)',
    pointerEvents: 'none',
  },
  bgGrid: {
    position: 'absolute',
    inset: 0,
    backgroundImage:
      'linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)',
    backgroundSize: '60px 60px',
    pointerEvents: 'none',
  },
  container: {
    width: '100%',
    maxWidth: 440,
    position: 'relative',
    zIndex: 1,
    animation: 'slideUp 0.5s ease',
  },
  logoArea: {
    textAlign: 'center',
    marginBottom: 32,
  },
  logoIcon: {
    fontSize: 48,
    display: 'block',
    marginBottom: 8,
    filter: 'drop-shadow(0 4px 12px rgba(0,0,0,0.2))',
  },
  logoTitle: {
    fontSize: 28,
    fontWeight: 800,
    color: '#fff',
    textShadow: '0 2px 10px rgba(0,0,0,0.2)',
    letterSpacing: '-0.5px',
  },
  logoSubtitle: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.7)',
    marginTop: 4,
    fontWeight: 400,
  },
  card: {
    background: '#fff',
    borderRadius: 16,
    padding: '40px 32px',
    boxShadow: '0 20px 60px rgba(0,0,0,0.15), 0 0 0 1px rgba(255,255,255,0.1)',
    backdropFilter: 'blur(20px)',
  },
  footer: {
    textAlign: 'center',
    marginTop: 24,
    color: 'rgba(255,255,255,0.6)',
    fontSize: 13,
  },
  footerLink: {
    color: 'rgba(255,255,255,0.9)',
    fontWeight: 600,
    textDecoration: 'none',
    transition: 'color 0.2s ease',
  },
}

export default function AuthLayout() {
  return (
    <div style={s.wrapper}>
      {/* Background decorations */}
      <div style={s.bgCircle1} />
      <div style={s.bgCircle2} />
      <div style={s.bgGrid} />

      <div style={s.container}>
        <div style={s.logoArea}>
          <span style={s.logoIcon}>📋</span>
          <h1 style={s.logoTitle}>Freelancer Tracker</h1>
          <p style={s.logoSubtitle}>Manage your projects, clients, and invoices</p>
        </div>

        <div style={s.card}>
          <Outlet />
        </div>

        <div style={s.footer}>
          &copy; {new Date().getFullYear()} Freelancer Tracker &mdash;
          Built with{' '}
          <span role="img" aria-label="love">
            ❤️
          </span>{' '}
          for freelancers
        </div>
      </div>
    </div>
  )
}
