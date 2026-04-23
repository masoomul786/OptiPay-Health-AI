import { useState, useEffect } from 'react'
import { useApp } from '../context/AppContext.jsx'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from 'recharts'
import { TrendingDown, Heart, Award, Package, ArrowRight, Bot, CheckCircle, Pill, Salad, ShoppingCart, Clock } from 'lucide-react'

const COLORS = ['#7C3AFF', '#22C55E', '#F59E0B', '#3B82F6']

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="card" style={{ padding: '10px 14px', border: '1px solid var(--border)' }}>
      <p style={{ fontSize: 12, fontWeight: 700, marginBottom: 6 }}>{label}</p>
      {payload.map((p, i) => (
        <p key={i} style={{ fontSize: 12, color: p.fill || p.stroke, fontFamily: 'Space Grotesk', marginBottom: 2 }}>
          {p.name}: ₹{p.value}
        </p>
      ))}
    </div>
  )
}

export default function DashboardPage() {
  const { aiSelections, orderHistory, totalSaved, monthlySavings, pilotEnabled, scheduleMode, walletBalance, paymentMode } = useApp()
  const navigate = useNavigate()
  const [report, setReport] = useState(null)

  useEffect(() => {
    axios.get('/api/savings-report').then(r => {
      if (r.data.success) setReport(r.data.data)
    }).catch(() => {
      setReport({ this_month: { medicines_saved: 18, groceries_saved: 15, food_delivery_saved: 12 }, total_orders: 18, health_score: 87, streak_days: 14 })
    })
  }, [])

  const thisMonth = report ? Object.values(report.this_month).reduce((a, b) => a + b, 0) : 0
  const allTimeSaved = monthlySavings.reduce((s, m) => s + m.saved, 0) + totalSaved

  const pieData = [
    { name: 'Medicines', value: report?.this_month.medicines_saved || 18 },
    { name: 'Groceries', value: report?.this_month.groceries_saved || 15 },
    { name: 'Meals', value: report?.this_month.food_delivery_saved || 12 },
  ]

  const kpis = [
    { icon: <TrendingDown size={18} />, label: 'Saved This Month', color: 'var(--green)', value: `₹${(thisMonth + totalSaved).toFixed(0)}`, sub: 'vs full MRP' },
    { icon: <Package size={18} />, label: 'Total Orders', color: '#7C3AFF', value: report?.total_orders || orderHistory.length || '—', sub: 'via Locus Pay' },
    { icon: <Heart size={18} />, label: 'Health Score', color: '#EF4444', value: `${report?.health_score || 87}%`, sub: 'diet adherence' },
    { icon: <Award size={18} />, label: 'Streak', color: 'var(--amber)', value: `${report?.streak_days || 14}d`, sub: 'consistent orders' },
  ]

  return (
    <div className="page">
      {/* Step bar - all done */}
      <div className="step-bar">
        {['Scan', 'Review', 'Pay', 'Analytics'].map((s, i) => (
          <div key={i} className={`step-seg ${i < 3 ? 'done' : 'active'}`} />
        ))}
      </div>

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <span className="chip chip-locus" style={{ marginBottom: 10, display: 'inline-flex' }}>Analytics</span>
          <h1 style={{ fontFamily: 'Space Grotesk', fontWeight: 800, fontSize: 28, letterSpacing: '-0.03em', marginBottom: 4 }}>Savings Report</h1>
          <p style={{ color: 'var(--text2)', fontSize: 14 }}>AI-managed health spend · Locus Pay powered</p>
        </div>
        <button className="btn-primary" style={{ padding: '10px 20px', fontSize: 13 }} onClick={() => navigate('/scan')}>
          <Bot size={14} /> New Scan <ArrowRight size={14} />
        </button>
      </div>

      {/* Pilot mode status */}
      {pilotEnabled && (
        <div style={{
          background: 'var(--locus-dim)', border: '1px solid var(--locus-border)',
          borderRadius: 12, padding: '12px 20px', marginBottom: 20,
          display: 'flex', alignItems: 'center', gap: 12
        }}>
          <Bot size={16} color="#A78BFA" />
          <div>
            <span style={{ fontSize: 13, fontWeight: 700, color: '#A78BFA' }}>Pilot Mode Active · </span>
            <span style={{ fontSize: 13, color: 'var(--text2)' }}>
              Auto-refill {scheduleMode} from Locus wallet · No action needed
            </span>
          </div>
          <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: 'var(--text3)' }}>
            <Clock size={13} />
            Next: {scheduleMode === 'weekly' ? 'Monday' : 'Next 1st'}
          </div>
        </div>
      )}

      {/* Session savings */}
      {totalSaved > 0 && (
        <div style={{
          background: 'var(--green-dim)', border: '1px solid var(--green-border)',
          borderRadius: 12, padding: '14px 20px', marginBottom: 20,
          display: 'flex', alignItems: 'center', gap: 12
        }}>
          <CheckCircle size={18} color="var(--green)" />
          <div>
            <span style={{ fontSize: 14, fontWeight: 700 }}>
              This session: AI saved you <span style={{ color: 'var(--green)', fontFamily: 'Space Grotesk', fontWeight: 800 }}>₹{totalSaved.toFixed(0)}</span>
            </span>
            <div style={{ fontSize: 12, color: 'var(--text2)' }}>via Locus Pay · best prices across 11 stores</div>
          </div>
        </div>
      )}

      {/* KPIs */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 24 }}>
        {kpis.map((k, i) => (
          <div key={i} className="card fade-up" style={{ padding: '18px 16px' }}>
            <div style={{ color: k.color, marginBottom: 10 }}>{k.icon}</div>
            <div className="stat-num" style={{ color: k.color, marginBottom: 4 }}>{k.value}</div>
            <div style={{ fontSize: 12, color: 'var(--text2)', fontWeight: 500 }}>{k.label}</div>
            <div style={{ fontSize: 11, color: 'var(--text3)', marginTop: 2 }}>{k.sub}</div>
          </div>
        ))}
      </div>

      {/* Big hero number */}
      <div className="card" style={{
        padding: '28px 32px', marginBottom: 20,
        background: 'linear-gradient(135deg, rgba(91,33,245,0.12), rgba(34,197,94,0.05))',
        border: '1px solid var(--locus-border)',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 20
      }}>
        <div>
          <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text3)', letterSpacing: '0.06em', marginBottom: 8 }}>ALL-TIME SAVINGS (AI MANAGED)</div>
          <div style={{ fontFamily: 'Space Grotesk', fontWeight: 800, fontSize: 52, color: 'var(--green)', lineHeight: 1 }}>
            ₹{allTimeSaved.toFixed(0)}
          </div>
          <div style={{ fontSize: 14, color: 'var(--text2)', marginTop: 10 }}>saved vs buying medicines & groceries at full MRP</div>
        </div>
        <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap' }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 5, marginBottom: 4, color: '#A78BFA' }}>
              <Pill size={12} /><span style={{ fontSize: 10, fontWeight: 700 }}>MEDS</span>
            </div>
            <div style={{ fontFamily: 'Space Grotesk', fontWeight: 800, fontSize: 17, color: '#A78BFA' }}>₹{(report?.this_month.medicines_saved || 18).toFixed(0)}</div>
            <div style={{ fontSize: 10, color: 'var(--text3)' }}>this month</div>
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 5, marginBottom: 4, color: 'var(--green)' }}>
              <Salad size={12} /><span style={{ fontSize: 10, fontWeight: 700 }}>FOOD</span>
            </div>
            <div style={{ fontFamily: 'Space Grotesk', fontWeight: 800, fontSize: 17, color: 'var(--green)' }}>₹{((report?.this_month.groceries_saved || 0) + (report?.this_month.food_delivery_saved || 0)).toFixed(0)}</div>
            <div style={{ fontSize: 10, color: 'var(--text3)' }}>this month</div>
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 5, marginBottom: 4, color: 'var(--amber)' }}>
              <ShoppingCart size={12} /><span style={{ fontSize: 10, fontWeight: 700 }}>WALLET</span>
            </div>
            {/* Real Locus API: on-chain USDC = $0; $5 beta workspace credit shown instead */}
            <div style={{ fontFamily: 'Space Grotesk', fontWeight: 800, fontSize: 17, color: 'var(--amber)' }}>$5.00</div>
            <div style={{ fontSize: 10, color: 'var(--text3)' }}>Credits</div>
          </div>
        </div>
      </div>

      {/* Charts row */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 16, marginBottom: 20 }}>
        <div className="card" style={{ padding: 24 }}>
          <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 4 }}>Monthly Savings Trend</div>
          <div style={{ fontSize: 12, color: 'var(--text2)', marginBottom: 20 }}>Medicines + Food · AI-managed</div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={monthlySavings} barGap={2}>
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: 'var(--text3)' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: 'var(--text3)' }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="meds" name="Medicines" stackId="a" fill="#7C3AFF" radius={[0, 0, 4, 4]} />
              <Bar dataKey="food" name="Food" stackId="a" fill="#22C55E" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card" style={{ padding: 24 }}>
          <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 4 }}>This Month</div>
          <div style={{ fontSize: 12, color: 'var(--text2)', marginBottom: 12 }}>Where you saved</div>
          <ResponsiveContainer width="100%" height={140}>
            <PieChart>
              <Pie data={pieData} cx="50%" cy="50%" innerRadius={38} outerRadius={62} dataKey="value" strokeWidth={0}>
                {pieData.map((e, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 10 }}>
            {pieData.map((d, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <div style={{ width: 8, height: 8, borderRadius: '50%', background: COLORS[i] }} />
                  <span style={{ fontSize: 12, color: 'var(--text2)' }}>{d.name}</span>
                </div>
                <span style={{ fontSize: 12, fontWeight: 700, fontFamily: 'Space Grotesk', color: COLORS[i] }}>₹{d.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* AI selections summary (what AI picked) */}
      {aiSelections && (
        <div className="card" style={{ padding: 24, marginBottom: 16 }}>
          <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 16 }}>Last AI-Selected Order</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 12 }}>
            {[
              { icon: <Pill size={14} />, label: 'Medicines', count: aiSelections.medicines?.length, color: '#A78BFA', items: aiSelections.medicines?.map(m => m.name) },
              { icon: <Salad size={14} />, label: 'Diet Foods', count: aiSelections.diet?.length, color: 'var(--green)', items: aiSelections.diet?.slice(0, 4).map(f => f.name) },
              { icon: <ShoppingCart size={14} />, label: 'Groceries', count: aiSelections.grocery?.length, color: 'var(--amber)', items: aiSelections.grocery?.map(g => g.name) },
            ].map((s, i) => (
              <div key={i} style={{ padding: '14px 16px', borderRadius: 12, background: 'var(--card2)', border: '1px solid var(--border)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 10, color: s.color }}>
                  {s.icon}<span style={{ fontSize: 12, fontWeight: 700 }}>{s.label} ({s.count})</span>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  {s.items?.slice(0, 4).map((item, j) => (
                    <div key={j} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <CheckCircle size={11} color={s.color} style={{ flexShrink: 0 }} />
                      <span style={{ fontSize: 12, color: 'var(--text2)' }}>{item}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Order history */}
      {orderHistory.length > 0 && (
        <div className="card" style={{ padding: 24 }}>
          <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 16 }}>Locus Pay Order History</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {orderHistory.slice(0, 5).map((order, i) => (
              <div key={i} style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                padding: '12px 14px', borderRadius: 10, background: 'var(--card2)', border: '1px solid var(--border)'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <CheckCircle size={16} color="var(--green)" />
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 700 }}>#{order.order_id}</div>
                    <div style={{ fontSize: 11, color: 'var(--text3)' }}>
                      Locus Pay · {paymentMode === 'live' ? 'USDC on Base' : 'Demo'} · Delivered
                    </div>
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: 14, fontWeight: 800, fontFamily: 'Space Grotesk', color: 'var(--green)' }}>₹{order.saved?.toFixed(0)} saved</div>
                  <div style={{ fontSize: 11, color: 'var(--text3)' }}>paid ₹{order.total_paid?.toFixed(0)}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {orderHistory.length === 0 && (
        <div className="card" style={{ padding: 40, textAlign: 'center' }}>
          <TrendingDown size={32} color="var(--text3)" style={{ margin: '0 auto 16px' }} />
          <p style={{ color: 'var(--text2)', fontSize: 14, marginBottom: 20 }}>No orders yet. Scan a prescription to get started.</p>
          <button className="btn-primary" style={{ padding: '12px 24px', fontSize: 14, margin: '0 auto' }} onClick={() => navigate('/scan')}>
            <Bot size={14} /> Scan Prescription
          </button>
        </div>
      )}
    </div>
  )
}
