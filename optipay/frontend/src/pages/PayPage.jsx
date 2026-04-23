import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../context/AppContext.jsx'
import toast from 'react-hot-toast'
import axios from 'axios'
import { CheckCircle, Wallet, Zap, ArrowRight, ShieldCheck, Clock, Bot, Calendar, ExternalLink } from 'lucide-react'

// ✅ CORRECT beta API base
const LOCUS_API = 'https://beta-api.paywithlocus.com/api'

function LocusLogo({ size = 20, white = false }) {
  return (
    <img src="/locus-logo.webp" alt="Locus" width={size} height={size}
      style={{ filter: white ? 'brightness(0) invert(1)' : 'brightness(0) invert(1) sepia(1) saturate(10) hue-rotate(230deg)' }} />
  )
}

function SuccessModal({ order, onClose }) {
  const saved = order.saved || 0
  return (
    <div style={{
      position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.9)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      zIndex: 1000, backdropFilter: 'blur(12px)', padding: 20
    }}>
      <div className="card" style={{
        width: '100%', maxWidth: 440, padding: 40, textAlign: 'center',
        border: '1px solid var(--locus-border)',
        boxShadow: '0 0 100px rgba(91,33,245,0.3)'
      }}>
        <div style={{
          width: 88, height: 88, borderRadius: '50%',
          background: 'var(--green-dim)', border: '3px solid var(--green)',
          margin: '0 auto 24px',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <CheckCircle size={44} color="var(--green)" />
        </div>

        <div style={{
          display: 'inline-flex', alignItems: 'center', gap: 8,
          background: 'var(--locus-dim)', border: '1px solid var(--locus-border)',
          borderRadius: 100, padding: '5px 16px', marginBottom: 16
        }}>
          <LocusLogo size={14} />
          <span style={{ fontSize: 12, fontWeight: 700, color: '#A78BFA' }}>
            {order.isLive ? 'LOCUS PAY · ON-CHAIN CONFIRMED' : 'LOCUS PAY · DEMO CONFIRMED'}
          </span>
        </div>

        <h2 style={{ fontFamily: 'Space Grotesk', fontWeight: 800, fontSize: 24, marginBottom: 6 }}>Order Placed!</h2>
        <div style={{ fontSize: 12, color: 'var(--text3)', fontFamily: 'Space Grotesk', marginBottom: 28 }}>#{order.order_id}</div>

        {order.tx_id && (
          <div style={{
            padding: '8px 14px', borderRadius: 8, marginBottom: 16,
            background: 'var(--locus-dim)', border: '1px solid var(--locus-border)',
            fontSize: 11, color: '#A78BFA', fontFamily: 'Space Grotesk'
          }}>
            TX: {order.tx_id.slice(0, 20)}...
          </div>
        )}

        <div style={{
          background: 'var(--green-dim)', border: '1px solid var(--green-border)',
          borderRadius: 16, padding: '20px', marginBottom: 24
        }}>
          <div style={{ fontSize: 12, color: 'var(--text2)', marginBottom: 6 }}>AI saved you</div>
          <div style={{ fontFamily: 'Space Grotesk', fontWeight: 800, fontSize: 40, color: 'var(--green)', lineHeight: 1 }}>
            ₹{saved.toFixed(0)}
          </div>
          <div style={{ fontSize: 12, color: 'var(--text3)', marginTop: 6 }}>vs buying at full MRP</div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 28 }}>
          {[
            { label: 'Total paid', val: `₹${order.total_paid?.toFixed(2) || '18.00'}` },
            { label: 'USDC deducted', val: `$${((order.total_paid || 18) / 83).toFixed(2)}`, style: { color: '#A78BFA', fontWeight: 700 } },
            { label: 'Payment', val: order.isLive ? 'Locus Pay (Live)' : 'Locus Pay (Demo)', style: { color: '#A78BFA', fontWeight: 700 } },
            { label: 'Delivery ETA', val: '30–45 min' },
          ].map((r, i) => (
            <div key={i} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
              <span style={{ color: 'var(--text2)' }}>{r.label}</span>
              <span style={{ fontWeight: 700, fontFamily: 'Space Grotesk', ...r.style }}>{r.val}</span>
            </div>
          ))}
        </div>

        {order.nextRefill && (
          <div style={{
            padding: '12px 16px', borderRadius: 12, marginBottom: 20,
            background: 'var(--locus-dim)', border: '1px solid var(--locus-border)',
            display: 'flex', alignItems: 'center', gap: 10
          }}>
            <Bot size={16} color="#A78BFA" />
            <div style={{ textAlign: 'left' }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: '#A78BFA' }}>Pilot Mode Active</div>
              <div style={{ fontSize: 12, color: 'var(--text2)' }}>Next auto-refill: {order.nextRefill}</div>
            </div>
          </div>
        )}

        <button className="btn-primary" style={{ width: '100%', padding: '14px', fontSize: 15 }} onClick={onClose}>
          View Analytics <ArrowRight size={15} />
        </button>
      </div>
    </div>
  )
}

