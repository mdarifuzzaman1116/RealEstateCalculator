
# RealEstateCalculator

> One-line input, full-stack analysis. Enter an address, get investor‑grade numbers: cash flow, cap rate, cash‑on‑cash ROI, DSCR, amortization, appreciation, IRR scenarios—clean, accurate, and fast—on web and desktop (Electron).

---

## 1) What this app does (Product Overview)

**RealEstateCalculator** removes spreadsheet chaos. A user types a property **address**, the app auto‑fetches public data (price, taxes, rent estimates, beds/baths, year built, square footage), runs all the key **investment calculations**, and presents the results in a single, clean dashboard. Users can optionally tweak assumptions (interest rate, vacancy, maintenance, management fee, etc.) and instantly see how returns change.

### Core goals
- **Minimal input**: Start with just the address. Defaults + API data fill in the rest.
- **Accurate math**: Mortgage math, NOI, cap rate, cash-on-cash, DSCR, amortization.
- **Investor-grade**: Equity build-up, appreciation, exit scenarios, IRR (V2), rent growth.
- **Cross‑platform**: Web app and desktop (Electron) with the same codebase.
- **Extensible**: Pluggable data sources (Zillow, RentCast, ATTOM, Estated, etc.).

---

## 2) Features

### MVP Features
- **Address-to-Analysis**: Type address → fetch → compute → results.
- **Auto‑Fetch Data** (via providers; user may override any field):
  - Estimated value (or recent sale price)
  - Property taxes (annual)
  - Insurance estimate (rule-of-thumb, adjustable)
  - Rent estimate (Zestimate/RentCast/other)
  - Beds, baths, living area (sqft), lot size, year built (when available)
- **Calculations** (details in §6):
  - Mortgage payment (P&I)
  - Operating expenses (tax, insurance, vacancy, maintenance, management)
  - Cash flow (monthly & annual)
  - NOI (Net Operating Income)
  - Cap rate
  - Cash‑on‑cash ROI
  - DSCR (Debt Service Coverage Ratio)
  - Break-even (months/years to recover initial cash)
- **Dashboard**:
  - Summary card (Cash Flow, Cap Rate, CoC ROI, DSCR)
  - Assumptions card (interest %, DP %, term, vacancy %, maintenance %, mgmt %)
  - Editable fetched fields (price, taxes, rent, insurance)
  - Charts: income vs expenses; amortization preview
- **Export**:
  - Save/Load scenario (local only in MVP)
  - Export PDF of the analysis (optional in MVP)

### V2 Features
- **Portfolio**: Save multiple properties, compare returns, sort/filter.
- **Scenarios**: Rent growth, expense shocks, rate changes, sensitivity analysis.
- **IRR / NPV**: Multi‑year cash flows + sale at year N, internal rate of return.
- **Amortization**: Full schedule download (CSV/PDF).
- **Market signals**: Price-to-rent ratio, GRM (gross rent multiplier), 1% rule checker.
- **API keys management UI**: Let users plug in their own Zillow/RentCast/ATTOM keys.
- **Authentication & Sync**: Sign in, cloud backups of analyses.
- **Mobile**: React Native client reusing the calculation engine.

---

## 3) Architecture

### Tech Stack
- **Frontend**: React + TypeScript (Vite or Next.js SPA mode)
- **Desktop**: Electron wrapper around the same React app
- **Server/API**: Node.js (Express or serverless functions) as a proxy to data providers
- **State**: React Query / Zustand
- **Build**: Vite + electron-builder (or electron-vite)

### Cross‑Platform Delivery
- **Web**: Deploy frontend + API to Vercel/Netlify/Render.
- **Desktop**: Package Electron for macOS/Windows/Linux with electron-builder.

### Data Provider Pattern
Create an interface so you can swap providers without changing the app:
```ts
export interface PropertyData {
  address: string;
  estPrice?: number;
  annualTax?: number;
  rentEstimate?: number;
  beds?: number;
  baths?: number;
  sqft?: number;
  yearBuilt?: number;
  lotSizeSqft?: number;
}

export interface ProviderResult {
  ok: boolean;
  data?: PropertyData;
  error?: string;
}

export interface PropertyProvider {
  fetchByAddress(address: string): Promise<ProviderResult>;
}
```
Then implement `ZillowProvider`, `RentCastProvider`, `AttomProvider`, etc., and chain them with fallback logic.

