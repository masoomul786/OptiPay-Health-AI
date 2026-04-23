import { createContext, useContext, useState } from 'react'

const AppCtx = createContext(null)
export const useApp = () => useContext(AppCtx)

export function AppProvider({ children }) {
  const [analysisResult, setAnalysisResult] = useState(null)
  const [aiSelections, setAiSelections] = useState(null)
  const [allergies, setAllergies] = useState('')
  const [onboarding, setOnboarding] = useState(null)

  // Wallet & payment
  const [locusApiKey, setLocusApiKey] = useState('')
  const [walletBalance, setWalletBalance] = useState(5.00)  // $5 default for beta users
  const [walletAddress, setWalletAddress] = useState('')
  const [paymentMode, setPaymentMode] = useState('demo')    // 'demo' | 'live'

  // Orders & savings
  const [orderHistory, setOrderHistory] = useState([])
  const [totalSaved, setTotalSaved] = useState(0)
  const [monthlySavings, setMonthlySavings] = useState([
    { month: 'Nov', saved: 820, meds: 480, food: 340 },
    { month: 'Dec', saved: 950, meds: 550, food: 400 },
    { month: 'Jan', saved: 1100, meds: 620, food: 480 },
    { month: 'Feb', saved: 1240, meds: 720, food: 520 },
    { month: 'Mar', saved: 1380, meds: 790, food: 590 },
    { month: 'Apr', saved: 1490, meds: 860, food: 630 },
  ])

  const [scheduleMode, setScheduleMode] = useState('weekly')
  const [pilotEnabled, setPilotEnabled] = useState(false)
  const [foodMode, setFoodMode] = useState(null)

  const addOrder = (order) => {
    setOrderHistory(prev => [order, ...prev])
    setTotalSaved(prev => prev + (order.saved || 0))
    const usdcAmount = (order.total_inr || 0) / 83
    setWalletBalance(prev => Math.max(0, prev - usdcAmount))
    setMonthlySavings(prev => {
      const updated = [...prev]
      const last = { ...updated[updated.length - 1] }
      last.saved += (order.saved || 0)
      updated[updated.length - 1] = last
      return updated
    })
  }

  const fundWallet = (amount) => setWalletBalance(prev => prev + amount)

  return (
    <AppCtx.Provider value={{
      analysisResult, setAnalysisResult,
      aiSelections, setAiSelections,
      allergies, setAllergies,
      onboarding, setOnboarding,
      locusApiKey, setLocusApiKey,
      walletBalance, setWalletBalance, fundWallet,
      walletAddress, setWalletAddress,
      paymentMode, setPaymentMode,
      orderHistory, addOrder,
      totalSaved,
      monthlySavings,
      scheduleMode, setScheduleMode,
      pilotEnabled, setPilotEnabled,
      foodMode, setFoodMode,
    }}>
      {children}
    </AppCtx.Provider>
  )
}
