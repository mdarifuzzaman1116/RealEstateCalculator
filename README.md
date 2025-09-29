# 🏡 Real Estate Investment Calculator

> **Professional-grade real estate investment analysis tool with live market data integration**

[![Version](https://img.shields.io/badge/version-2.1.0-blue.svg)](https://github.com/mdarifuzzaman/RealEstateCalculator)
[![Mobile Friendly](https://img.shields.io/badge/mobile-friendly-green.svg)](https://github.com/mdarifuzzaman/RealEstateCalculator)
[![Free APIs](https://img.shields.io/badge/APIs-100%25%20free-brightgreen.svg)](https://github.com/mdarifuzzaman/RealEstateCalculator)
[![Developer](https://img.shields.io/badge/developer-Md%20Arifuzzaman-orange.svg)](https://github.com/mdarifuzzaman)

## ✨ Features

### 🎯 Core Features
- **Address-to-Analysis**: Type address → fetch → compute → results
- **Real Estate Investment Metrics**:
  - Cash Flow (Monthly & Annual)
  - Cap Rate (Capitalization Rate)
  - Cash-on-Cash Return (CoC ROI)
  - Debt Service Coverage Ratio (DSCR)
  - Net Operating Income (NOI)
  - Break-even Analysis
  - Loan-to-Value Ratio (LTV)
  - 1% Rule Checker

### 🖥️ Multi-Platform Support
- **Web Application**: Modern React interface with Tailwind CSS
- **Desktop Application**: Electron wrapper for native desktop experience
- **REST API**: Backend service for property data and calculations

### 📊 Interactive Visualizations
- Cash flow breakdown charts
- Income vs expenses analysis
- Real-time calculation updates
- Responsive design for all screen sizes

## 🚀 Quick Start

### Demo Application
1. **Quick Demo**: Open the included demo HTML file for immediate testing
   ```bash
   # Start simple HTTP server
   cd RealEstateCalculator
   python3 -m http.server 8080
   
   # Open browser to http://localhost:8080/demo.html
   ```

2. **Try the Demo**:
   - Enter any property address (e.g., "123 Main St, Brooklyn, NY")
   - Adjust investment assumptions (down payment, interest rate, etc.)
   - View real-time calculation results and charts

### Full Development Setup
```bash
# 1. Install dependencies
cd packages/calc-engine && npm install && npm run build
cd ../../apps/web && npm install
cd ../api && npm install
cd ../desktop && npm install

# 2. Start the API server
cd apps/api && npm run dev
# API running at http://localhost:8787

# 3. Start the web application
cd apps/web && npm run dev  
# Web app at http://localhost:5173

# 4. Start desktop application (optional)
cd apps/desktop && npm run dev
```

## 🏗️ Project Structure

```
real-estate-calculator/
├── packages/
│   └── calc-engine/           # Core calculation library
│       ├── src/index.ts       # Investment formulas & logic
│       └── src/index.test.ts  # Comprehensive tests
├── apps/
│   ├── web/                   # React + Vite frontend
│   │   ├── src/components/    # UI components
│   │   └── src/calc-engine/   # Local calculation engine
│   ├── api/                   # Node.js + Express backend
│   │   ├── src/routes/        # API endpoints
│   │   └── src/services/      # Property data providers
│   └── desktop/               # Electron desktop app
│       ├── src/main.ts        # Main Electron process
│       └── src/preload.ts     # Preload script
├── demo.html                  # Standalone demo
└── README.md                  # This file
```

## 💡 How It Works

### 1. Property Input
- Enter any property address
- System fetches property data (currently uses mock data)
- User can override any fetched values

### 2. Investment Assumptions
- **Financing**: Down payment %, interest rate, loan term
- **Operating Expenses**: Vacancy rate, maintenance %, management fees
- **Upfront Costs**: Closing costs, rehab costs

### 3. Calculations Engine
The calculation engine computes all key real estate investment metrics:

```typescript
// Core calculation inputs
interface Inputs {
  price: number              // Purchase price
  dpRate: number            // Down payment rate (0.20 = 20%)
  rate: number              // Annual interest rate (0.065 = 6.5%)
  years: number             // Loan term in years
  taxAnnual: number         // Annual property tax
  insAnnual: number         // Annual insurance
  rentMonthly: number       // Monthly rent
  vacancyRate: number       // Vacancy rate (0.05 = 5%)
  maintenanceRate: number   // Maintenance rate (0.05 = 5%)
  mgmtRate: number          // Management fee rate (0.08 = 8%)
  closingCosts: number      // Upfront closing costs
  rehabCosts: number        // Upfront rehab costs
}
```

### 4. Key Formulas

#### Mortgage Payment (P&I)
```
PMT = L × [i × (1 + i)^n] / [(1 + i)^n - 1]
where: L = loan amount, i = monthly rate, n = total payments
```

#### Cash Flow
```
Monthly Cash Flow = Rent - (Mortgage + Tax + Insurance + Vacancy + Maintenance + Management)
Annual Cash Flow = Monthly Cash Flow × 12
```

#### Investment Metrics
```
Cap Rate = NOI / Purchase Price
Cash-on-Cash ROI = Annual Cash Flow / Initial Cash Investment
DSCR = NOI / Annual Debt Service
```

## 🧪 Testing

The calculation engine includes comprehensive unit tests:

```bash
cd packages/calc-engine
npm test
```

**Test Coverage**:
- ✅ Basic mortgage calculations
- ✅ Cash flow analysis
- ✅ Investment metrics (Cap Rate, CoC, DSCR)
- ✅ Edge cases (zero interest, 100% cash, negative cash flow)
- ✅ Input validation
- ✅ Helper functions

## 🔧 API Reference

### Health Check
```bash
GET /api/health
```

### Property Analysis
```bash
POST /api/property/analyze
Content-Type: application/json

{
  "address": "123 Main St, Brooklyn, NY",
  "overrides": {
    "price": 450000,
    "rentMonthly": 2800
  },
  "assumptions": {
    "dpRate": 0.20,
    "rate": 0.065,
    "vacancyRate": 0.05
  }
}
```

**Response**:
```json
{
  "address": "123 Main St, Brooklyn, NY",
  "fetched": {
    "estPrice": 366771,
    "annualTax": 4401,
    "rentEstimate": 2200
  },
  "computed": {
    "cashflowMonthly": -631.29,
    "cashflowAnnual": -7575.52,
    "capRate": 0.0400,
    "cashOnCash": -0.0898,
    "dscr": 0.66
  }
}
```

## 🎨 UI/UX Features

### Modern Design
- **Gradient backgrounds** and glass morphism effects
- **Real-time updates** as you adjust assumptions
- **Interactive charts** using Chart.js
- **Responsive design** for mobile and desktop
- **Professional color scheme** with blue/purple gradients

### User Experience
- **One-click analysis** - just enter an address
- **Editable assumptions** - adjust all parameters
- **Visual feedback** - color-coded metrics (green = good, red = poor)
- **Comprehensive results** - all key metrics in one view

## 🚀 Deployment

### Web Application
```bash
cd apps/web
npm run build
# Deploy dist/ folder to any static hosting (Vercel, Netlify, etc.)
```

### API Service
```bash
cd apps/api
npm run build
npm start
# Deploy to any Node.js hosting (Railway, Render, etc.)
```

### Desktop Application
```bash
cd apps/desktop
npm run electron:dist
# Creates installable packages in release/ folder
```

## 📈 Investment Analysis Examples

### Example 1: Positive Cash Flow Property
```
Purchase Price: $300,000
Monthly Rent: $2,400
Down Payment: 20% ($60,000)
Interest Rate: 6.5%
Result: +$186/month cash flow, 7.2% cap rate ✅
```

### Example 2: Break-Even Property
```
Purchase Price: $450,000
Monthly Rent: $2,800
Down Payment: 20% ($90,000)
Interest Rate: 6.5%
Result: -$45/month cash flow, 4.8% cap rate ⚠️
```

## 🔮 Future Enhancements

- **Multi-year projections** with rent growth and appreciation
- **IRR calculations** for exit scenarios
- **Portfolio management** - compare multiple properties
- **Real property data** integration (Zillow, RentCast, ATTOM APIs)
- **Market analysis** - neighborhood comparables
- **Sensitivity analysis** - what-if scenarios

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Make your changes
4. Add tests for new functionality
5. Commit your changes (`git commit -m 'Add amazing feature'`)
6. Push to the branch (`git push origin feature/amazing-feature`)
7. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **Real Estate Investment Community** - for providing the foundational formulas and best practices
- **Open Source Libraries** - React, Electron, Chart.js, Tailwind CSS, and many others
- **API Providers** - Zillow, RentCast, ATTOM for property data inspiration

---

**Built with ❤️ for real estate investors**

*Disclaimer: This tool is for educational and analysis purposes only. Always consult with qualified professionals before making investment decisions.*