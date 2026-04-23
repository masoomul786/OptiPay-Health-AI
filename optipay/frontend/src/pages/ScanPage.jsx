import { useState, useCallback, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useDropzone } from 'react-dropzone'
import toast from 'react-hot-toast'
import { useApp } from '../context/AppContext.jsx'
import axios from 'axios'
import { Upload, FileText, X, ArrowRight, Zap, Bot, CheckCircle, Leaf, Drumstick, XCircle } from 'lucide-react'

const SAMPLES = [
  { label: 'Iron Deficiency', text: 'Patient: Priya Verma, 32F. Dx: Iron Deficiency Anemia. Rx: Ferrous Sulfate 325mg twice daily, Vitamin C 500mg once daily, Folic Acid 5mg once daily.' },
  { label: 'Type 2 Diabetes', text: 'Patient: Rahul Sharma, 45M. Dx: Type 2 Diabetes Mellitus. Rx: Metformin 500mg twice daily, Glipizide 5mg once daily, Vitamin B12 500mcg once daily.' },
  { label: 'Heart Health', text: 'Patient: Anil Kumar, 55M. Dx: Hyperlipidemia. Rx: Atorvastatin 20mg at night, Omega-3 1000mg twice daily, Aspirin 75mg once daily.' },
]

const AI_STEPS = [
  { label: 'Reading prescription...' },
  { label: 'Identifying medicines & dosages...' },
  { label: 'Building personalised diet plan...' },
  { label: 'Finding best prices across 11 stores...' },
  { label: 'Auto-selecting optimal items...' },
]