---

## 4) Getting Started (Local Dev)

### Prerequisites
- Node.js 18+
- pnpm or yarn or npm
- (Desktop) macOS/Windows/Linux build tools

### Directory Layout (suggested)
```
real-estate-calculator/
  apps/
    web/                  # React frontend (Vite)
    desktop/              # Electron wrapper (loads web app)
    api/                  # Node/Express or serverless functions
  packages/
    calc-engine/          # Pure TS calculation library (shared)
    ui/                   # Shared UI components (optional)
  .env.example
  README.md
```

### Environment Variables
Copy `.env.example` to `.env` and fill as needed.
```
# Frontend
VITE_API_BASE_URL=http://localhost:8787

# Backend provider keys (use your own, respect each provider’s TOS/rate limits)
ZILLOW_API_KEY=...
RENTCAST_API_KEY=...
ATTOM_API_KEY=...
ESTATED_API_KEY=...
GOOGLE_MAPS_API_KEY=...   # optional for geocoding/maps
```

### Install & Run (Monorepo example with pnpm)
```bash
pnpm install

# run API
cd apps/api && pnpm dev  # starts http://localhost:8787

# run web
cd ../../apps/web && pnpm dev  # starts http://localhost:5173

# run electron
cd ../../apps/desktop && pnpm dev
```

### Package Desktop
```bash
cd apps/desktop
pnpm build   # or: pnpm dist (electron-builder)
```

---

## 5) UI/UX Flow

1. **Search**: Single input → “Enter address”. Press Search.
2. **Fetch**: API hits providers (Zillow/RentCast/etc.), normalizes data.
3. **Review**: Show fetched values (price, taxes, rent). All editable.
4. **Assumptions**: Show/edit defaults (DP %, rate, term, vacancy, maintenance, mgmt, insurance rule).
5. **Results**: Summary KPIs (Cash Flow, Cap Rate, CoC ROI, DSCR). Detailed section expands.
6. **Export**: Save scenario (local), optional PDF export.

**Defaults (editable)**
- Down Payment: 20%
- Interest Rate: 6.50%
- Loan Term: 30 years
- Vacancy: 5%
- Maintenance: 5%
- Management: 8%
- Insurance: 0.7% of price per year (rough default; override if known)
- Closing Costs: 3% of price (up-front, affects CoC only)

---

## 6) Calculations (Authoritative Reference)

Notation:
- `P`: Purchase price (sale price)
- `dp`: down payment rate (e.g., 0.20)
- `L`: loan amount = `P * (1 - dp)`
- `r`: annual interest rate (e.g., 0.065)
- `i`: monthly interest = `r / 12`
- `n`: total months = `years * 12`
- `T_yr`: annual property tax
- `I_yr`: annual insurance (if not provided, default `% of P`)
- `R_mo`: monthly rent
- `vac`: vacancy rate (e.g., 0.05)
- `maint`: maintenance rate (e.g., 0.05)
- `mgmt`: management fee rate (e.g., 0.08)
- `CC`: closing costs (up-front $)
- `RH`: rehab costs (up-front $)

### 6.1 Mortgage (P&I)
Monthly mortgage payment (amortizing loan):
```
L = P * (1 - dp)
i = r / 12
n = years * 12

PMT = L * [ i * (1 + i)^n ] / [ (1 + i)^n - 1 ]
```
(Use this standard PMT formula; handle zero‑rate edge case.)

### 6.2 Operating Expenses (monthly)
```
tax_mo  = T_yr / 12
ins_mo  = I_yr / 12     # if I_yr not fetched: I_yr = P * insurance_pct
vac_mo  = R_mo * vac
maint_mo= R_mo * maint
mgmt_mo = R_mo * mgmt
```
> Note: If you manage yourself, set `mgmt = 0` or hide the item.

### 6.3 Net Operating Income (NOI) & Cash Flow
```
NOI = (R_mo * 12) - (T_yr + I_yr + (R_mo*12*vac) + (R_mo*12*maint) + (R_mo*12*mgmt))

CashFlow_mo = R_mo - (PMT + tax_mo + ins_mo + vac_mo + maint_mo + mgmt_mo)
CashFlow_yr = CashFlow_mo * 12
```

