const sizes = {
  sm: { width: 20, height: 20, borderWidth: 2 },
  md: { width: 36, height: 36, borderWidth: 3 },
  lg: { width: 52, height: 52, borderWidth: 4 }
}

export default function Loader({ size = 'md', fullPage = false }) {
  const s = sizes[size] || sizes.md

  const spinner = (
    <div style={{
      width: s.width,
      height: s.height,
      border: `${s.borderWidth}px solid var(--gray-200, #E5E7EB)`,
      borderTop: `${s.borderWidth}px solid var(--primary, #4F46E5)`,
      borderRadius: '50%',
      animation: 'ldr-spin 0.7s linear infinite'
    }} />
  )

  if (fullPage) {
    return (
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '100vh',
        gap: 16,
        background: 'var(--bg-primary, #F3F4F6)'
      }}>
        {spinner}
        <span style={{
          fontSize: 14,
          color: 'var(--text-secondary, #6B7280)',
          fontWeight: 500
        }}>Loading...</span>
        <style>{`@keyframes ldr-spin { to { transform: rotate(360deg) } }`}</style>
      </div>
    )
  }

  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', padding: 24 }}>
      {spinner}
      <style>{`@keyframes ldr-spin { to { transform: rotate(360deg) } }`}</style>
    </div>
  )
}
