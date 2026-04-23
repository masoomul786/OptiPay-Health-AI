import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../context/AppContext.jsx'
import { ArrowRight, Bot, Pill, Salad, ShoppingCart, Calendar, Clock, CheckCircle, ChevronDown, ChevronUp, Info, UtensilsCrossed, Truck, MapPin, Star, Brain, AlertTriangle, User, Leaf, Drumstick, Sparkles } from 'lucide-react'

const FOOD_IMAGES = {
  vegetable: 'https://images.unsplash.com/photo-1518843875459-f738682238a6?w=60&h=60&fit=crop',
  fruit: 'https://images.unsplash.com/photo-1610832958506-aa56368176cf?w=60&h=60&fit=crop',
  protein: 'https://images.unsplash.com/photo-1467003909585-2f8a72700288?w=60&h=60&fit=crop',
  grain: 'https://images.unsplash.com/photo-1536304993881-ff86e0c4c7ac?w=60&h=60&fit=crop',
  dairy: 'https://images.unsplash.com/photo-1550583724-b2692b85b150?w=60&h=60&fit=crop',
  nuts: 'https://images.unsplash.com/photo-1508061253366-f7da158b6d46?w=60&h=60&fit=crop',
  legume: 'https://images.unsplash.com/photo-1515543904379-3d757afe72e4?w=60&h=60&fit=crop',
  default: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=60&h=60&fit=crop',
}

function Section({ title, icon, children, count, color = 'var(--locus)' }) {
  const [open, setOpen] = useState(true)
  return (
    <div className="card" style={{ marginBottom: 16, overflow: 'hidden' }}>
      <button onClick={() => setOpen(!open)} style={{
        width: '100%', padding: '16px 20px', display: 'flex', alignItems: 'center', gap: 12,
        background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left'
      }}>
        <div style={{
          width: 36, height: 36, borderRadius: 10, flexShrink: 0,
          background: `${color}20`, border: `1px solid ${color}40`,
          display: 'flex', alignItems: 'center', justifyContent: 'center', color
        }}>{icon}</div>
        <div style={{ flex: 1 }}>
          <span style={{ fontWeight: 700, fontSize: 15, color: 'var(--text)' }}>{title}</span>
          <span style={{ marginLeft: 8, fontSize: 12, color: 'var(--text3)' }}>{count} selected by AI</span>
        </div>
        <div style={{ color: 'var(--text3)' }}>{open ? <ChevronUp size={16} /> : <ChevronDown size={16} />}</div>
      </button>
      {open && <div style={{ padding: '0 20px 20px' }}>{children}</div>}
    </div>
  )
}

// AI-discounted meal prices (reduced ₹10–20 from platform price)
const MEALS = [
  { name: 'Dal Palak + Brown Rice', platform: 'Swiggy', rest: 'NutriBox Kitchen', rating: 4.5, mrpPrice: 149, price: 129, tag: 'Iron + Folate rich', delivery: '25 min', color: '#FC8019' },
  { name: 'Moong Dal Cheela + Mint Chutney', platform: 'Zomato', rest: 'Healthy Bites', rating: 4.3, mrpPrice: 129, price: 109, tag: 'High protein, low GI', delivery: '30 min', color: '#E30F59' },
  { name: 'Spinach Paneer Wrap', platform: 'Swiggy', rest: 'Green Bowl Co.', rating: 4.6, mrpPrice: 179, price: 159, tag: 'Calcium + Iron boost', delivery: '20 min', color: '#FC8019' },
]
const MEALS_TOTAL = MEALS.reduce((s, m) => s + m.price, 0)
const MEALS_MRP = MEALS.reduce((s, m) => s + m.mrpPrice, 0)
const MEALS_SAVINGS = MEALS_MRP - MEALS_TOTAL

