import { useState, useEffect } from 'react'
import axios from '../utils/axios'
import Loader from '../components/common/Loader'
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts'

const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899']
const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']

function ChartTooltip({ active, payload, label, suffix }) {
  if (!active || !payload?.length) return null
  return (
    <div style={{ background:'#fff', border:'1px solid #E5E7EB', borderRadius:8, padding:'8px 12px', boxShadow:'0 4px 12px rgba(0,0,0,0.1)' }}>
      <div style={{ fontWeight:600, marginBottom:4 }}>{label}</div>
      {payload.map((p,i) => (
        <div key={i} style={{ color:p.color, fontSize:13 }}>{p.name}: {p.value}{suffix||''}</div>
      ))}
    </div>
  )
}

function Card({ title, children }) {
  return (
    <div style={{ background:'var(--card-bg,#fff)', borderRadius:12, padding:20, boxShadow:'0 1px 3px rgba(0,0,0,0.08),0 1px 2px rgba(0,0,0,0.06)', border:'1px solid var(--border-color,#E5E7EB)' }}>
      <h3 style={{ margin:'0 0 16px', fontSize:16, fontWeight:600, color:'var(--text-primary,#111827)' }}>{title}</h3>
      {children}
    </div>
  )
}

function extract(r) {
  return r?.data?.data ?? r?.data ?? []
}