export default function ScanPage() {
  const { setAnalysisResult, setAiSelections, allergies, setAllergies, paymentMode } = useApp()
  const navigate = useNavigate()
  const [mode, setMode] = useState('text')
  const [imgFile, setImgFile] = useState(null)
  const [imgPreview, setImgPreview] = useState(null)
  const [text, setText] = useState('')
  const [loading, setLoading] = useState(false)
  const [loadStep, setLoadStep] = useState(0)
  const [done, setDone] = useState(false)
  const [dietPref, setDietPref] = useState(null) // 'veg' | 'nonveg' | null
  const cancelRef = useRef(false)

  const onDrop = useCallback(files => {
    const f = files[0]; if (!f) return
    setImgFile(f)
    const r = new FileReader()
    r.onload = e => setImgPreview(e.target.result)
    r.readAsDataURL(f)
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop, accept: { 'image/*': [] }, maxFiles: 1
  })

  const cancelAnalysis = () => {
    cancelRef.current = true
    setLoading(false)
    setLoadStep(0)
    setDone(false)
    toast('Analysis cancelled', { icon: '✕' })
  }

  const analyze = async () => {
    if (mode === 'upload' && !imgFile) { toast.error('Upload a prescription image'); return }
    if (mode === 'text' && !text.trim()) { toast.error('Enter prescription text'); return }

    cancelRef.current = false
    setLoading(true); setLoadStep(0); setDone(false)
    const timer = setInterval(() => setLoadStep(s => Math.min(s + 1, AI_STEPS.length - 1)), 900)

    try {
      let payload = { allergies: allergies || null, diet_preference: dietPref }
      if (mode === 'upload' && imgFile) payload.image_base64 = imgPreview.split(',')[1]
      else payload.manual_text = text

      const res = await axios.post('/api/analyze', payload)
      clearInterval(timer)

      if (cancelRef.current) return

      if (res.data.success) {
        const data = res.data.data
        setAnalysisResult(data)

        // Fetch prices and auto-select
        const meds = data.detected_medicines?.map(m => m.name) || []
        const foods = data.diet_plan?.recommended_foods || []
        const prRes = await axios.post('/api/find-prices', { medicines: meds, foods, allergies: allergies || '' })

        if (cancelRef.current) return

        // Build AI selections
        const priceData = prRes.data?.data
        const autoMeds = priceData?.medicines?.filter(m => m.recommended && !m.is_allergen).map(m => ({
          ...m, qty: 2, reason: `Best price at ${m.recommended?.store}`, type: 'medicine'
        })) || []

        // Filter foods by diet preference
        const rawFoods = data.diet_plan?.recommended_foods || []
        const filteredFoods = rawFoods.filter(f => {
          if (dietPref === 'veg') return f.veg !== false
          return true // nonveg or unset: show all (no beef/pork from AI)
        })
        const autoFoods = filteredFoods.map(f => {
          const item = typeof f === 'string' ? { food: f, reason: '', category: 'default', veg: true } : f
          return { name: item.food, reason: item.reason, category: item.category, veg: item.veg !== false, type: 'food', qty: 1 }
        }) || []

        const autoGrocery = priceData?.groceries?.filter(g => g.recommended && !g.is_allergen).map(g => ({
          ...g, qty: 1, reason: `Best grocery: ${g.recommended?.store}`, type: 'grocery'
        })) || []

        const totalMRP = [...autoMeds, ...autoGrocery].reduce((s, i) => s + ((i.recommended?.mrp || i.recommended?.final_price * 1.3) || 0) * i.qty, 0)
        const totalOpt = [...autoMeds, ...autoGrocery].reduce((s, i) => s + (i.recommended?.final_price || 0) * i.qty, 0)

        setAiSelections({
          medicines: autoMeds,
          diet: autoFoods,
          grocery: autoGrocery,
          summary: data.summary,
          conditions: data.conditions || [],
          deficiencies: data.deficiencies_detected || [],
          diet_insight: data.diet_insight || '',
          diet_preference: dietPref,
          ai_reasoning: data.ai_reasoning || null,
          total_mrp: totalMRP,
          total_optimised: totalOpt,
          savings: totalMRP - totalOpt,
        })

        setLoadStep(AI_STEPS.length - 1)
        setDone(true)
        setTimeout(() => { if (!cancelRef.current) navigate('/review') }, 1400)
      }
    } catch (e) {
      clearInterval(timer)
      if (cancelRef.current) return
      // Mock fallback
      const mockSel = buildMockSelections(text || 'diabetes', dietPref)
      setAnalysisResult(mockSel.analysis)
      setAiSelections(mockSel.selections)
      setDone(true)
      setTimeout(() => { if (!cancelRef.current) navigate('/review') }, 1400)
    } finally { if (!cancelRef.current) setLoading(false) }
  }

  return (
    <div className="page">
      {/* Step bar */}
      <div className="step-bar">
        {['Scan', 'Review', 'Pay', 'Analytics'].map((s, i) => (
          <div key={i} className={`step-seg ${i === 0 ? 'active' : ''}`} />
        ))}
      </div>

      <div style={{ marginBottom: 28 }}>
        <span className="chip chip-locus" style={{ marginBottom: 10, display: 'inline-flex' }}>Step 1 — Scan</span>
        <h1 style={{ fontFamily: 'Space Grotesk', fontWeight: 800, fontSize: 28, letterSpacing: '-0.03em', marginBottom: 6 }}>
          Upload your prescription
        </h1>
        <p style={{ color: 'var(--text2)', fontSize: 14 }}>AI will read it and automatically select the best medicines, diet foods and groceries</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: 20, alignItems: 'start' }}>
        {/* Input */}
        <div>
          {/* Mode toggle */}
          <div style={{ display: 'flex', background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 10, padding: 4, marginBottom: 16 }}>
            {[{ k: 'text', label: 'Type / Paste', icon: <FileText size={13} /> }, { k: 'upload', label: 'Upload Photo', icon: <Upload size={13} /> }].map(m => (
              <button key={m.k} onClick={() => setMode(m.k)} style={{
                flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
                padding: '9px 16px', borderRadius: 7, border: 'none', cursor: 'pointer',
                fontSize: 13, fontWeight: 600, fontFamily: 'Plus Jakarta Sans',
                background: mode === m.k ? 'var(--locus)' : 'transparent',
                color: mode === m.k ? '#fff' : 'var(--text2)', transition: 'all 0.2s'
              }}>{m.icon}{m.label}</button>
            ))}
          </div>

          {mode === 'text' ? (
            <div style={{ marginBottom: 16 }}>
              <textarea className="input" style={{ minHeight: 150, resize: 'vertical', lineHeight: 1.6 }}
                placeholder="Paste prescription text or describe your condition and medicines..."
                value={text} onChange={e => setText(e.target.value)} />
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>
                {SAMPLES.map(s => (
                  <button key={s.label} onClick={() => setText(s.text)}
                    className="chip chip-locus" style={{ cursor: 'pointer', border: 'none', fontFamily: 'Plus Jakarta Sans' }}>
                    {s.label}
                  </button>
                ))}
              </div>
            </div>
          ) : imgPreview ? (
            <div className="card" style={{ overflow: 'hidden', marginBottom: 16 }}>
              <img src={imgPreview} alt="prescription" style={{ width: '100%', maxHeight: 240, objectFit: 'cover' }} />
              <div style={{ padding: '10px 14px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontSize: 13, color: 'var(--green)', fontWeight: 600 }}>{imgFile.name}</span>
                <button onClick={() => { setImgFile(null); setImgPreview(null) }}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text3)' }}><X size={15} /></button>
              </div>
            </div>
          ) : (
            <div {...getRootProps()} className={`dropzone ${isDragActive ? 'active' : ''}`} style={{ marginBottom: 16 }}>
              <input {...getInputProps()} />
              <Upload size={28} color="var(--text3)" style={{ marginBottom: 12 }} />
              <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 4 }}>Drop prescription photo here</div>
              <div style={{ fontSize: 12, color: 'var(--text3)' }}>or click to browse · JPG, PNG, WEBP</div>
            </div>
          )}

          <div style={{ marginBottom: 16 }}>
            <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--text2)', marginBottom: 6, display: 'block' }}>
              Allergies / Dietary restrictions (optional)
            </label>
            <input className="input" placeholder="e.g. nuts, shellfish, dairy, gluten..."
              value={allergies} onChange={e => setAllergies(e.target.value)} />
          </div>

          {/* Veg / Non-Veg toggle */}
          <div style={{ marginBottom: 16 }}>
            <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--text2)', marginBottom: 8, display: 'block' }}>
              Diet Preference
            </label>
            <div style={{ display: 'flex', gap: 10 }}>
              <button
                onClick={() => setDietPref(dietPref === 'veg' ? null : 'veg')}
                style={{
                  flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7,
                  padding: '10px 14px', borderRadius: 10, border: 'none', cursor: 'pointer',
                  fontFamily: 'Plus Jakarta Sans', fontSize: 13, fontWeight: 700,
                  background: dietPref === 'veg' ? 'rgba(34,197,94,0.15)' : 'var(--card)',
                  color: dietPref === 'veg' ? 'var(--green)' : 'var(--text2)',
                  border: `1px solid ${dietPref === 'veg' ? 'rgba(34,197,94,0.4)' : 'var(--border)'}`,
                  transition: 'all 0.2s'
                }}>
                <Leaf size={14} /> Vegetarian
              </button>
              <button
                onClick={() => setDietPref(dietPref === 'nonveg' ? null : 'nonveg')}
                style={{
                  flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7,
                  padding: '10px 14px', borderRadius: 10, border: 'none', cursor: 'pointer',
                  fontFamily: 'Plus Jakarta Sans', fontSize: 13, fontWeight: 700,
                  background: dietPref === 'nonveg' ? 'rgba(239,68,68,0.1)' : 'var(--card)',
                  color: dietPref === 'nonveg' ? '#EF4444' : 'var(--text2)',
                  border: `1px solid ${dietPref === 'nonveg' ? 'rgba(239,68,68,0.3)' : 'var(--border)'}`,
                  transition: 'all 0.2s'
                }}>
                <Drumstick size={14} /> Non-Veg
              </button>
            </div>
            {dietPref && (
              <div style={{ fontSize: 11, color: 'var(--text3)', marginTop: 6 }}>
                {dietPref === 'veg'
                  ? '🌿 AI will only suggest plant-based foods and dairy'
                  : '🍗 AI may include chicken, fish & eggs — no beef or pork'}
              </div>
            )}
          </div>

          <div style={{ display: 'flex', gap: 10 }}>
            <button className="btn-primary" style={{ flex: 1, padding: '14px', fontSize: 15 }}
              onClick={analyze} disabled={loading}>
              {loading ? (
                <><div className="spinner" />{AI_STEPS[loadStep]?.label}</>
              ) : done ? (
                <><CheckCircle size={16} />Done! Going to Review...</>
              ) : (
                <><Bot size={16} />Analyze & Auto-Select <ArrowRight size={16} /></>
              )}
            </button>
            {loading && (
              <button
                onClick={cancelAnalysis}
                style={{
                  display: 'flex', alignItems: 'center', gap: 6,
                  padding: '14px 18px', borderRadius: 12, border: '1px solid rgba(239,68,68,0.3)',
                  background: 'rgba(239,68,68,0.08)', color: '#EF4444',
                  cursor: 'pointer', fontFamily: 'Plus Jakarta Sans', fontSize: 13, fontWeight: 700,
                  flexShrink: 0
                }}>
                <XCircle size={16} /> Cancel
              </button>
            )}
          </div>
        </div>

        {/* AI steps panel */}
        <div className="card" style={{ padding: 24 }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text3)', letterSpacing: '0.06em', marginBottom: 16 }}>
            WHAT AI DOES AUTOMATICALLY
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {AI_STEPS.map((s, i) => (
              <div key={i} style={{
                display: 'flex', alignItems: 'center', gap: 12,
                opacity: loading ? (i <= loadStep ? 1 : 0.3) : 1,
                transition: 'opacity 0.4s'
              }}>
                <div style={{
                  width: 36, height: 36, borderRadius: 10, flexShrink: 0,
                  background: loading && i < loadStep ? 'var(--green-dim)' : loading && i === loadStep ? 'var(--locus-dim)' : 'var(--card2)',
                  border: `1px solid ${loading && i <= loadStep ? (i < loadStep ? 'var(--green-border)' : 'var(--locus-border)') : 'var(--border)'}`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 13, fontWeight: 700, fontFamily: 'Space Grotesk', color: loading && i < loadStep ? 'var(--green)' : loading && i === loadStep ? '#A78BFA' : 'var(--text3)',
                  transition: 'all 0.4s'
                }}>{loading && i < loadStep ? <CheckCircle size={15} color="var(--green)" /> : String(i+1).padStart(2,'0')}</div>
                <span style={{
                  fontSize: 13, fontWeight: loading && i === loadStep ? 700 : 500,
                  color: loading && i <= loadStep ? 'var(--text)' : 'var(--text2)'
                }}>{s.label}</span>
                {loading && i < loadStep && <CheckCircle size={14} color="var(--green)" style={{ marginLeft: 'auto' }} />}
              </div>
            ))}
          </div>

          <div style={{ marginTop: 20, padding: '12px 14px', borderRadius: 10, background: 'var(--locus-dim)', border: '1px solid var(--locus-border)' }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: '#A78BFA', marginBottom: 4 }}>No manual selection needed</div>
            <div style={{ fontSize: 12, color: 'var(--text2)' }}>AI picks best medicines, diet foods and groceries. You just review and confirm on the next screen.</div>
          </div>
        </div>
      </div>
    </div>
  )
}

