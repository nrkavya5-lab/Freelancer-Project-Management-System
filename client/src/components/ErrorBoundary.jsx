import React from 'react'

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props)
    this.state = { error: null }
  }

  static getDerivedStateFromError(error) {
    return { error }
  }

  componentDidCatch(error, info) {
    console.error('ErrorBoundary caught:', error, info)
  }

  render() {
    if (this.state.error) {
      return (
        <div style={{
          display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
          minHeight: '100vh', padding: 40, background: '#F3F4F6', fontFamily: 'system-ui, sans-serif'
        }}>
          <div style={{ fontSize: 64, marginBottom: 16 }}>💥</div>
          <h1 style={{ fontSize: 22, fontWeight: 700, marginBottom: 8, color: '#111827' }}>Something went wrong</h1>
          <pre style={{
            background: '#fff', borderRadius: 12, padding: '16px 20px',
            maxWidth: '90vw', overflow: 'auto', fontSize: 13, color: '#DC2626',
            border: '1px solid #E5E7EB', marginBottom: 20
          }}>
            {this.state.error.message}
          </pre>
          <button
            onClick={() => { localStorage.clear(); window.location.href = '/login' }}
            style={{
              padding: '12px 32px', borderRadius: 10, border: 'none',
              background: '#4F46E5', color: '#fff', fontSize: 15, fontWeight: 600, cursor: 'pointer'
            }}
          >
            Clear &amp; Restart
          </button>
        </div>
      )
    }
    return this.props.children
  }
}
