import { useState, useEffect, useCallback } from 'react'
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Sector
} from 'recharts'
import axios from '../utils/axios'
import { formatCurrency, formatDate } from '../utils/helpers'
import StatusBadge from '../components/common/StatusBadge'
import Loader from '../components/common/Loader'

/* ─────────────────────────────────────────────── */
/*  styling helpers                                 */
/* ─────────────────────────────────────────────── */

const styles = {
  page: { padding: 24, maxWidth: 1400, margin: '0 auto' },
  headerCard: {
    background: 'linear-gradient(135deg, #1E1B4B 0%, #312E81 50%, #3730A3 100%)',
    borderRadius: 16, padding: '28px 32px', marginBottom: 28,
    boxShadow: '0 8px 32px rgba(79,70,229,0.35)',
    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
    flexWrap: 'wrap', gap: 16
  },
  headerTitle: {
    display: 'flex', alignItems: 'center', gap: 14,
    color: '#fff', fontSize: 28, fontWeight: 800,
    textShadow: '0 2px 8px rgba(0,0,0,0.2)'
  },
  filterGroup: {
    display: 'flex', gap: 8, background: 'rgba(255,255,255,0.1)',
    borderRadius: 10, padding: 4, backdropFilter: 'blur(8px)'
  },
  filterBtn: (active) => ({
    padding: '8px 18px', border: 'none', borderRadius: 8, cursor: 'pointer',
    fontSize: 13, fontWeight: 600, transition: 'all 0.2s ease',
    background: active ? '#fff' : 'transparent',
    color: active ? '#312E81' : 'rgba(255,255,255,0.7)',
    boxShadow: active ? '0 2px 8px rgba(0,0,0,0.15)' : 'none'
  }),
  statsGrid: {
    display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 20, marginBottom: 28
  },
  statCard: (gradient, shadow) => ({
    borderRadius: 16, padding: '22px 24px', position: 'relative', overflow: 'hidden',
    background: gradient, boxShadow: shadow,
    transition: 'transform 0.25s ease, box-shadow 0.25s ease', cursor: 'default'
  }),
  statIcon: {
    fontSize: 32, marginBottom: 12, lineHeight: 1, position: 'relative', zIndex: 1
  },
  statNumber: {
    fontSize: 32, fontWeight: 800, color: '#fff', lineHeight: 1.1,
    marginBottom: 4, position: 'relative', zIndex: 1,
    textShadow: '0 2px 4px rgba(0,0,0,0.15)'
  },
  statLabel: {
    fontSize: 13, fontWeight: 500, color: 'rgba(255,255,255,0.8)',
    position: 'relative', zIndex: 1
  },
  statDecoration: {
    position: 'absolute', right: -10, bottom: -10, fontSize: 80,
    opacity: 0.15, lineHeight: 1, userSelect: 'none', pointerEvents: 'none'
  },
  card: {
    background: 'var(--bg-card, #fff)', borderRadius: 16,
    padding: 24, boxShadow: '0 1px 3px rgba(0,0,0,0.08), 0 1px 2px rgba(0,0,0,0.04)',
    border: '1px solid var(--border-color, #E5E7EB)'
  },
  cardTitle: {
    fontSize: 16, fontWeight: 700, color: 'var(--text-primary, #111827)',
    display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20
  },
  grid2: {
    display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, marginBottom: 28
  },
  grid3: {
    display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 24, marginBottom: 28
  },
  deadlineItem: {
    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
    padding: '12px 0', borderBottom: '1px solid var(--border-color, #E5E7EB)'
  },
  activityItem: {
    display: 'flex', alignItems: 'center', gap: 14,
    padding: '12px 0', borderBottom: '1px solid var(--border-color, #E5E7EB)'
  },
  avatar: {
    width: 36, height: 36, borderRadius: '50%',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: 13, fontWeight: 700, color: '#fff', flexShrink: 0
  },
  progressBar: {
    width: '100%', height: 8, borderRadius: 4,
    background: 'var(--gray-200, #E5E7EB)', overflow: 'hidden', marginTop: 6
  },
  progressFill: (pct) => ({
    width: `${pct}%`, height: '100%', borderRadius: 4,
    background: 'linear-gradient(90deg, #4F46E5, #818CF8)',
    transition: 'width 0.8s ease'
  }),
  quickStat: {
    padding: '16px 20px', borderRadius: 12,
    background: 'var(--bg-secondary, #F9FAFB)', border: '1px solid var(--border-color, #E5E7EB)',
    textAlign: 'center'
  },
  quickStatNumber: {
    fontSize: 26, fontWeight: 800, lineHeight: 1.1, marginBottom: 4
  },
  errorBox: {
    display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
    minHeight: 400, gap: 20
  }
}

