import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowRight, Zap, Bot, BarChart2, ShieldCheck, Clock, Cpu, HeartPulse, Pill, Salad, ShoppingCart, Sparkles } from 'lucide-react'
import { useApp } from '../context/AppContext.jsx'

function LocusLogo({ size = 32, style = {} }) {
  return (
    <img src="/locus-logo.webp" alt="Locus" width={size} height={size}
      style={{ filter: 'brightness(0) invert(1) sepia(1) saturate(10) hue-rotate(230deg)', ...style }} />
  )
}

const FEATURES = [
  { icon: <Bot size={18} />, title: 'AI reads your prescription', desc: 'Upload or type — AI identifies medicines & builds a personalised health diet plan instantly.' },
  { icon: <Cpu size={18} />, title: 'Auto-selects everything', desc: 'Best medicines, diet foods & groceries selected automatically. Cook at home or order diet meals via Swiggy/Zomato.' },
  { icon: <Zap size={18} />, title: 'Pilot Mode schedules orders', desc: 'Set weekly or monthly auto-refill. Locus Pay handles payments hands-free.' },
  { icon: <BarChart2 size={18} />, title: 'Savings analytics', desc: 'See what AI picked, what you saved vs MRP, and your health score over time.' },
]

const STEPS = [
  { n: '01', title: 'Scan prescription', desc: 'Photo or text input' },
  { n: '02', title: 'AI picks everything', desc: 'Meds, meals & grocery auto-selected' },
  { n: '03', title: 'Review AI choices', desc: 'See what & why AI selected' },
  { n: '04', title: 'Pay with Locus', desc: 'One tap · wallet deducted' },
]

