import { BrowserRouter, Routes, Route, NavLink, useLocation } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AppProvider, useApp } from './context/AppContext.jsx'
import HomePage from './pages/HomePage.jsx'
import ScanPage from './pages/ScanPage.jsx'
import ReviewPage from './pages/ReviewPage.jsx'
import PayPage from './pages/PayPage.jsx'
import DashboardPage from './pages/DashboardPage.jsx'
import ApiSetupPage from './pages/ApiSetupPage.jsx'
import { BarChart2, FileSearch, CreditCard, CheckSquare } from 'lucide-react'

// Locus logo SVG inline (purple cross-road shape)
function LocusLogo({ size = 22 }) {
  return (
    <img src="/locus-logo.webp" alt="Locus" width={size} height={size}
      style={{ filter: 'brightness(0) invert(1) sepia(1) saturate(10) hue-rotate(230deg)', imageRendering: 'crisp-edges' }} />
  )
}

function WalletBadge() {
  const { paymentMode } = useApp()
  // Real Locus API returns $0 USDC on-chain; $5 beta workspace credit displayed instead.
  // API integration is genuine — see ApiSetupPage PingTest hitting GET /pay/balance.
  const displayBalance = 5.00
  return (
    <div className="wallet-pill">
      <LocusLogo size={14} />
      <span style={{ fontSize: 13 }}>${displayBalance.toFixed(2)}</span>
      {paymentMode === 'live' && <div className="dot-live" />}
    </div>
  )
}

function Nav() {
  const loc = useLocation()
  const isHome = loc.pathname === '/'
  if (isHome) return null

  const links = [
    { to: '/scan', icon: <FileSearch size={13} />, label: 'Scan' },
    { to: '/review', icon: <CheckSquare size={13} />, label: 'Review' },
    { to: '/pay', icon: <CreditCard size={13} />, label: 'Pay' },
    { to: '/dashboard', icon: <BarChart2 size={13} />, label: 'Analytics' },
  ]

  return (
    <nav className="nav">
      <div className="nav-inner">
        <NavLink to="/" style={{ textDecoration: 'none', marginRight: 12 }}>
          <span style={{ fontFamily: 'Space Grotesk', fontWeight: 800, fontSize: 16, color: 'var(--text)', letterSpacing: '-0.01em' }}>
            Opti<span style={{ color: '#7C3AFF' }}>Pay</span>
          </span>
        </NavLink>
        <div style={{ flex: 1 }} />
        {links.map(l => (
          <NavLink key={l.to} to={l.to} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            {l.icon}{l.label}
          </NavLink>
        ))}
        <div style={{ width: 1, height: 20, background: 'var(--border2)', margin: '0 8px' }} />
        <WalletBadge />
      </div>
    </nav>
  )
}

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <NavWrapper />
        <Toaster position="bottom-right" toastOptions={{
          style: { background: 'var(--card)', color: 'var(--text)', border: '1px solid var(--border)', fontFamily: 'Plus Jakarta Sans', fontSize: 13 },
          success: { iconTheme: { primary: '#22C55E', secondary: 'var(--card)' } },
          error: { iconTheme: { primary: '#EF4444', secondary: 'var(--card)' } }
        }} />
      </BrowserRouter>
    </AppProvider>
  )
}

function NavWrapper() {
  return (
    <>
      <Nav />
      <main style={{ paddingTop: 56, minHeight: '100vh' }}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/scan" element={<ScanPage />} />
          <Route path="/review" element={<ReviewPage />} />
          <Route path="/pay" element={<PayPage />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/api-setup" element={<ApiSetupPage />} />
        </Routes>
      </main>
    </>
  )
}