### 6.4 Key Metrics
```
CapRate           = NOI / P
InitialCash       = (P * dp) + CC + RH
CashOnCash        = CashFlow_yr / InitialCash
DebtService_yr    = PMT * 12
DSCR              = NOI / DebtService_yr
BreakEven_years   = InitialCash / max(CashFlow_yr, 0.0001)
```

### 6.5 Secondary Metrics (optional, exposed in V2)
```
PriceToRentRatio  = P / (R_mo * 12)
GRM               = P / (R_mo * 12)   # gross rent multiplier (same as price-to-gross-rent)
OnePercentRule    = (R_mo >= 0.01 * P)  # boolean check
LTV               = L / P
```

### 6.6 Appreciation & Equity (multi‑year projections)
Assumptions:
- `app`: annual appreciation rate (e.g., 0.03)
- `rent_g`: annual rent growth (e.g., 0.02)

For year `t` (t = 0..N):
```
Value_t      = P * (1 + app)^t
Rent_t       = R_mo * (1 + rent_g)^t

# Loan amortization:
Balance_0    = L
For each month m in 1..(12*t): 
   interest_m = Balance_(m-1) * i
   principal_m= PMT - interest_m
   Balance_m  = Balance_(m-1) - principal_m

Balance_t_yr = Balance_(12*t)
Equity_t     = Value_t - Balance_t_yr
```

### 6.7 Exit Scenario (sell at year N)
Assumptions:
- `sellCost`: selling cost rate (e.g., 0.06 of sale price)

```
SalePrice_N     = Value_N
SellingCosts_N  = SalePrice_N * sellCost
Proceeds_N      = SalePrice_N - SellingCosts_N - Balance_N
TotalProfit_N   = (Σ CashFlow_yr 0→N) + Proceeds_N - InitialCash
```

### 6.8 IRR (V2)
Build an annual cash flow series:
```
CF_0 = -InitialCash
CF_t = CashFlow_yr_t (for t = 1..N-1)
CF_N = CashFlow_yr_N + Proceeds_N
IRR = irr(CF_0..CF_N)  # numerical root-finding
```

---

## 7) Calculation Engine (TypeScript, reusable)

Place in `packages/calc-engine/index.ts`:
```ts
export type Inputs = {
  price: number;         // P
  dpRate: number;        // dp
  rate: number;          // r (annual)
  years: number;         // term
  taxAnnual: number;     // T_yr
  insAnnual: number;     // I_yr
  rentMonthly: number;   // R_mo
  vacancyRate: number;   // vac
  maintenanceRate: number; // maint
  mgmtRate: number;      // mgmt
  closingCosts: number;  // CC
  rehabCosts: number;    // RH
};

export type Outputs = {
  loanAmount: number;
  pmtMonthly: number;
  expensesMonthly: {
    tax: number;
    insurance: number;
    vacancy: number;
    maintenance: number;
    management: number;
  };
  cashflowMonthly: number;
  cashflowAnnual: number;
  noi: number;
  capRate: number;
  cashOnCash: number;
  dscr: number;
  initialCash: number;
  breakEvenYears: number;
};

export function compute(inputs: Inputs): Outputs {
  const {
    price, dpRate, rate, years, taxAnnual, insAnnual, rentMonthly,
    vacancyRate, maintenanceRate, mgmtRate, closingCosts, rehabCosts
  } = inputs;

  const loanAmount = price * (1 - dpRate);
  const i = rate / 12;
  const n = years * 12;

  let pmtMonthly: number;
  if (rate === 0) {
    pmtMonthly = loanAmount / n;
  } else {
    const pow = Math.pow(1 + i, n);
    pmtMonthly = loanAmount * (i * pow) / (pow - 1);
  }

  const tax_mo = taxAnnual / 12;
  const ins_mo = insAnnual / 12;
  const vac_mo = rentMonthly * vacancyRate;
  const maint_mo = rentMonthly * maintenanceRate;
  const mgmt_mo = rentMonthly * mgmtRate;

  const cashflowMonthly = rentMonthly - (pmtMonthly + tax_mo + ins_mo + vac_mo + maint_mo + mgmt_mo);
  const cashflowAnnual = cashflowMonthly * 12;

  const NOI = (rentMonthly * 12) - (taxAnnual + insAnnual + (rentMonthly * 12 * (vacancyRate + maintenanceRate + mgmtRate)));
  const capRate = NOI / price;

  const initialCash = (price * dpRate) + closingCosts + rehabCosts;
  const debtServiceAnnual = pmtMonthly * 12;
  const dscr = debtServiceAnnual === 0 ? Infinity : (NOI / debtServiceAnnual);

  const breakEvenYears = cashflowAnnual <= 0 ? Infinity : (initialCash / cashflowAnnual);

  return {
    loanAmount,
    pmtMonthly,
    expensesMonthly: { tax: tax_mo, insurance: ins_mo, vacancy: vac_mo, maintenance: maint_mo, management: mgmt_mo },
    cashflowMonthly,
    cashflowAnnual,
    noi: NOI,
    capRate,
    cashOnCash: initialCash === 0 ? Infinity : (cashflowAnnual / initialCash),
    dscr,
    initialCash,
    breakEvenYears,
  };
}
```