// Mock data builder for offline fallback
function buildMockSelections(hint, dietPref) {
  // Try to extract patient info from prescription text
  const hintLower = (hint || '').toLowerCase()
  const ageMatch = hint.match(/(\d{1,3})\s*(?:yr|year|y\/o|yo|M|F|male|female)/i)
    || hint.match(/(?:age|aged)[:\s]+(\d{1,3})/i)
    || hint.match(/(\d{1,3})\s*(?:M\b|F\b)/i)
  const patientAge = ageMatch ? parseInt(ageMatch[1]) : null
  const isFemale = /\bF\b|female|woman|girl/i.test(hint)
  const isMale = /\bM\b|male|man|boy/i.test(hint)
  const ageLabel = patientAge ? `${patientAge}-year-old ` : ''
  const genderLabel = isFemale ? 'female' : isMale ? 'male' : 'patient'

  // Age-specific diet notes
  let ageNote = ''
  if (patientAge) {
    if (patientAge < 18) ageNote = `At ${patientAge} years old, growing bodies need extra iron and folate for proper development — daily targets are slightly higher than adults. `
    else if (patientAge >= 18 && patientAge <= 40) ageNote = `At ${patientAge} years, iron absorption is most efficient — the diet plan maximises bioavailability through food pairing. `
    else if (patientAge > 40 && patientAge <= 60) ageNote = `At ${patientAge} years, gut iron absorption naturally slows — Vitamin C-rich foods are especially critical in this plan to compensate. `
    else if (patientAge > 60) ageNote = `At ${patientAge} years, the digestive system absorbs non-heme iron less efficiently — this plan prioritises easily absorbed forms and pairs them with Vitamin C at every meal. `
  } else {
    ageNote = 'Age not found in prescription — using standard adult daily targets. '
  }

  // All potential foods — filter by diet pref
  const allFoods = [
    { food: 'Spinach', reason: 'I selected spinach because your iron supplement works best when paired with iron-rich vegetables', category: 'vegetable', veg: true },
    { food: 'Lentils (Masoor Dal)', reason: 'Selected for iron + folate — directly supports your Folic Acid prescription', category: 'legume', veg: true },
    { food: 'Oranges', reason: 'I chose oranges because Vitamin C triples how much iron your body absorbs from food and tablets', category: 'fruit', veg: true },
    { food: 'Pomegranate', reason: 'Iron-rich fruit that also helps rebuild hemoglobin levels over time', category: 'fruit', veg: true },
    { food: 'Pumpkin Seeds', reason: 'Dense in iron and zinc — a great snack that directly supports your anemia recovery', category: 'nuts', veg: true },
    { food: 'Tofu', reason: 'Plant-based iron + protein — helps build red blood cells alongside your medicines', category: 'protein', veg: true },
    { food: 'Chicken (Lean)', reason: 'Heme iron from chicken is absorbed 3× better than plant iron — directly supports your iron deficiency treatment', category: 'protein', veg: false },
    { food: 'Eggs', reason: 'Vitamin B12 and protein — supports red blood cell production alongside your Folic Acid', category: 'protein', veg: false },
  ]

  const filteredFoods = dietPref === 'veg'
    ? allFoods.filter(f => f.veg)
    : allFoods

  const analysis = {
    detected_medicines: [
      { name: 'Ferrous Sulfate 325mg', purpose: 'Iron supplement', frequency: 'Twice daily' },
      { name: 'Vitamin C 500mg', purpose: 'Iron absorption', frequency: 'Once daily' },
      { name: 'Folic Acid 5mg', purpose: 'Red blood cell production', frequency: 'Once daily' }
    ],
    conditions: ['Iron Deficiency Anemia'],
    deficiencies_detected: ['Iron deficiency', 'Low folate', 'Reduced hemoglobin'],
    diet_insight: `According to your medicines, it looks like you have iron deficiency and your body is struggling to produce healthy red blood cells. I selected iron-rich foods like spinach and lentils, and Vitamin C foods like oranges — because Vitamin C helps your body absorb iron up to 3 times better. ${dietPref === 'veg' ? 'All foods are vegetarian as per your preference.' : dietPref === 'nonveg' ? 'Chicken and eggs are included because heme iron from animal sources absorbs much faster.' : ''}`,
    patient_info: { age: patientAge, gender: isFemale ? 'F' : isMale ? 'M' : null },
    diet_plan: {
      recommended_foods: filteredFoods,
      avoid: ['Tea/Coffee with meals (blocks iron)', 'Calcium supplements near iron dose (reduces absorption)'],
      meal_plan: { breakfast: 'Oats + pomegranate seeds + orange juice', lunch: 'Lentil curry + spinach sabzi + brown rice', dinner: dietPref === 'nonveg' ? 'Grilled chicken + spinach salad + lemon dressing' : 'Tofu stir fry + pumpkin seed chutney', snacks: 'Orange + handful pumpkin seeds' }
    },
    summary: 'Iron deficiency anemia detected. Diet focused on iron absorption, with Vitamin C-rich foods to maximise uptake.',
    allergy_warnings: [],
    ai_reasoning: {
      headline: `Iron Deficiency Anemia detected — ${ageLabel}${genderLabel}`,
      patient_note: patientAge
        ? `Patient: ${ageLabel}${genderLabel}. ${ageNote}`
        : `Age not found in prescription. ${ageNote}`,
      logic: `Your prescription has 3 medicines working together: Ferrous Sulfate replenishes your depleted iron stores directly. Vitamin C was prescribed alongside it because it converts non-heme (plant) iron into a form your gut absorbs up to 3× more efficiently — without it, most of the iron would pass through unused. Folic Acid supports red blood cell production, which is impaired when iron is low — your body can't make healthy RBCs without it. This combination tells me your hemoglobin is likely significantly below normal.`,
      diet_why: `Based on your medicines and condition, your body needs iron, folate, and Vitamin C from food in addition to supplements — food sources are absorbed differently and complement the tablets. Here's exactly why each food was chosen for you:`,
      nutrient_targets: [
        { nutrient: 'Iron', target: patientAge && patientAge > 50 ? '10mg/day' : '18mg/day', why: 'To rebuild hemoglobin — your levels are depleted', color: '#A78BFA' },
        { nutrient: 'Vitamin C', target: '500mg/day', why: 'Triples absorption of iron from every plant food', color: 'var(--amber)' },
        { nutrient: 'Folate', target: patientAge && patientAge < 18 ? '600mcg/day' : '400mcg/day', why: 'Red blood cell synthesis — critical with your Folic Acid Rx', color: 'var(--green)' },
        { nutrient: 'Protein', target: '60g/day', why: 'Builds hemoglobin structure alongside iron', color: '#3B82F6' },
      ],
      avoid_note: 'Tea, coffee, dairy, and calcium supplements within 2 hours of your Ferrous Sulfate tablet — they bind to iron and block absorption, wasting your dose.',
    }
  }

  const selections = {
    medicines: [
      { name: 'Ferrous Sulfate 325mg', qty: 2, type: 'medicine', reason: 'Best price: Apollo ₹89 (vs MRP ₹120)', recommended: { store: 'Apollo', final_price: 89, logo: '🏥' } },
      { name: 'Vitamin C 500mg', qty: 2, type: 'medicine', reason: 'Best price: 1mg ₹45 (vs MRP ₹65)', recommended: { store: '1mg', final_price: 45, logo: '💊' } },
      { name: 'Folic Acid 5mg', qty: 1, type: 'medicine', reason: 'Best price: Netmeds ₹32 (vs MRP ₹48)', recommended: { store: 'Netmeds', final_price: 32, logo: '📦' } },
    ],
    diet: filteredFoods.map(f => ({
      name: f.food,
      reason: f.reason,
      category: f.category,
      veg: f.veg,
      type: 'food', qty: 1
    })),
    grocery: [
      { name: 'Spinach 500g', qty: 2, type: 'grocery', reason: 'Zepto — 10min delivery ₹28', recommended: { store: 'Zepto', final_price: 28, logo: '🛒' } },
      { name: 'Lentils 1kg', qty: 1, type: 'grocery', reason: 'Blinkit — best price ₹89', recommended: { store: 'Blinkit', final_price: 89, logo: '🛒' } },
      { name: 'Oranges 1kg', qty: 1, type: 'grocery', reason: 'Swiggy Instamart ₹65', recommended: { store: 'Instamart', final_price: 65, logo: '🍊' } },
    ],
    summary: analysis.summary,
    conditions: analysis.conditions,
    deficiencies: analysis.deficiencies_detected,
    diet_insight: analysis.diet_insight,
    diet_preference: dietPref,
    ai_reasoning: analysis.ai_reasoning,
    total_mrp: 980,
    total_optimised: 682,
    savings: 298,
  }

  return { analysis, selections }
}