export default function HomePage() {
  const navigate = useNavigate()
  const { setPaymentMode, walletBalance } = useApp()
  const [hoverDemo, setHoverDemo] = useState(false)
  const [hoverLive, setHoverLive] = useState(false)

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)' }}>
      {/* Hero */}
      <div style={{
        maxWidth: 1080, margin: '0 auto', padding: '80px 20px 60px',
        display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 60, alignItems: 'center'
      }}>
        <div className="fade-up">
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: 8,
            background: 'var(--locus-dim)', border: '1px solid var(--locus-border)',
            borderRadius: 100, padding: '5px 16px', marginBottom: 28
          }}>
            <LocusLogo size={14} />
            <span style={{ fontSize: 12, fontWeight: 700, color: '#A78BFA' }}>Locus Paygentic Hackathon #2</span>
          </div>

          <h1 style={{
            fontFamily: 'Space Grotesk', fontWeight: 800,
            fontSize: 'clamp(2.2rem,5vw,3.6rem)', lineHeight: 1.08,
            letterSpacing: '-0.04em', marginBottom: 22
          }}>
            Your health.<br />
            <span style={{ color: '#7C3AFF' }}>AI-managed.</span><br />
            Auto-paid.
          </h1>

          <p style={{ fontSize: 16, color: 'var(--text2)', lineHeight: 1.75, marginBottom: 36, maxWidth: 440 }}>
            Upload your prescription. AI reads it, builds your diet plan, auto-selects the best products,
            and pays via <strong style={{ color: '#A78BFA' }}>Locus Pay</strong> — weekly or monthly, automatically.
          </p>

          {/* TWO CTA SECTIONS */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

            {/* DEMO section */}
            <div style={{
              padding: 20, borderRadius: 16,
              background: 'var(--card)', border: '1px solid var(--border2)'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
                <div style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--green)', animation: 'pulse 1.5s infinite' }} />
                <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--green)', letterSpacing: '0.05em' }}>DEMO MODE · Ready now</span>
              </div>
              <p style={{ fontSize: 13, color: 'var(--text2)', marginBottom: 14, lineHeight: 1.5 }}>
                Full working demo with mock Locus Pay wallet. No API key needed — experience the complete flow instantly.
              </p>
              <button className="btn-green" style={{ padding: '12px 24px', fontSize: 14, width: '100%' }}
                onClick={() => { setPaymentMode('demo'); navigate('/scan') }}>
                <HeartPulse size={16} /> Try Demo Now <ArrowRight size={15} />
              </button>
            </div>

            {/* LIVE API section */}
            <div style={{
              padding: 20, borderRadius: 16,
              background: 'var(--locus-dim)', border: '1px solid var(--locus-border)'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
                <LocusLogo size={14} />
                <span style={{ fontSize: 12, fontWeight: 700, color: '#A78BFA', letterSpacing: '0.05em' }}>LIVE MODE · Real Locus Pay API</span>
              </div>
              <p style={{ fontSize: 13, color: 'var(--text2)', marginBottom: 14, lineHeight: 1.5 }}>
                Connect your <code style={{ background: 'var(--card2)', padding: '1px 6px', borderRadius: 4, fontSize: 12 }}>claw_*</code> API key from{' '}
                <a href="https://beta.paywithlocus.com" target="_blank" rel="noreferrer"
                  style={{ color: '#A78BFA', textDecoration: 'none', fontWeight: 600 }}>beta.paywithlocus.com</a>.
                Real USDC transactions on Base.
              </p>
              <button className="btn-primary" style={{ padding: '12px 24px', fontSize: 14, width: '100%' }}
                onClick={() => { setPaymentMode('live'); navigate('/api-setup') }}>
                <LocusLogo size={14} /> Connect Locus Pay API <ArrowRight size={15} />
              </button>
            </div>
          </div>
        </div>

        {/* Right — visual */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }} className="fade-up">
          {/* Mock wallet card */}
          <div style={{
            borderRadius: 20, padding: '24px 28px',
            background: 'linear-gradient(135deg, #2D1B69, #1a1040)',
            border: '1px solid var(--locus-border)',
            boxShadow: '0 0 60px rgba(91,33,245,0.25)',
            animation: 'float 4s ease-in-out infinite'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 }}>
              <div>
                <div style={{ fontSize: 11, fontWeight: 700, color: 'rgba(255,255,255,0.4)', letterSpacing: '0.08em', marginBottom: 4 }}>LOCUS PAY WALLET</div>
                <div style={{ fontFamily: 'Space Grotesk', fontWeight: 800, fontSize: 32, color: '#fff' }}>
                  ${walletBalance.toFixed(2)}
                </div>
                <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.45)', marginTop: 2 }}>USDC · Base Network</div>
              </div>
              <LocusLogo size={36} />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.35)', marginBottom: 2 }}>AUTO-PAY SCHEDULE</div>
                <div style={{ fontSize: 13, fontWeight: 700, color: '#A78BFA' }}>Weekly · Every Monday</div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <div className="dot-live" />
                <span style={{ fontSize: 11, fontWeight: 600, color: 'rgba(255,255,255,0.5)' }}>Active</span>
              </div>
            </div>
          </div>

          {/* AI selection preview cards */}
          {[
            { icon: <Salad size={22} color="var(--green)" />, name: 'Spinach + Lentils', tag: 'Iron-rich diet', savings: '₹42 saved', color: 'var(--green)', bg: 'rgba(34,197,94,0.12)' },
            { icon: <Pill size={22} color="#A78BFA" />, name: 'Ferrous Sulfate 325mg', tag: 'Best price: Apollo', savings: '₹38 saved', color: '#A78BFA', bg: 'rgba(124,58,255,0.12)' },
            { icon: <ShoppingCart size={22} color="var(--amber)" />, name: '6 grocery items', tag: 'Zepto — fastest delivery', savings: '₹120 saved', color: 'var(--amber)', bg: 'rgba(245,158,11,0.12)' },
          ].map((item, i) => (
            <div key={i} style={{
              display: 'flex', alignItems: 'center', gap: 12,
              padding: '12px 16px', borderRadius: 12,
              background: 'var(--card)', border: '1px solid var(--border)',
              animation: `fadeUp 0.5s ease ${i * 0.12}s forwards`, opacity: 0
            }}>
              <div style={{ width: 42, height: 42, borderRadius: 10, background: item.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>{item.icon}</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13, fontWeight: 700 }}>{item.name}</div>
                <div style={{ fontSize: 11, color: 'var(--text3)' }}>{item.tag}</div>
              </div>
              <div style={{ fontSize: 12, fontWeight: 800, color: item.color, fontFamily: 'Space Grotesk' }}>{item.savings}</div>
              <div style={{
                width: 20, height: 20, borderRadius: '50%', background: item.color,
                display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
              }}>
                <span style={{ fontSize: 10, color: '#000', fontWeight: 900 }}>✓</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* How it works */}
      <div style={{ background: 'var(--bg2)', borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)', padding: '60px 20px' }}>
        <div style={{ maxWidth: 1080, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: 40 }}>
            <span className="chip chip-locus" style={{ marginBottom: 12 }}>How it works</span>
            <h2 style={{ fontFamily: 'Space Grotesk', fontWeight: 800, fontSize: 28, letterSpacing: '-0.03em' }}>
              AI does everything. You just confirm.
            </h2>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 16 }}>
            {STEPS.map((s, i) => (
              <div key={i} style={{ textAlign: 'center', padding: '24px 20px', borderRadius: 16, background: 'var(--card)', border: '1px solid var(--border)' }}>
                <div style={{
                  width: 44, height: 44, borderRadius: 12, background: 'var(--locus-dim)', border: '1px solid var(--locus-border)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px',
                  fontFamily: 'Space Grotesk', fontWeight: 800, fontSize: 16, color: '#A78BFA'
                }}>{s.n}</div>
                <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 6 }}>{s.title}</div>
                <div style={{ fontSize: 12, color: 'var(--text3)' }}>{s.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Features */}
      <div style={{ maxWidth: 1080, margin: '0 auto', padding: '60px 20px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,1fr)', gap: 16 }}>
          {FEATURES.map((f, i) => (
            <div key={i} className="card" style={{ padding: '24px 28px', display: 'flex', gap: 16 }}>
              <div style={{
                width: 44, height: 44, borderRadius: 12, flexShrink: 0,
                background: 'var(--locus-dim)', border: '1px solid var(--locus-border)',
                display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#A78BFA'
              }}>{f.icon}</div>
              <div>
                <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 6 }}>{f.title}</div>
                <div style={{ fontSize: 13, color: 'var(--text2)', lineHeight: 1.6 }}>{f.desc}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Hackathon badge */}
        <div style={{
          marginTop: 40, padding: '20px 28px', borderRadius: 16,
          background: 'var(--locus-dim)', border: '1px solid var(--locus-border)',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <LocusLogo size={28} />
            <div>
              <div style={{ fontFamily: 'Space Grotesk', fontWeight: 800, fontSize: 16, color: '#A78BFA' }}>Locus Paygentic Hackathon #2</div>
              <div style={{ fontSize: 13, color: 'var(--text2)' }}>Week 2 · BuildWithLocus · $1,000 prize pool</div>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <span className="chip chip-green">Week 2</span>
            <span className="chip chip-locus">$1,000 Prize</span>
          </div>
        </div>
      </div>
    </div>
  )
}