---

## 8) Backend API (sketch)

### Endpoints
```
GET /api/analyze?address=123+Main+St+NY
  → fetches property data via provider adapters
  → merges with defaults
  → returns normalized payload + computed results

GET /api/providers/health
  → surface provider status & rate-limit warnings
```

### Normalized Response (example)
```json
{
  "address": "123 Main St, Brooklyn, NY",
  "fetched": {
    "estPrice": 875000,
    "annualTax": 8700,
    "rentEstimate": 3200,
    "beds": 3,
    "baths": 2,
    "sqft": 1400,
    "yearBuilt": 1920
  },
  "assumptions": {
    "downPaymentRate": 0.20,
    "interestRate": 0.065,
    "termYears": 30,
    "vacancyRate": 0.05,
    "maintenanceRate": 0.05,
    "mgmtRate": 0.08,
    "insuranceAnnual": 6125,
    "closingCosts": 0.03
  },
  "computed": {
    "cashflowMonthly": 412.35,
    "cashflowAnnual": 4948.20,
    "capRate": 0.058,
    "cashOnCash": 0.042,
    "dscr": 1.25
  }
}
```

---

## 9) Data Providers (Integration Notes)

- **Zillow** (or equivalents) for price, rent estimate, property facts. Requires API key/plan.
- **RentCast / Estated / ATTOM** as alternatives/fallbacks.
- **Geocoding** (Google Maps, Mapbox, or free Nominatim) to standardize addresses.
- Respect each provider’s **TOS**, attribution, and **rate limits**.
- Make all fetched values **user‑editable** to correct bad data.

---

## 10) Testing

- **Unit tests** on `calc-engine` formulas (PMT, NOI, cap rate, CoC, DSCR).
- **Mock providers** for deterministic API tests.
- **Golden scenarios**: Encode a few known properties with expected outputs.

Example (Vitest/Jest):
```ts
import { compute } from "@app/calc-engine";

test("baseline 20% DP 6.5% 30yr", () => {
  const out = compute({
    price: 500000, dpRate: 0.20, rate: 0.065, years: 30,
    taxAnnual: 6000, insAnnual: 3500, rentMonthly: 3000,
    vacancyRate: 0.05, maintenanceRate: 0.05, mgmtRate: 0.08,
    closingCosts: 15000, rehabCosts: 0,
  });
  expect(out.capRate).toBeGreaterThan(0);
  expect(out.dscr).toBeGreaterThan(1);
});
```

---

## 11) Security & Privacy

- Never store provider API keys in the client. Use a server proxy.
- Do not log full API responses or PII.
- Allow users to opt‑out of telemetry.
- Cache anonymized results carefully; respect provider policies.

---

## 12) Roadmap

- **1.0 (MVP)**: Address input → fetch → compute → dashboard, export PDF.
- **1.1**: Portfolio save/compare, more charts, GRM & 1% rule.
- **1.2**: IRR/NPV, exit scenarios, rent growth modeling.
- **1.3**: Auth + cloud sync, provider settings UI.
- **1.4**: Mobile client (React Native).

---

## 13) License

MIT (update if needed for your distribution model).

---

## 14) Acknowledgments

Thanks to the original spreadsheet models that inspired the calculation set (cash flow, cap rate, cash‑on‑cash, equity, etc.). This app packages that know‑how into a clean, extensible tool for investors.