export default function Reports() {
  const [loading, setLoading] = useState(true)
  const [earnings, setEarnings] = useState([])
  const [projectCompletion, setProjectCompletion] = useState([])
  const [taskCompletion, setTaskCompletion] = useState([])
  const [productivity, setProductivity] = useState([])
  const [pending, setPending] = useState(null)
  const [year, setYear] = useState(new Date().getFullYear())
  const [prodBy, setProdBy] = useState('user')

  useEffect(() => {
    async function fetchAll() {
      try {
        setLoading(true)
        const [eRes, pRes, tRes, prodRes, pendRes] = await Promise.all([
          axios.get(`/reports/earnings?year=${year}`),
          axios.get('/reports/project-completion'),
          axios.get(`/reports/task-completion?year=${year}`),
          axios.get(`/reports/productivity?groupBy=${prodBy}`),
          axios.get('/reports/pending-payments'),
        ])
        const earningsData = extract(eRes)
        const eMapped = MONTHS.map((name, i) => {
          const found = earningsData.find(d => d.month === i+1)
          return { name, earnings: found?.total || 0, count: found?.count || 0 }
        })
        setEarnings(eMapped)

        const pData = extract(pRes)
        if (Array.isArray(pData)) {
          setProjectCompletion(pData.map(d => ({ name: d._id, value: d.count })))
        } else {
          setProjectCompletion(Object.entries(pData).map(([k,v]) => ({ name: k, value: v })))
        }

        const tData = extract(tRes)
        const tMapped = MONTHS.map((name, i) => {
          const found = tData.find(d => d.month === i+1)
          return { name, tasks: found?.count || 0 }
        })
        setTaskCompletion(tMapped)

        setProductivity(extract(prodRes))

        const pendData = extract(pendRes)
        setPending(pendData)
      } catch (err) {
        console.error('Reports fetch error:', err)
      } finally {
        setLoading(false)
      }
    }
    fetchAll()
  }, [year, prodBy])

  if (loading) return <div className="page-container"><Loader /></div>

  return (
    <div className="page-container">
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', flexWrap:'wrap', gap:12, marginBottom:24 }}>
        <h1 className="page-title" style={{ margin:0 }}>📊 Reports & Analytics</h1>
        <div style={{ display:'flex', gap:12 }}>
          <select value={year} onChange={e => setYear(Number(e.target.value))}
            style={{ padding:'6px 12px', borderRadius:8, border:'1px solid var(--border-color,#D1D5DB)', background:'var(--card-bg,#fff)', color:'var(--text-primary,#111827)' }}>
            {[2024,2025,2026].map(y => <option key={y} value={y}>{y}</option>)}
          </select>
        </div>
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(400px,1fr))', gap:20 }}>
        <Card title="💰 Earnings by Month">
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={earnings} margin={{ top:10, right:10, left:0, bottom:0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
              <XAxis dataKey="name" tick={{ fontSize:12 }} stroke="#9CA3AF" />
              <YAxis tick={{ fontSize:12 }} stroke="#9CA3AF" />
              <Tooltip content={<ChartTooltip suffix="$" />} />
              <Bar dataKey="earnings" name="Earnings" fill="#3B82F6" radius={[4,4,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        <Card title="📋 Project Completion Status">
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie data={projectCompletion} cx="50%" cy="50%" outerRadius={90} innerRadius={50}
                dataKey="value" nameKey="name" label={({name,value}) => `${name}: ${value}`}>
                {projectCompletion.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </Card>

        <Card title="✅ Tasks Completed by Month">
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={taskCompletion} margin={{ top:10, right:10, left:0, bottom:0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
              <XAxis dataKey="name" tick={{ fontSize:12 }} stroke="#9CA3AF" />
              <YAxis tick={{ fontSize:12 }} stroke="#9CA3AF" />
              <Tooltip content={<ChartTooltip />} />
              <Line type="monotone" dataKey="tasks" name="Tasks" stroke="#10B981" strokeWidth={2} dot={{ r:4 }} />
            </LineChart>
          </ResponsiveContainer>
        </Card>

        <Card title={`⏱️ Productivity by ${prodBy === 'user' ? 'User' : 'Project'}`}>
          <div style={{ marginBottom:12 }}>
            <label style={{ fontSize:13, fontWeight:600, color:'var(--text-secondary,#6B7280)', marginRight:8 }}>Group by:</label>
            <select value={prodBy} onChange={e => setProdBy(e.target.value)}
              style={{ padding:'4px 8px', borderRadius:6, border:'1px solid var(--border-color,#D1D5DB)', background:'var(--card-bg,#fff)', color:'var(--text-primary,#111827)' }}>
              <option value="user">User</option>
              <option value="project">Project</option>
            </select>
          </div>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={productivity} margin={{ top:10, right:10, left:0, bottom:0 }} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
              <XAxis type="number" tick={{ fontSize:12 }} stroke="#9CA3AF" />
              <YAxis type="category" dataKey="name" tick={{ fontSize:11 }} stroke="#9CA3AF" width={100} />
              <Tooltip content={<ChartTooltip suffix="h" />} />
              <Bar dataKey="totalDuration" name="Hours" fill="#8B5CF6" radius={[0,4,4,0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        <Card title="📄 Pending Payments">
          {pending ? (
            <div>
              <div style={{ display:'flex', gap:24, marginBottom:16 }}>
                <div style={{ background:'#FEF3C7', borderRadius:12, padding:'12px 20px', flex:1 }}>
                  <div style={{ fontSize:24, fontWeight:700, color:'#92400E' }}>${(pending.totalPending || 0).toLocaleString()}</div>
                  <div style={{ fontSize:13, color:'#B45309' }}>Total Pending</div>
                </div>
                <div style={{ background:'#DBEAFE', borderRadius:12, padding:'12px 20px', flex:1 }}>
                  <div style={{ fontSize:24, fontWeight:700, color:'#1E40AF' }}>{pending.count || 0}</div>
                  <div style={{ fontSize:13, color:'#1D4ED8' }}>Unpaid Invoices</div>
                </div>
              </div>
              <div style={{ maxHeight:180, overflowY:'auto' }}>
                {(pending.invoices || []).slice(0,5).map(inv => (
                  <div key={inv._id} style={{ display:'flex', justifyContent:'space-between', padding:'8px 0', borderBottom:'1px solid var(--border-color,#E5E7EB)', fontSize:13 }}>
                    <span style={{ color:'var(--text-primary,#111827)' }}>#{inv.invoiceNumber}</span>
                    <span style={{ color:'var(--text-secondary,#6B7280)' }}>{inv.client?.name || inv.client?.company || '—'}</span>
                    <span style={{ fontWeight:600, color:'#EF4444' }}>${(inv.total||0).toLocaleString()}</span>
                  </div>
                ))}
              </div>
            </div>
          ) : <div style={{ color:'var(--text-secondary,#6B7280)', textAlign:'center', padding:20 }}>No data</div>}
        </Card>

        <Card title="📈 Summary">
          <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
            <div style={{ display:'flex', justifyContent:'space-between', padding:'12px 16px', background:'linear-gradient(135deg,#EEF2FF,#E0E7FF)', borderRadius:10 }}>
              <span style={{ fontWeight:500 }}>Total Earnings ({year})</span>
              <span style={{ fontWeight:700, color:'#1D4ED8' }}>${earnings.reduce((s,d)=>s+d.earnings,0).toLocaleString()}</span>
            </div>
            <div style={{ display:'flex', justifyContent:'space-between', padding:'12px 16px', background:'linear-gradient(135deg,#ECFDF5,#D1FAE5)', borderRadius:10 }}>
              <span style={{ fontWeight:500 }}>Tasks Completed ({year})</span>
              <span style={{ fontWeight:700, color:'#065F46' }}>{taskCompletion.reduce((s,d)=>s+d.tasks,0)}</span>
            </div>
            <div style={{ display:'flex', justifyContent:'space-between', padding:'12px 16px', background:'linear-gradient(135deg,#FEF3C7,#FDE68A)', borderRadius:10 }}>
              <span style={{ fontWeight:500 }}>Active Projects</span>
              <span style={{ fontWeight:700, color:'#92400E' }}>{projectCompletion.reduce((s,d)=>s+(d.name!=='completed'?d.value:0),0)}</span>
            </div>
          </div>
        </Card>
      </div>
    </div>
  )
}