/* ─────────────────────────────────────────────── */
/*  helpers                                         */
/* ─────────────────────────────────────────────── */

const avatarColors = ['#4F46E5', '#0D9488', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899']
const getAvatarColor = (name) => {
  let hash = 0
  for (let i = 0; i < (name || '').length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash)
  return avatarColors[Math.abs(hash) % avatarColors.length]
}

function timeAgo(dateStr) {
  if (!dateStr) return ''
  const now = Date.now()
  const diff = now - new Date(dateStr).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  const days = Math.floor(hrs / 24)
  if (days < 7) return `${days}d ago`
  return formatDate(dateStr)
}

function getActionEmoji(action) {
  const a = (action || '').toLowerCase()
  if (a.includes('create') || a.includes('add') || a.includes('upload')) return '📝'
  if (a.includes('update') || a.includes('edit') || a.includes('change')) return '✏️'
  if (a.includes('delete') || a.includes('remove') || a.includes('archive')) return '🗑️'
  if (a.includes('complete') || a.includes('finish') || a.includes('done')) return '✅'
  if (a.includes('pay') || a.includes('invoice') || a.includes('send')) return '💳'
  return '🔄'
}

function getDueDateColor(dateStr) {
  if (!dateStr) return 'var(--text-muted)'
  const diff = new Date(dateStr).getTime() - Date.now()
  const days = diff / 86400000
  if (days < 0) return '#EF4444'
  if (days <= 1) return '#F59E0B'
  if (days <= 3) return '#F97316'
  return 'var(--text-secondary)'
}

const invoicePieColors = {
  paid: '#10B981', unpaid: '#F59E0B', partial: '#3B82F6', overdue: '#EF4444'
}

function renderActiveShape(props) {
  const { cx, cy, innerRadius, outerRadius, startAngle, endAngle, fill, payload, percent, value } = props
  return (
    <g>
      <text x={cx} y={cy - 8} textAnchor="middle" fill="var(--text-primary, #111827)" fontSize={28} fontWeight={800}>
        {value}
      </text>
      <text x={cx} y={cy + 16} textAnchor="middle" fill="var(--text-muted, #9CA3AF)" fontSize={12}>
        Total
      </text>
      <Sector cx={cx} cy={cy} innerRadius={innerRadius - 2} outerRadius={outerRadius + 4} startAngle={startAngle} endAngle={endAngle} fill={fill} />
      <Sector cx={cx} cy={cy} innerRadius={outerRadius + 6} outerRadius={outerRadius + 10} startAngle={startAngle} endAngle={endAngle} fill={fill} opacity={0.3} />
    </g>
  )
}

/* ─────────────────────────────────────────────── */
/*  custom tooltip                                  */
/* ─────────────────────────────────────────────── */

function ChartTooltip({ active, payload, label }) {
  if (!active || !payload || !payload.length) return null
  return (
    <div style={{
      background: 'var(--bg-card, #fff)', border: '1px solid var(--border-color, #E5E7EB)',
      borderRadius: 10, padding: '12px 16px', boxShadow: '0 8px 24px rgba(0,0,0,0.12)'
    }}>
      <p style={{ margin: 0, fontSize: 12, color: 'var(--text-muted, #9CA3AF)', marginBottom: 4 }}>{label}</p>
      <p style={{ margin: 0, fontSize: 15, fontWeight: 700, color: 'var(--text-primary, #111827)' }}>
        {formatCurrency(payload[0].value)}
      </p>
    </div>
  )
}

/* ─────────────────────────────────────────────── */
/*  main component                                  */
/* ─────────────────────────────────────────────── */

export default function Dashboard() {
  const [stats, setStats] = useState(null)
  const [activities, setActivities] = useState([])
  const [deadlines, setDeadlines] = useState([])
  const [earnings, setEarnings] = useState([])
  const [invoiceStatus, setInvoiceStatus] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [dateRange, setDateRange] = useState('month')
  const [activePie, setActivePie] = useState(0)

  const fetchData = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const [s, a, d, e, i] = await Promise.all([
        axios.get('/dashboard/stats'),
        axios.get('/dashboard/recent-activity'),
        axios.get('/dashboard/upcoming-deadlines'),
        axios.get('/dashboard/monthly-earnings'),
        axios.get('/dashboard/invoice-status')
      ])
      const extract = (r) => r.data?.data ?? r.data ?? []
      setStats(extract(s))
      setActivities(extract(a))
      setDeadlines(extract(d))
      setEarnings(extract(e))
      const invStatus = extract(i)
      setInvoiceStatus(Array.isArray(invStatus)
        ? invStatus
        : Object.entries(invStatus).map(([status, count]) => ({ status, count, value: count }))
      )
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to load dashboard')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchData() }, [fetchData])

  /* ── loading ── */
  if (loading) {
    return (
      <div style={styles.page}>
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 500 }}>
          <Loader size="lg" />
        </div>
      </div>
    )
  }

  /* ── error ── */
  if (error) {
    return (
      <div style={styles.page}>
        <div style={styles.errorBox}>
          <span style={{ fontSize: 64 }}>❌</span>
          <h2 style={{ color: 'var(--text-primary)', margin: 0, fontWeight: 700 }}>Failed to load dashboard</h2>
          <p style={{ color: 'var(--text-muted)', margin: 0 }}>{error}</p>
          <button
            className="btn btn-primary"
            onClick={fetchData}
            style={{ padding: '12px 32px', fontSize: 15 }}
          >
            🔄 Retry
          </button>
        </div>
      </div>
    )
  }

  /* ── data ── */
  const totalInvoices = invoiceStatus.reduce((sum, i) => sum + (i.count || i.value || 0), 0)

  return (
    <div style={styles.page}>

      {/* ── Page Header ── */}
      <div style={styles.headerCard}>
        <div style={styles.headerTitle}>
          <span>📊</span>
          <span>Dashboard</span>
        </div>
        <div style={styles.filterGroup}>
          {['month', 'quarter', 'year'].map((r) => (
            <button key={r} style={styles.filterBtn(dateRange === r)} onClick={() => setDateRange(r)}>
              {r === 'month' ? 'This Month' : r === 'quarter' ? 'This Quarter' : 'This Year'}
            </button>
          ))}
        </div>
      </div>

      {/* ── Stats Cards ── */}
      <div style={styles.statsGrid}>
        <StatCard
          icon="🗂️" value={stats?.totalProjects ?? 0} label="Total Projects"
          gradient="linear-gradient(135deg, #1E40AF, #3B82F6)" shadow="0 6px 20px rgba(59,130,246,0.35)"
          decoration="📁"
        />
        <StatCard
          icon="✅" value={stats?.pendingTasks ?? 0} label="Pending Tasks"
          gradient="linear-gradient(135deg, #92400E, #F59E0B)" shadow="0 6px 20px rgba(245,158,11,0.35)"
          decoration="📋"
        />
        <StatCard
          icon="💰" value={formatCurrency(stats?.monthlyEarnings ?? 0)} label="Monthly Earnings"
          gradient="linear-gradient(135deg, #065F46, #10B981)" shadow="0 6px 20px rgba(16,185,129,0.35)"
          decoration="💵"
        />
        <StatCard
          icon="📄" value={stats?.activeClients ?? 0} label="Active Clients"
          gradient="linear-gradient(135deg, #4C1D95, #8B5CF6)" shadow="0 6px 20px rgba(139,92,246,0.35)"
          decoration="👥"
        />
      </div>

      {/* ── Charts Row ── */}
      <div style={styles.grid2}>
        {/* Earnings Chart */}
        <div style={styles.card}>
          <div style={styles.cardTitle}><span>📈</span> Monthly Earnings</div>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={earnings} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="earningsGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#4F46E5" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="#4F46E5" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color, #E5E7EB)" vertical={false} />
              <XAxis dataKey="month" tick={{ fontSize: 12, fill: 'var(--text-muted, #9CA3AF)' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 12, fill: 'var(--text-muted, #9CA3AF)' }} axisLine={false} tickLine={false} tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`} />
              <Tooltip content={<ChartTooltip />} />
              <Line
                type="monotone" dataKey="amount" stroke="#4F46E5" strokeWidth={3}
                dot={{ fill: '#4F46E5', stroke: '#fff', strokeWidth: 2, r: 4 }}
                activeDot={{ r: 6, fill: '#4F46E5', stroke: '#fff', strokeWidth: 2 }}
                fill="url(#earningsGrad)"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Invoice Status Pie */}
        <div style={styles.card}>
          <div style={styles.cardTitle}><span>💰</span> Invoice Status</div>
          {invoiceStatus.length > 0 ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: 24, height: 300 }}>
              <ResponsiveContainer width="60%" height={300}>
                <PieChart>
                  <Pie
                    data={invoiceStatus.map((d) => ({
                      ...d, name: d.status || d.name, value: d.count || d.value
                    }))}
                    cx="50%" cy="50%" innerRadius={70} outerRadius={100}
                    dataKey="value" paddingAngle={3}
                    activeIndex={activePie} activeShape={renderActiveShape}
                    onMouseEnter={(_, idx) => setActivePie(idx)}
                  >
                    {invoiceStatus.map((d, idx) => (
                      <Cell key={idx} fill={invoicePieColors[d.status || d.name] || '#6B7280'} stroke="transparent" />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12, flex: 1 }}>
                {invoiceStatus.map((d, idx) => (
                  <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div style={{
                      width: 12, height: 12, borderRadius: '50%',
                      background: invoicePieColors[d.status || d.name] || '#6B7280', flexShrink: 0
                    }} />
                    <span style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-primary)', flex: 1, textTransform: 'capitalize' }}>
                      {d.status || d.name}
                    </span>
                    <span style={{ fontSize: 14, fontWeight: 700, color: 'var(--text-secondary)' }}>
                      {(d.count ?? d.value) ?? 0}
                    </span>
                  </div>
                ))}
                <div style={{
                  marginTop: 8, paddingTop: 12, borderTop: '1px solid var(--border-color, #E5E7EB)',
                  display: 'flex', justifyContent: 'space-between'
                }}>
                  <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-muted)' }}>Total</span>
                  <span style={{ fontSize: 16, fontWeight: 800, color: 'var(--text-primary)' }}>{totalInvoices}</span>
                </div>
              </div>
            </div>
          ) : (
            <div style={{ height: 300, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
              No invoice data
            </div>
          )}
        </div>
      </div>

      {/* ── Bottom Row ── */}
      <div style={styles.grid2}>
        {/* Upcoming Deadlines */}
        <div style={styles.card}>
          <div style={styles.cardTitle}><span>📋</span> Upcoming Deadlines</div>
          {deadlines.length > 0 ? (
            <div>
              {deadlines.slice(0, 6).map((d, idx) => (
                <div key={d._id || idx} style={styles.deadlineItem}>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {d.title || d.name}
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                      {d.project?.title || d.projectName || d.client || ''}
                    </div>
                  </div>
                  <div style={{ textAlign: 'right', flexShrink: 0, marginLeft: 16 }}>
                    <div style={{ fontSize: 13, fontWeight: 700, color: getDueDateColor(d.dueDate || d.deadline) }}>
                      {formatDate(d.dueDate || d.deadline)}
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                      {d.assignedTo?.name || d.assignee || ''}
                    </div>
                  </div>
                </div>
              ))}
              <div style={{ textAlign: 'center', marginTop: 16 }}>
                <button className="btn btn-sm btn-outline" style={{ fontSize: 13 }}>
                  View All →
                </button>
              </div>
            </div>
          ) : (
            <div style={{ padding: '40px 0', textAlign: 'center', color: 'var(--text-muted)' }}>
              <div style={{ fontSize: 40, marginBottom: 8 }}>🎉</div>
              <div style={{ fontSize: 14 }}>No upcoming deadlines</div>
            </div>
          )}
        </div>

        {/* Recent Activity */}
        <div style={styles.card}>
          <div style={styles.cardTitle}><span>🔄</span> Recent Activity</div>
          {activities.length > 0 ? (
            <div>
              {(activities.slice ? activities.slice(0, 10) : activities).map((act, idx) => (
                <div key={act._id || idx} style={styles.activityItem}>
                  <div style={{
                    ...styles.avatar,
                    background: getAvatarColor(act.user?.name || act.performedBy?.name || 'User')
                  }}>
                    {(act.user?.name || act.performedBy?.name || 'U').charAt(0).toUpperCase()}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 13, color: 'var(--text-primary)', lineHeight: 1.4 }}>
                      <span style={{ fontWeight: 600 }}>{act.user?.name || act.performedBy?.name || 'User'}</span>
                      {' '}{act.action || act.description || 'performed an action'}
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>
                      {timeAgo(act.createdAt || act.timestamp)}
                    </div>
                  </div>
                  <span style={{ fontSize: 18, flexShrink: 0 }}>{getActionEmoji(act.action || act.type)}</span>
                </div>
              ))}
            </div>
          ) : (
            <div style={{ padding: '40px 0', textAlign: 'center', color: 'var(--text-muted)' }}>
              <div style={{ fontSize: 40, marginBottom: 8 }}>📭</div>
              <div style={{ fontSize: 14 }}>No recent activity</div>
            </div>
          )}
        </div>
      </div>

      {/* ── Extra Widgets ── */}
      <div style={styles.grid3}>
        {/* Project Progress */}
        <div style={styles.card}>
          <div style={styles.cardTitle}><span>📊</span> Project Progress</div>
          {(stats?.projectProgress || []).length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {(stats.projectProgress || []).slice(0, 5).map((p, idx) => (
                <div key={p._id || idx}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, fontWeight: 500 }}>
                    <span style={{ color: 'var(--text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', flex: 1 }}>
                      {p.name || p.title}
                    </span>
                    <span style={{ color: 'var(--text-muted)', marginLeft: 8 }}>{p.progress ?? p.percentage ?? 0}%</span>
                  </div>
                  <div style={styles.progressBar}>
                    <div style={styles.progressFill(p.progress ?? p.percentage ?? 0)} />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div style={{ padding: '32px 0', textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>
              No project data
            </div>
          )}
        </div>

        {/* Priority Tasks */}
        <div style={styles.card}>
          <div style={styles.cardTitle}><span>⭐</span> Priority Tasks</div>
          {(stats?.tasksByPriority || []).length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {(stats.tasksByPriority || []).map((p, idx) => (
                <div key={p._id || idx} style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  padding: '12px 16px', borderRadius: 10,
                  background: 'var(--bg-secondary, #F9FAFB)',
                  border: '1px solid var(--border-color, #E5E7EB)'
                }}>
                  <StatusBadge status={p._id || p.name} type="priority" />
                  <span style={{ fontSize: 18, fontWeight: 800, color: 'var(--text-primary)' }}>
                    {p.count ?? p.value ?? 0}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div style={{ padding: '32px 0', textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>
              No task data
            </div>
          )}
        </div>

        {/* Quick Stats */}
        <div style={styles.card}>
          <div style={styles.cardTitle}><span>🏆</span> Quick Stats</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={styles.quickStat}>
              <div style={{ ...styles.quickStatNumber, color: '#10B981' }}>{stats?.completedProjects ?? 0}</div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 500 }}>✅ Completed Projects</div>
            </div>
            <div style={styles.quickStat}>
              <div style={{ ...styles.quickStatNumber, color: '#EF4444' }}>{stats?.overdueInvoices ?? 0}</div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 500 }}>🔴 Overdue Invoices</div>
            </div>
            <div style={styles.quickStat}>
              <div style={{ ...styles.quickStatNumber, color: '#4F46E5' }}>{stats?.teamMembers ?? 0}</div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 500 }}>👥 Team Members</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

/* ─────────────────────────────────────────────── */
/*  StatCard sub-component                          */
/* ─────────────────────────────────────────────── */

function StatCard({ icon, value, label, gradient, shadow, decoration }) {
  const [hover, setHover] = useState(false)
  return (
    <div
      style={{
        ...styles.statCard(gradient, shadow),
        transform: hover ? 'translateY(-4px)' : 'translateY(0)'
      }}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
    >
      <div style={styles.statIcon}>{icon}</div>
      <div style={styles.statNumber}>{value}</div>
      <div style={styles.statLabel}>{label}</div>
      <div style={styles.statDecoration}>{decoration}</div>
      <div style={{
        position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
        background: 'radial-gradient(circle at 20% 50%, rgba(255,255,255,0.08) 0%, transparent 60%)',
        pointerEvents: 'none'
      }} />
      <style>{`
        @keyframes ldr-spin { to { transform: rotate(360deg) } }
      `}</style>
    </div>
  )
}
