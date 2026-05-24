const heights = { sm: 6, md: 10, lg: 16 }
const fontSizes = { sm: 10, md: 12, lg: 14 }

function getProgressColor(value) {
  if (value >= 70) return '#10B981'
  if (value >= 30) return '#F59E0B'
  return '#EF4444'
}

export default function ProgressBar({ value = 0, size = 'md', showLabel = true, color }) {
  const clamped = Math.min(100, Math.max(0, Number(value)))
  const barColor = color || getProgressColor(clamped)
  const h = heights[size] || heights.md
  const fs = fontSizes[size] || fontSizes.md

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
      <div
        style={{
          flex: 1,
          height: h,
          background: 'var(--gray-200, #E5E7EB)',
          borderRadius: h / 2,
          overflow: 'hidden',
          position: 'relative'
        }}
      >
        <div
          style={{
            width: `${clamped}%`,
            height: '100%',
            background: barColor,
            borderRadius: h / 2,
            transition: 'width 0.8s cubic-bezier(0.4, 0, 0.2, 1)',
            position: 'relative',
            boxShadow: `0 0 8px ${barColor}66`
          }}
        />
      </div>
      {showLabel && (
        <span style={{
          fontSize: fs,
          fontWeight: 700,
          color: barColor,
          minWidth: 36,
          textAlign: 'right',
          fontVariantNumeric: 'tabular-nums'
        }}>
          {Math.round(clamped)}%
        </span>
      )}
    </div>
  )
}