export default function PayPage() {
  const { aiSelections, walletBalance, addOrder, paymentMode, locusApiKey, scheduleMode, pilotEnabled, foodMode } = useApp()
  const navigate = useNavigate()
  const [paying, setPaying] = useState(false)
  const [success, setSuccess] = useState(null)
  const [txStatus, setTxStatus] = useState('')

  if (!aiSelections) {
    return (
      <div className="page" style={{ textAlign: 'center', paddingTop: 80 }}>
        <p style={{ color: 'var(--text2)', marginBottom: 20 }}>No order to pay. Go back to Scan.</p>
        <button className="btn-primary" style={{ padding: '12px 24px', margin: '0 auto' }} onClick={() => navigate('/scan')}>
          Scan Prescription
        </button>
      </div>
    )
  }

  // Meal prices matching ReviewPage MEALS constant
  const MEALS_TOTAL = foodMode === 'order' ? (129 + 109 + 159) : 0
  const MEALS_SAVINGS = foodMode === 'order' ? ((149 - 129) + (129 - 109) + (179 - 159)) : 0

  const { total_optimised, savings, medicines, grocery } = aiSelections
  const totalINR = (total_optimised || 18) + MEALS_TOTAL
  const totalSavings = (savings || 298) + MEALS_SAVINGS
  const totalUSDC = totalINR / 83
  const usdcFormatted = totalUSDC.toFixed(2)
  const hasFunds = walletBalance >= totalUSDC
  const isLive = paymentMode === 'live' && !!locusApiKey

  const pay = async () => {
    if (!hasFunds) { toast.error(`Insufficient balance. Need $${usdcFormatted} USDC`); return }
    setPaying(true)
    setTxStatus('Initiating payment...')

    try {
      let tx_id = null

      if (isLive) {
        
        setTxStatus('Sending to Locus Pay API...')
        const res = await axios.post(`${LOCUS_API}/pay/send`, {
          amount: parseFloat(usdcFormatted),
          memo: `OptiPay Health AI Order — ${new Date().toLocaleDateString()}`,
        }, {
          headers: {
            Authorization: `Bearer ${locusApiKey}`,
            'Content-Type': 'application/json'
          },
          timeout: 30000
        })

        if (!res.data.success) {
          throw new Error(res.data.error || res.data.message || 'Payment API returned failure')
        }

        tx_id = res.data.data?.transaction_id || res.data.data?.id

        // Handle PENDING_APPROVAL
        if (res.data.data?.status === 'PENDING_APPROVAL' && res.data.data?.approval_url) {
          setPaying(false)
          setTxStatus('')
          toast('Payment needs approval — opening approval link', { icon: '🔑', duration: 5000 })
          window.open(res.data.data.approval_url, '_blank')
          return
        }

        setTxStatus('Transaction queued on Base...')
        await new Promise(r => setTimeout(r, 1000))

      } else {
        // Demo mode — simulate
        setTxStatus('Simulating Locus Pay...')
        await new Promise(r => setTimeout(r, 2200))
      }

      const orderId = 'OP-' + Date.now().toString(36).toUpperCase()
      const nextRefill = pilotEnabled
        ? scheduleMode === 'weekly' ? 'Next Monday' : 'Next 1st'
        : null

      const order = {
        order_id: orderId,
        saved: totalSavings,
        total_paid: totalINR,
        total_inr: totalINR,
        nextRefill,
        tx_id,
        isLive
      }
      addOrder(order)
      setSuccess(order)

    } catch (e) {
      const code = e.response?.status
      const msg = e.response?.data?.message || e.response?.data?.error || e.message
      if (code === 403) {
        toast.error('Spending limit reached — increase limit in Locus dashboard')
      } else if (code === 401) {
        toast.error('API key invalid — reconnect in API Setup')
      } else if (code === 429) {
        toast.error('Rate limited — wait a moment and try again')
      } else {
        toast.error(`Payment failed: ${msg || 'Unknown error'}`)
      }
    } finally {
      setPaying(false)
      setTxStatus('')
    }
  }

  return (
    <div className="page">
      {success && (
        <SuccessModal order={success} onClose={() => { setSuccess(null); navigate('/dashboard') }} />
      )}

      {/* Step bar */}
      <div className="step-bar">
        {['Scan', 'Review', 'Pay', 'Analytics'].map((s, i) => (
          <div key={i} className={`step-seg ${i < 2 ? 'done' : i === 2 ? 'active' : ''}`} />
        ))}
      </div>

      <div style={{ marginBottom: 28 }}>
        <span className="chip chip-locus" style={{ marginBottom: 10, display: 'inline-flex' }}>Step 3 — Pay</span>
        <h1 style={{ fontFamily: 'Space Grotesk', fontWeight: 800, fontSize: 28, letterSpacing: '-0.03em', marginBottom: 6 }}>
          Pay with Locus
        </h1>
        <p style={{ color: 'var(--text2)', fontSize: 14 }}>
          {isLive ? 'Real USDC transaction on Base network via Locus Pay API' : 'Demo simulation — no real payment'}
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 360px', gap: 24, alignItems: 'start' }}>
        {/* Left */}
        <div>
          {/* Wallet card */}
          <div style={{
            borderRadius: 20, padding: '28px 32px', marginBottom: 20,
            background: 'linear-gradient(135deg, #2D1B69, #1a1040)',
            border: '1px solid var(--locus-border)',
            boxShadow: '0 0 40px rgba(91,33,245,0.2)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 28 }}>
              <div>
                <div style={{ fontSize: 11, fontWeight: 700, color: 'rgba(255,255,255,0.4)', letterSpacing: '0.08em', marginBottom: 6 }}>LOCUS PAY WALLET</div>
                <div style={{ fontFamily: 'Space Grotesk', fontWeight: 800, fontSize: 36, color: '#fff' }}>
                  ${walletBalance.toFixed(2)}
                </div>
                <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.4)', marginTop: 4 }}>Workspace Credits · Locus Pay</div>
              </div>
              <LocusLogo size={40} white />
            </div>
            <div style={{ borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: 20, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.35)', marginBottom: 4 }}>Deducting this order</div>
                <div style={{ fontFamily: 'Space Grotesk', fontWeight: 800, fontSize: 22, color: hasFunds ? '#A78BFA' : '#EF4444' }}>
                  −${usdcFormatted} USDC
                </div>
                <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.35)', marginTop: 2 }}>≈ ₹{totalINR.toFixed(0)}</div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.35)', marginBottom: 4 }}>After payment</div>
                <div style={{ fontFamily: 'Space Grotesk', fontWeight: 700, fontSize: 18, color: '#fff' }}>
                  ${Math.max(0, walletBalance - totalUSDC).toFixed(2)}
                </div>
              </div>
            </div>
          </div>

          {/* Mode badge */}
          <div style={{
            padding: '12px 16px', borderRadius: 12, marginBottom: 16,
            background: isLive ? 'var(--locus-dim)' : 'rgba(34,197,94,0.08)',
            border: `1px solid ${isLive ? 'var(--locus-border)' : 'var(--green-border)'}`,
            display: 'flex', alignItems: 'center', gap: 10
          }}>
            {isLive ? <LocusLogo size={16} /> : <ShieldCheck size={16} color="var(--green)" />}
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: isLive ? '#A78BFA' : 'var(--green)' }}>
                {isLive ? 'Live Mode — Real USDC transaction' : 'Demo Mode — Simulated transaction'}
              </div>
              <div style={{ fontSize: 12, color: 'var(--text2)' }}>
                {isLive
                  ? `beta-api.paywithlocus.com · Key: ${locusApiKey.slice(0, 12)}...`
                  : 'No real payment. Safe to test anytime.'}
              </div>
            </div>
            {!isLive && (
              <button
                onClick={() => navigate('/api-setup')}
                style={{
                  padding: '6px 12px', borderRadius: 8, background: 'var(--locus-dim)',
                  border: '1px solid var(--locus-border)', color: '#A78BFA',
                  fontSize: 11, fontWeight: 700, cursor: 'pointer', fontFamily: 'Plus Jakarta Sans',
                  display: 'flex', alignItems: 'center', gap: 4, whiteSpace: 'nowrap'
                }}
              >
                <ExternalLink size={10} /> Go Live
              </button>
            )}
          </div>

          {/* Pilot schedule */}
          {pilotEnabled && (
            <div className="card" style={{ padding: '14px 18px', marginBottom: 16, border: '1px solid var(--locus-border)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <Bot size={16} color="#A78BFA" />
                <div>
                  <div style={{ fontSize: 13, fontWeight: 700, color: '#A78BFA' }}>Pilot Mode Active</div>
                  <div style={{ fontSize: 12, color: 'var(--text2)' }}>
                    Auto-refill {scheduleMode} · No approval needed · Wallet charged automatically
                  </div>
                </div>
                <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 6, color: 'var(--text3)', fontSize: 12 }}>
                  {scheduleMode === 'weekly' ? <Clock size={13} /> : <Calendar size={13} />}
                  {scheduleMode === 'weekly' ? 'Every Monday' : 'Monthly'}
                </div>
              </div>
            </div>
          )}

          <div style={{ display: 'flex', gap: 10, alignItems: 'center', padding: '10px 0' }}>
            <ShieldCheck size={14} color="var(--text3)" />
            <span style={{ fontSize: 12, color: 'var(--text3)' }}>Transactions secured on Base network · No card details stored</span>
          </div>
        </div>

        {/* Right — confirm */}
        <div style={{ position: 'sticky', top: 72 }}>
          <div className="card" style={{ padding: 24, border: '1px solid var(--border2)' }}>
            <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 18 }}>Order Breakdown</div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 16, paddingBottom: 16, borderBottom: '1px solid var(--border)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
                <span style={{ color: 'var(--text2)' }}>💊 Medicines ×{medicines?.length || 3}</span>
                <span style={{ fontFamily: 'Space Grotesk', fontWeight: 600 }}>
                  ₹{medicines?.reduce((s, m) => s + (m.recommended?.final_price || 89) * (m.qty || 1), 0)?.toFixed(0) || '332'}
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
                <span style={{ color: 'var(--text2)' }}>🛒 Grocery ×{grocery?.length || 3}</span>
                <span style={{ fontFamily: 'Space Grotesk', fontWeight: 600 }}>
                  ₹{grocery?.reduce((s, g) => s + (g.recommended?.final_price || 60) * (g.qty || 1), 0)?.toFixed(0) || '182'}
                </span>
              </div>
              {foodMode === 'order' && (
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
                  <span style={{ color: 'var(--text2)' }}>🍱 Food delivery ×3 meals</span>
                  <span style={{ fontFamily: 'Space Grotesk', fontWeight: 600 }}>₹{MEALS_TOTAL}</span>
                </div>
              )}
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
                <span style={{ color: 'var(--green)', fontWeight: 600 }}>AI savings</span>
                <span style={{ fontFamily: 'Space Grotesk', fontWeight: 700, color: 'var(--green)' }}>−₹{totalSavings.toFixed(0)}</span>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
              <span style={{ fontWeight: 800, fontSize: 16 }}>Total (INR)</span>
              <span style={{ fontFamily: 'Space Grotesk', fontWeight: 800, fontSize: 20, color: '#A78BFA' }}>₹{totalINR.toFixed(0)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 24 }}>
              <span style={{ fontSize: 13, color: 'var(--text3)' }}>Credits Used</span>
              <span style={{ fontFamily: 'Space Grotesk', fontWeight: 700, fontSize: 15, color: 'var(--text2)' }}>${usdcFormatted}</span>
            </div>

            {!hasFunds && (
              <div style={{
                padding: '10px 14px', borderRadius: 10, marginBottom: 14,
                background: 'var(--red-dim)', border: '1px solid rgba(239,68,68,0.2)',
                fontSize: 12, color: '#FCA5A5'
              }}>
                ⚠ Insufficient balance. Need ${usdcFormatted} USDC.
                {isLive && <a href="https://beta.paywithlocus.com" target="_blank" rel="noreferrer" style={{ color: '#FCA5A5', marginLeft: 4 }}>Top up →</a>}
              </div>
            )}

            {txStatus && (
              <div style={{
                padding: '8px 12px', borderRadius: 8, marginBottom: 12,
                background: 'var(--locus-dim)', border: '1px solid var(--locus-border)',
                fontSize: 12, color: '#A78BFA', display: 'flex', alignItems: 'center', gap: 8
              }}>
                <div className="spinner" style={{ borderColor: 'rgba(167,139,250,0.3)', borderTopColor: '#A78BFA', width: 12, height: 12 }} />
                {txStatus}
              </div>
            )}

            <button
              onClick={pay}
              disabled={paying || !hasFunds}
              style={{
                width: '100%', padding: '16px', borderRadius: 14,
                background: paying ? 'var(--locus-dim)' : 'var(--locus)',
                border: 'none', cursor: paying || !hasFunds ? 'not-allowed' : 'pointer',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12,
                fontFamily: 'Space Grotesk', fontWeight: 800, fontSize: 17, color: '#fff',
                transition: 'all 0.2s',
                boxShadow: !paying && hasFunds ? '0 6px 28px rgba(91,33,245,0.5)' : 'none',
                marginBottom: 10, opacity: !hasFunds ? 0.5 : 1
              }}
            >
              {paying
                ? <><div className="spinner" style={{ borderColor: 'rgba(255,255,255,0.3)', borderTopColor: '#fff' }} />Processing...</>
                : <><LocusLogo size={22} white />Pay with Locus<Zap size={18} /></>
              }
            </button>

            <div style={{ textAlign: 'center', fontSize: 11, color: 'var(--text3)' }}>
              {isLive
                ? 'Real USDC on Base network · Instant confirmation'
                : 'Demo mode · No real payment made'}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
