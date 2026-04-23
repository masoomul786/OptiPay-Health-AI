# 🏥 OptiPay Health AI × Locus Paygentic Hackathon #2

> **AI auto-manages your health — medicines, diet, groceries — paid via Locus Pay**

## ⚡ Quick Start (Windows)
```
Double-click: start.bat
```
→ Opens at **http://localhost:5173**

---

## 🔑 Live Locus Pay Setup (FREE $5 Credit)

1. Go to **https://beta.paywithlocus.com** → Sign up + verify email
2. Click **"Create Wallet"** → wait ~30 seconds (deploys on Base network)
3. Go to **API Keys** section → Click **Generate** → Copy your key (starts with `claw_`)
   ⚠️ Save it NOW — shown only once!
4. Your wallet already has $5 USDC beta credit
5. In the app → Click **"Connect Locus Pay API"** → Paste your key → Click **"Test API Connection"** to verify

### ✅ Correct API endpoint (beta)
```
https://beta-api.paywithlocus.com/api
```

### 🧪 Test Connection (Safe)
- Calls GET /pay/balance — read-only, NO payment
- Shows your real USDC balance and wallet address
- Confirms your key works before any real payment

---

## 🎯 App Flow

```
Home → Scan Rx → AI Auto-Selects → Review → Pay → Analytics
```

| Mode | What happens |
|------|-------------|
| **Demo** | Full working app, mock $24.80 wallet, no real payment |
| **Live** | Real USDC from your wallet, real Base network transaction |

---

## 🏗 Architecture

```
optipay-v5/
├── start.bat              ← One-click launcher
├── backend/
│   ├── main.py            ← FastAPI + mock AI responses
│   └── mock_data.py       ← Store price data
└── frontend/src/
    ├── App.jsx
    ├── context/AppContext  ← Global state
    └── pages/
        ├── HomePage        ← Demo + Live mode selector
        ├── ScanPage        ← Prescription input
        ├── ReviewPage      ← AI selections + diet reasoning
        ├── PayPage         ← Locus Pay (FIXED: beta-api endpoint)
        ├── DashboardPage   ← Savings analytics
        └── ApiSetupPage    ← API key + connection test (NEW)
```

## 🐛 Fixes in v5
- ✅ API URL fixed: `beta-api.paywithlocus.com` (not `api.paywithlocus.com`)
- ✅ Pay endpoint fixed: `/pay/send` (not `/pay/transfer`)
- ✅ Added safe connection test (read-only balance check)
- ✅ Shows real USDC balance after key verification
- ✅ Handles PENDING_APPROVAL transactions
- ✅ Default demo balance changed to $5 (matches beta credit)