export default function ReviewPage() {
  const { aiSelections, scheduleMode, setScheduleMode, pilotEnabled, setPilotEnabled, foodMode, setFoodMode } = useApp()
  const navigate = useNavigate()

  if (!aiSelections) {
    return (
      <div className="page" style={{ textAlign: 'center', paddingTop: 80 }}>
        <Bot size={40} color="var(--text3)" style={{ margin: '0 auto 16px' }} />
        <p style={{ color: 'var(--text2)', marginBottom: 20 }}>No AI selections yet. Please scan a prescription first.</p>
        <button className="btn-primary" style={{ padding: '12px 24px', fontSize: 14, margin: '0 auto' }} onClick={() => navigate('/scan')}>
          Go to Scan
        </button>
      </div>
    )
  }

  const { medicines, diet, grocery, summary, conditions, total_mrp, total_optimised, savings, ai_reasoning, deficiencies, diet_insight, diet_preference } = aiSelections

  return (
    <div className="page">
      {/* Step bar */}
      <div className="step-bar">
        {['Scan', 'Review', 'Pay', 'Analytics'].map((s, i) => (
          <div key={i} className={`step-seg ${i === 0 ? 'done' : i === 1 ? 'active' : ''}`} />
        ))}
      </div>

      <div style={{ marginBottom: 28 }}>
        <span className="chip chip-locus" style={{ marginBottom: 10, display: 'inline-flex' }}>Step 2 — Review</span>
        <h1 style={{ fontFamily: 'Space Grotesk', fontWeight: 800, fontSize: 28, letterSpacing: '-0.03em', marginBottom: 6 }}>
          What AI selected for you
        </h1>
        <p style={{ color: 'var(--text2)', fontSize: 14 }}>Everything was chosen automatically. Review below — then confirm & pay.</p>
      </div>

      {/* Summary bar */}
      <div style={{
        display: 'flex', gap: 16, marginBottom: 24, flexWrap: 'wrap',
        padding: '16px 20px', borderRadius: 16,
        background: 'linear-gradient(135deg, var(--locus-dim), rgba(34,197,94,0.05))',
        border: '1px solid var(--locus-border)'
      }}>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 12, color: 'var(--text3)', marginBottom: 4 }}>Conditions detected</div>
          <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--text)' }}>{conditions?.join(', ') || 'General wellness'}</div>
        </div>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 12, color: 'var(--text3)', marginBottom: 4 }}>Total if MRP</div>
          <div style={{ fontFamily: 'Space Grotesk', fontWeight: 700, fontSize: 18, color: 'var(--text3)', textDecoration: 'line-through' }}>₹{total_mrp?.toFixed(0) || '980'}</div>
        </div>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 12, color: 'var(--text3)', marginBottom: 4 }}>AI-optimised</div>
          <div style={{ fontFamily: 'Space Grotesk', fontWeight: 800, fontSize: 20, color: '#A78BFA' }}>₹{total_optimised?.toFixed(0) || '682'}</div>
        </div>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 12, color: 'var(--text3)', marginBottom: 4 }}>You save</div>
          <div style={{ fontFamily: 'Space Grotesk', fontWeight: 800, fontSize: 20, color: 'var(--green)' }}>₹{savings?.toFixed(0) || '298'}</div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: 20, alignItems: 'start' }}>
        <div>
          {/* AI Reasoning Card */}
          {ai_reasoning && (
            <div style={{
              marginBottom: 20, borderRadius: 16, overflow: 'hidden',
              border: '1px solid var(--locus-border)',
              background: 'linear-gradient(135deg, rgba(124,58,255,0.07), rgba(34,197,94,0.04))'
            }}>
              {/* Header */}
              <div style={{ padding: '16px 20px 14px', borderBottom: '1px solid var(--locus-border)', display: 'flex', alignItems: 'flex-start', gap: 12 }}>
                <div style={{ width: 38, height: 38, borderRadius: 10, background: 'var(--locus-dim)', border: '1px solid var(--locus-border)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <Brain size={18} color="#A78BFA" />
                </div>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 800, color: '#A78BFA', marginBottom: 2, letterSpacing: '-0.01em' }}>Why AI chose this plan</div>
                  <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text)' }}>{ai_reasoning.headline}</div>
                </div>
              </div>

              {/* Patient note (age/gender) */}
              {ai_reasoning.patient_note && (
                <div style={{ padding: '10px 20px', borderBottom: '1px solid var(--border)', background: 'rgba(124,58,255,0.04)', display: 'flex', alignItems: 'center', gap: 8 }}>
                  <User size={13} color="#A78BFA" style={{ flexShrink: 0 }} />
                  <span style={{ fontSize: 12, color: 'var(--text2)', lineHeight: 1.5 }}>{ai_reasoning.patient_note}</span>
                </div>
              )}

              {/* Main logic */}
              <div style={{ padding: '14px 20px', borderBottom: '1px solid var(--border)' }}>
                <p style={{ fontSize: 13, color: 'var(--text2)', lineHeight: 1.75, margin: 0 }}>{ai_reasoning.logic}</p>
              </div>

              {/* Nutrient targets */}
              {ai_reasoning.nutrient_targets && (
                <div style={{ padding: '14px 20px', borderBottom: '1px solid var(--border)' }}>
                  <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text3)', letterSpacing: '0.06em', marginBottom: 10 }}>YOUR DAILY TARGETS FROM THIS PLAN</div>
                  <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                    {ai_reasoning.nutrient_targets.map((n, i) => (
                      <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 12px', borderRadius: 10, background: 'var(--card)', border: `1px solid ${n.color}30`, flex: '1 1 160px' }}>
                        <div style={{ width: 8, height: 8, borderRadius: '50%', background: n.color, flexShrink: 0 }} />
                        <div>
                          <div style={{ fontSize: 13, fontWeight: 800, color: n.color, fontFamily: 'Space Grotesk' }}>{n.nutrient} <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--text2)' }}>{n.target}</span></div>
                          <div style={{ fontSize: 11, color: 'var(--text3)', lineHeight: 1.4 }}>{n.why}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Diet reasoning + avoid */}
              <div style={{ padding: '14px 20px' }}>
                <div style={{ fontSize: 13, color: 'var(--text2)', lineHeight: 1.7, marginBottom: ai_reasoning.avoid_note ? 10 : 0 }}>{ai_reasoning.diet_why}</div>
                {ai_reasoning.avoid_note && (
                  <div style={{ display: 'flex', gap: 8, padding: '10px 12px', borderRadius: 10, background: 'rgba(239,68,68,0.06)', border: '1px solid rgba(239,68,68,0.2)' }}>
                    <AlertTriangle size={14} color="#EF4444" style={{ flexShrink: 0, marginTop: 1 }} />
                    <span style={{ fontSize: 12, color: '#EF4444', lineHeight: 1.6 }}><strong>Avoid:</strong> {ai_reasoning.avoid_note}</span>
                  </div>
                )}
              </div>
            </div>
          )}
          {/* Medicines */}
          <Section title="Medicines" icon={<Pill size={16} />} count={medicines?.length || 0} color="#A78BFA">
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {medicines?.map((m, i) => (
                <div key={i} style={{
                  display: 'flex', alignItems: 'center', gap: 14, padding: '12px 14px', borderRadius: 12,
                  background: 'var(--card2)', border: '1px solid var(--border)'
                }}>
                  <div style={{
                    width: 40, height: 40, borderRadius: 10, background: 'var(--locus-dim)',
                    border: '1px solid var(--locus-border)', display: 'flex', alignItems: 'center',
                    justifyContent: 'center', flexShrink: 0
                  }}><Pill size={18} color="#A78BFA" /></div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 2 }}>{m.name}</div>
                    <div style={{ fontSize: 12, color: 'var(--text2)' }}>{m.reason}</div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontFamily: 'Space Grotesk', fontWeight: 800, fontSize: 15, color: '#A78BFA' }}>
                      ₹{(m.recommended?.final_price * m.qty)?.toFixed(0)}
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--text3)' }}>qty ×{m.qty}</div>
                  </div>
                  <div style={{
                    width: 22, height: 22, borderRadius: '50%', background: 'var(--green)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
                  }}>
                    <CheckCircle size={13} color="#06080F" />
                  </div>
                </div>
              ))}
            </div>
          </Section>

          {/* Diet / Food Mode Chooser */}
          <div className="card" style={{ marginBottom: 16, overflow: 'hidden' }}>
            <div style={{ padding: '16px 20px 20px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
                <div style={{ width: 36, height: 36, borderRadius: 10, flexShrink: 0, background: 'rgba(34,197,94,0.12)', border: '1px solid rgba(34,197,94,0.25)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--green)' }}><Salad size={16} /></div>
                <div>
                  <span style={{ fontWeight: 700, fontSize: 15, color: 'var(--text)' }}>Diet Plan</span>
                  <span style={{ marginLeft: 8, fontSize: 12, color: 'var(--text3)' }}>{diet?.length || 0} foods selected by AI</span>
                </div>
              </div>

              {/* Food mode chooser */}
              {foodMode === null && (
                <div style={{ background: 'var(--card2)', border: '1px solid var(--border)', borderRadius: 14, padding: '16px 18px', marginBottom: 14 }}>
                  <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text)', marginBottom: 4 }}>How will you follow this diet?</div>
                  <div style={{ fontSize: 12, color: 'var(--text3)', marginBottom: 14 }}>AI can auto-order diet-compliant meals from Swiggy/Zomato, or you can cook at home using grocery items.</div>
                  <div style={{ display: 'flex', gap: 10 }}>
                    <button onClick={() => setFoodMode('selfcook')} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, padding: '14px 12px', borderRadius: 12, border: '1px solid var(--border)', background: 'var(--card)', cursor: 'pointer', transition: 'all 0.2s' }}>
                      <div style={{ width: 40, height: 40, borderRadius: 10, background: 'rgba(34,197,94,0.12)', border: '1px solid rgba(34,197,94,0.25)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <UtensilsCrossed size={18} color="var(--green)" />
                      </div>
                      <div style={{ fontSize: 13, fontWeight: 700 }}>Self Cook</div>
                      <div style={{ fontSize: 11, color: 'var(--text3)', textAlign: 'center' }}>Use grocery items to cook at home</div>
                    </button>
                    <button onClick={() => setFoodMode('order')} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, padding: '14px 12px', borderRadius: 12, border: '1px solid var(--border)', background: 'var(--card)', cursor: 'pointer', transition: 'all 0.2s' }}>
                      <div style={{ width: 40, height: 40, borderRadius: 10, background: 'rgba(124,58,255,0.12)', border: '1px solid rgba(124,58,255,0.25)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <Truck size={18} color="#A78BFA" />
                      </div>
                      <div style={{ fontSize: 13, fontWeight: 700 }}>Order Food</div>
                      <div style={{ fontSize: 11, color: 'var(--text3)', textAlign: 'center' }}>AI picks diet meals from Swiggy/Zomato</div>
                    </button>
                  </div>
                </div>
              )}

              {/* Chosen mode badge */}
              {foodMode !== null && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14, padding: '8px 12px', borderRadius: 10, background: foodMode === 'order' ? 'rgba(124,58,255,0.1)' : 'rgba(34,197,94,0.1)', border: `1px solid ${foodMode === 'order' ? 'rgba(124,58,255,0.25)' : 'rgba(34,197,94,0.25)'}` }}>
                  {foodMode === 'order' ? <Truck size={14} color="#A78BFA" /> : <UtensilsCrossed size={14} color="var(--green)" />}
                  <span style={{ fontSize: 12, fontWeight: 700, color: foodMode === 'order' ? '#A78BFA' : 'var(--green)' }}>
                    {foodMode === 'order' ? 'Order Food · AI picks diet-compliant meals' : 'Self Cook · Using grocery items below'}
                  </span>
                  <button onClick={() => setFoodMode(null)} style={{ marginLeft: 'auto', fontSize: 11, color: 'var(--text3)', background: 'none', border: 'none', cursor: 'pointer', textDecoration: 'underline' }}>Change</button>
                </div>
              )}

              {/* Order Food — meal suggestions from Swiggy/Zomato */}
              {foodMode === 'order' && (
                <div style={{ marginBottom: 14 }}>
                  <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text2)', marginBottom: 10, display: 'flex', alignItems: 'center', gap: 6, letterSpacing: '0.04em' }}>
                    <Bot size={13} color="#A78BFA" /> AI-SELECTED DIET-COMPLIANT MEALS
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    {MEALS.map((meal, i) => (
                      <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 14px', borderRadius: 12, background: 'var(--card2)', border: '1px solid var(--border)' }}>
                        <div style={{ width: 42, height: 42, borderRadius: 10, background: `${meal.color}18`, border: `1px solid ${meal.color}40`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                          <Truck size={18} color={meal.color} />
                        </div>
                        <div style={{ flex: 1 }}>
                          <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 2 }}>{meal.name}</div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap', marginBottom: 4 }}>
                            <span style={{ fontSize: 11, color: 'var(--text3)' }}>{meal.rest}</span>
                            <span style={{ fontSize: 10, padding: '1px 6px', borderRadius: 100, background: 'rgba(34,197,94,0.12)', color: 'var(--green)', fontWeight: 600 }}>{meal.tag}</span>
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 3 }}>
                              <Star size={10} color="var(--amber)" fill="var(--amber)" />
                              <span style={{ fontSize: 11, color: 'var(--text2)', fontWeight: 600 }}>{meal.rating}</span>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 3 }}>
                              <Clock size={10} color="var(--text3)" />
                              <span style={{ fontSize: 11, color: 'var(--text3)' }}>{meal.delivery}</span>
                            </div>
                            <span style={{ fontSize: 11, fontWeight: 700, color: meal.color }}>{meal.platform}</span>
                          </div>
                        </div>
                        <div style={{ textAlign: 'right', flexShrink: 0 }}>
                          <div style={{ fontSize: 10, color: 'var(--text3)', textDecoration: 'line-through', fontFamily: 'Space Grotesk' }}>₹{meal.mrpPrice}</div>
                          <div style={{ fontFamily: 'Space Grotesk', fontWeight: 800, fontSize: 15, color: '#A78BFA' }}>₹{meal.price}</div>
                          <div style={{ fontSize: 10, color: 'var(--green)', fontWeight: 700 }}>−₹{meal.mrpPrice - meal.price}</div>
                          <div style={{ width: 22, height: 22, borderRadius: '50%', background: 'var(--green)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '4px 0 0 auto' }}>
                            <CheckCircle size={13} color="#06080F" />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Diet Insight — why AI chose this diet */}
              {(diet_insight || deficiencies?.length > 0) && (
                <div style={{
                  marginBottom: 14, padding: '14px 16px', borderRadius: 14,
                  background: 'linear-gradient(135deg, rgba(34,197,94,0.08), rgba(124,58,255,0.06))',
                  border: '1px solid rgba(34,197,94,0.25)'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                    <Sparkles size={14} color="var(--green)" />
                    <span style={{ fontSize: 12, fontWeight: 800, color: 'var(--green)', letterSpacing: '0.04em' }}>WHY AI SELECTED THIS DIET</span>
                    {diet_preference && (
                      <span style={{
                        marginLeft: 'auto', fontSize: 11, fontWeight: 700,
                        padding: '2px 8px', borderRadius: 100,
                        background: diet_preference === 'veg' ? 'rgba(34,197,94,0.15)' : 'rgba(239,68,68,0.1)',
                        color: diet_preference === 'veg' ? 'var(--green)' : '#EF4444',
                        display: 'flex', alignItems: 'center', gap: 4
                      }}>
                        {diet_preference === 'veg' ? <><Leaf size={10} /> Vegetarian</> : <><Drumstick size={10} /> Non-Veg</>}
                      </span>
                    )}
                  </div>
                  {deficiencies?.length > 0 && (
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 10 }}>
                      {deficiencies.map((d, i) => (
                        <span key={i} style={{
                          fontSize: 11, padding: '3px 10px', borderRadius: 100, fontWeight: 600,
                          background: 'rgba(167,139,250,0.15)', color: '#A78BFA',
                          border: '1px solid rgba(167,139,250,0.3)'
                        }}>⚠ {d}</span>
                      ))}
                    </div>
                  )}
                  {diet_insight && (
                    <p style={{ fontSize: 13, color: 'var(--text2)', lineHeight: 1.65, margin: 0 }}>{diet_insight}</p>
                  )}
                </div>
              )}

              {/* Diet foods list */}
              <div>
                <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text2)', marginBottom: 10, letterSpacing: '0.04em' }}>
                  {foodMode === 'order' ? 'NUTRIENTS FROM DIET PLAN' : 'FOODS TO PREPARE'}
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {diet?.map((f, i) => (
                    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 12px', borderRadius: 12, background: 'var(--card2)', border: '1px solid var(--border)' }}>
                      <img
                        src={FOOD_IMAGES[f.category] || FOOD_IMAGES.default}
                        alt={f.name}
                        style={{ width: 48, height: 48, borderRadius: 10, objectFit: 'cover', flexShrink: 0, border: '1px solid var(--border)' }}
                        onError={e => { e.target.src = FOOD_IMAGES.default }}
                      />
                      <div style={{ flex: 1 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 3 }}>
                          <span style={{ fontSize: 14, fontWeight: 700 }}>{f.name}</span>
                          {f.veg === false ? (
                            <span style={{ fontSize: 10, padding: '1px 6px', borderRadius: 100, background: 'rgba(239,68,68,0.1)', color: '#EF4444', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 3 }}>
                              <Drumstick size={9} /> Non-veg
                            </span>
                          ) : (
                            <span style={{ fontSize: 10, padding: '1px 6px', borderRadius: 100, background: 'rgba(34,197,94,0.1)', color: 'var(--green)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 3 }}>
                              <Leaf size={9} /> Veg
                            </span>
                          )}
                        </div>
                        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 4 }}>
                          <Info size={11} color="var(--green)" style={{ marginTop: 1, flexShrink: 0 }} />
                          <span style={{ fontSize: 12, color: 'var(--text2)', lineHeight: 1.4 }}>{f.reason || 'Recommended for your condition'}</span>
                        </div>
                      </div>
                      <div style={{ width: 22, height: 22, borderRadius: '50%', background: 'var(--green)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                        <CheckCircle size={13} color="#06080F" />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Grocery */}
          <Section title="Grocery Order" icon={<ShoppingCart size={16} />} count={grocery?.length || 0} color="var(--amber)">
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {grocery?.map((g, i) => (
                <div key={i} style={{
                  display: 'flex', alignItems: 'center', gap: 14, padding: '12px 14px', borderRadius: 12,
                  background: 'var(--card2)', border: '1px solid var(--border)'
                }}>
                  <div style={{ width: 40, height: 40, borderRadius: 10, background: 'rgba(245,158,11,0.12)', border: '1px solid rgba(245,158,11,0.25)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <ShoppingCart size={18} color="var(--amber)" />
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 2 }}>{g.name}</div>
                    <div style={{ fontSize: 12, color: 'var(--text2)' }}>{g.reason}</div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontFamily: 'Space Grotesk', fontWeight: 800, fontSize: 15, color: 'var(--amber)' }}>
                      ₹{(g.recommended?.final_price * g.qty)?.toFixed(0) || '—'}
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--text3)' }}>qty ×{g.qty}</div>
                  </div>
                  <div style={{
                    width: 22, height: 22, borderRadius: '50%', background: 'var(--green)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
                  }}>
                    <CheckCircle size={13} color="#06080F" />
                  </div>
                </div>
              ))}
            </div>
          </Section>
        </div>

        {/* Sidebar — confirm & schedule */}
        <div style={{ position: 'sticky', top: 72 }}>
          {/* Pilot Mode toggle */}
          <div className="card" style={{ padding: 20, marginBottom: 14, border: pilotEnabled ? '1px solid var(--locus-border)' : '1px solid var(--border)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
              <div style={{
                width: 40, height: 40, borderRadius: 12, background: pilotEnabled ? 'var(--locus-dim)' : 'var(--card2)',
                border: `1px solid ${pilotEnabled ? 'var(--locus-border)' : 'var(--border)'}`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                transition: 'all 0.2s'
              }}><Bot size={18} color={pilotEnabled ? '#A78BFA' : 'var(--text3)'} /></div>
              <div>
                <div style={{ fontWeight: 700, fontSize: 14 }}>Health Pilot Mode</div>
                <div style={{ fontSize: 12, color: 'var(--text3)' }}>Auto-refill without approval</div>
              </div>
              {/* Toggle */}
              <button onClick={() => setPilotEnabled(!pilotEnabled)} style={{
                marginLeft: 'auto', width: 44, height: 24, borderRadius: 100,
                background: pilotEnabled ? 'var(--locus)' : 'var(--border2)',
                border: 'none', cursor: 'pointer', position: 'relative', transition: 'background 0.2s'
              }}>
                <div style={{
                  position: 'absolute', top: 3, left: pilotEnabled ? 23 : 3,
                  width: 18, height: 18, borderRadius: '50%', background: '#fff', transition: 'left 0.2s'
                }} />
              </button>
            </div>

            {pilotEnabled && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }} className="fade-in">
                <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text2)', marginBottom: 4 }}>Auto-pay schedule</div>
                {[
                  { k: 'weekly', icon: <Clock size={13} />, label: 'Weekly', desc: 'Every Monday' },
                  { k: 'monthly', icon: <Calendar size={13} />, label: 'Monthly', desc: '1st of month' },
                ].map(o => (
                  <button key={o.k} onClick={() => setScheduleMode(o.k)} style={{
                    display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px', borderRadius: 10,
                    background: scheduleMode === o.k ? 'var(--locus-dim)' : 'var(--card2)',
                    border: `1px solid ${scheduleMode === o.k ? 'var(--locus-border)' : 'var(--border)'}`,
                    cursor: 'pointer', textAlign: 'left', transition: 'all 0.2s'
                  }}>
                    <div style={{ color: scheduleMode === o.k ? '#A78BFA' : 'var(--text3)' }}>{o.icon}</div>
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 700, color: scheduleMode === o.k ? '#A78BFA' : 'var(--text)' }}>{o.label}</div>
                      <div style={{ fontSize: 11, color: 'var(--text3)' }}>{o.desc}</div>
                    </div>
                    {scheduleMode === o.k && <CheckCircle size={14} color="#A78BFA" style={{ marginLeft: 'auto' }} />}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Order summary */}
          {(() => {
            const medsTotal = medicines?.reduce((s, m) => s + (m.recommended?.final_price || 0) * m.qty, 0) || 0
            const grocTotal = grocery?.reduce((s, g) => s + (g.recommended?.final_price || 0) * g.qty, 0) || 0
            const foodTotal = foodMode === 'order' ? MEALS_TOTAL : 0
            const foodMrp = foodMode === 'order' ? MEALS_MRP : 0
            const foodSaved = foodMode === 'order' ? MEALS_SAVINGS : 0
            const baseMrp = total_mrp || 980
            const totalMrp = baseMrp + foodMrp
            const totalSavings = (savings || 298) + foodSaved
            const grandTotal = (total_optimised || 682) + foodTotal
            return (
              <div className="card" style={{ padding: 20, marginBottom: 14 }}>
                <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 14 }}>Order Summary</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 14, paddingBottom: 14, borderBottom: '1px solid var(--border)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
                    <span style={{ color: 'var(--text2)' }}>Medicines ({medicines?.length || 0} items)</span>
                    <span style={{ fontFamily: 'Space Grotesk', fontWeight: 600 }}>₹{medsTotal.toFixed(0)}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
                    <span style={{ color: 'var(--text2)' }}>Grocery ({grocery?.length || 0} items)</span>
                    <span style={{ fontFamily: 'Space Grotesk', fontWeight: 600 }}>₹{grocTotal.toFixed(0)}</span>
                  </div>
                  {foodMode === 'order' && (
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
                      <span style={{ color: 'var(--text2)' }}>Food delivery ({MEALS.length} meals)</span>
                      <span style={{ fontFamily: 'Space Grotesk', fontWeight: 600 }}>₹{MEALS_TOTAL}</span>
                    </div>
                  )}
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
                    <span style={{ color: 'var(--text3)', textDecoration: 'line-through' }}>MRP estimate</span>
                    <span style={{ fontFamily: 'Space Grotesk', color: 'var(--text3)', textDecoration: 'line-through' }}>₹{totalMrp.toFixed(0)}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
                    <span style={{ color: 'var(--green)', fontWeight: 600 }}>AI savings</span>
                    <span style={{ fontFamily: 'Space Grotesk', fontWeight: 700, color: 'var(--green)' }}>−₹{totalSavings.toFixed(0)}</span>
                  </div>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 16, fontWeight: 800, marginBottom: 6 }}>
                  <span>Total</span>
                  <span style={{ fontFamily: 'Space Grotesk', color: '#A78BFA' }}>₹{grandTotal.toFixed(0)}</span>
                </div>
                <div style={{ fontSize: 11, color: 'var(--text3)', marginBottom: 20 }}>
                  ≈ ${(grandTotal / 83).toFixed(2)} USDC · deducted from Locus wallet
                </div>

                <button className="btn-primary" style={{ width: '100%', padding: '14px', fontSize: 15 }}
                  onClick={() => navigate('/pay')}>
                  Confirm & Pay with Locus <ArrowRight size={16} />
                </button>
              </div>
            )
          })()}
        </div>
      </div>
    </div>
  )
}
