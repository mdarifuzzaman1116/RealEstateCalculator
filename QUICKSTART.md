# Quick Start Guide 🚀

## Fastest Way to Try the App

### Option 1: Instant Demo (No Installation)
```bash
# Start local server and open demo
npm run demo
# Then open: http://localhost:8080/demo.html
```

### Option 2: Full Development Setup
```bash
# 1. Install all dependencies
npm run setup

# 2. Start API and Web app
npm run dev

# 3. Open desktop app (separate terminal)
npm run dev:desktop
```

### Option 3: Individual Components
```bash
# Just the calculation engine tests
cd packages/calc-engine && npm test

# Just the API server
cd apps/api && npm run dev

# Just the React web app
cd apps/web && npm run dev

# Just the desktop app
cd apps/desktop && npm run dev
```

## What Each Component Does

- **Demo** (`demo.html`) - Instant interactive calculator, no build required
- **Calculation Engine** (`packages/calc-engine`) - Core math library with comprehensive real estate formulas
- **Web App** (`apps/web`) - Modern React frontend with charts and interactive UI
- **API Server** (`apps/api`) - RESTful backend with property data and analysis endpoints
- **Desktop App** (`apps/desktop`) - Cross-platform Electron wrapper with native features

## Default Ports

- Demo: http://localhost:8080/demo.html
- Web App: http://localhost:5173
- API Server: http://localhost:3001
- Desktop App: Native application window

## Troubleshooting

**Build Issues?** Try the standalone demo first - it requires no compilation.

**Missing Dependencies?** Run `npm run clean && npm run setup`

**Port Conflicts?** Check if ports 3001 or 5173 are in use and kill those processes.

**Quick Test:** Navigate to http://localhost:3001/health to verify API is running.

## Example Property Analysis

Try these inputs in any interface:
- **Property Price:** $300,000
- **Down Payment:** $60,000 (20%)
- **Monthly Rent:** $2,500
- **Monthly Expenses:** $800
- **Interest Rate:** 7%

Expected Results:
- **Monthly Cash Flow:** ~$635
- **Cap Rate:** ~6.8%
- **Cash-on-Cash ROI:** ~12.7%
- **DSCR:** ~1.50

🎉 **That's it!** You now have a fully functional real estate investment calculator.