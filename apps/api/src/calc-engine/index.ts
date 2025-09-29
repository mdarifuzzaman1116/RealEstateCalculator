export interface Inputs {
  price: number;         // P - Purchase price
  dpRate: number;        // dp - Down payment rate (e.g., 0.20 for 20%)
  rate: number;          // r - Annual interest rate (e.g., 0.065 for 6.5%)
  years: number;         // Loan term in years
  taxAnnual: number;     // T_yr - Annual property tax
  insAnnual: number;     // I_yr - Annual insurance
  rentMonthly: number;   // R_mo - Monthly rent
  vacancyRate: number;   // vac - Vacancy rate (e.g., 0.05 for 5%)
  maintenanceRate: number; // maint - Maintenance rate (e.g., 0.05 for 5%)
  mgmtRate: number;      // mgmt - Management fee rate (e.g., 0.08 for 8%)
  closingCosts: number;  // CC - Closing costs (up-front $)
  rehabCosts: number;    // RH - Rehab costs (up-front $)
}

export interface ExpensesBreakdown {
  tax: number;
  insurance: number;
  vacancy: number;
  maintenance: number;
  management: number;
  total: number;
}

export interface Outputs {
  loanAmount: number;
  pmtMonthly: number;
  expensesMonthly: ExpensesBreakdown;
  cashflowMonthly: number;
  cashflowAnnual: number;
  noi: number;           // Net Operating Income
  capRate: number;       // Capitalization Rate
  cashOnCash: number;    // Cash-on-Cash Return
  dscr: number;          // Debt Service Coverage Ratio
  initialCash: number;   // Total initial investment
  breakEvenYears: number; // Years to recover initial investment
  // Additional useful metrics
  ltv: number;           // Loan-to-Value ratio
  priceToRentRatio: number; // Price divided by annual rent
  grm: number;           // Gross Rent Multiplier
  onePercentRule: boolean; // Monthly rent >= 1% of price
}

/**
 * Calculate mortgage payment using standard amortization formula
 * PMT = L * [ i * (1 + i)^n ] / [ (1 + i)^n - 1 ]
 */
function calculateMortgagePayment(
  loanAmount: number,
  annualRate: number,
  years: number
): number {
  if (loanAmount === 0) return 0;
  if (annualRate === 0) return loanAmount / (years * 12);

  const monthlyRate = annualRate / 12;
  const numPayments = years * 12;
  const pow = Math.pow(1 + monthlyRate, numPayments);

  return loanAmount * (monthlyRate * pow) / (pow - 1);
}

/**
 * Main calculation function that computes all real estate investment metrics
 */
export function compute(inputs: Inputs): Outputs {
  const {
    price,
    dpRate,
    rate,
    years,
    taxAnnual,
    insAnnual,
    rentMonthly,
    vacancyRate,
    maintenanceRate,
    mgmtRate,
    closingCosts,
    rehabCosts
  } = inputs;

  // Validate inputs
  if (price <= 0) throw new Error('Price must be positive');
  if (dpRate < 0 || dpRate > 1) throw new Error('Down payment rate must be between 0 and 1');
  if (rate < 0) throw new Error('Interest rate must be non-negative');
  if (years <= 0) throw new Error('Loan term must be positive');

  // Basic loan calculations
  const loanAmount = price * (1 - dpRate);
  const pmtMonthly = calculateMortgagePayment(loanAmount, rate, years);

  // Monthly expense breakdown
  const tax_mo = taxAnnual / 12;
  const ins_mo = insAnnual / 12;
  const vac_mo = rentMonthly * vacancyRate;
  const maint_mo = rentMonthly * maintenanceRate;
  const mgmt_mo = rentMonthly * mgmtRate;
  const totalExpenses_mo = tax_mo + ins_mo + vac_mo + maint_mo + mgmt_mo;

  const expensesMonthly: ExpensesBreakdown = {
    tax: tax_mo,
    insurance: ins_mo,
    vacancy: vac_mo,
    maintenance: maint_mo,
    management: mgmt_mo,
    total: totalExpenses_mo
  };

  // Cash flow calculations
  const cashflowMonthly = rentMonthly - (pmtMonthly + totalExpenses_mo);
  const cashflowAnnual = cashflowMonthly * 12;

  // Net Operating Income (before debt service)
  const grossRentAnnual = rentMonthly * 12;
  const operatingExpensesAnnual = taxAnnual + insAnnual + (grossRentAnnual * (vacancyRate + maintenanceRate + mgmtRate));
  const noi = grossRentAnnual - operatingExpensesAnnual;

  // Key investment metrics
  const capRate = noi / price;
  const initialCash = (price * dpRate) + closingCosts + rehabCosts;
  const cashOnCash = initialCash === 0 ? Infinity : (cashflowAnnual / initialCash);
  
  const debtServiceAnnual = pmtMonthly * 12;
  const dscr = debtServiceAnnual === 0 ? Infinity : (noi / debtServiceAnnual);
  
  const breakEvenYears = cashflowAnnual <= 0 ? Infinity : (initialCash / cashflowAnnual);

  // Additional metrics
  const ltv = loanAmount / price;
  const annualRent = rentMonthly * 12;
  const priceToRentRatio = price / annualRent;
  const grm = priceToRentRatio; // Same calculation
  const onePercentRule = rentMonthly >= (0.01 * price);

  return {
    loanAmount,
    pmtMonthly,
    expensesMonthly,
    cashflowMonthly,
    cashflowAnnual,
    noi,
    capRate,
    cashOnCash,
    dscr,
    initialCash,
    breakEvenYears,
    ltv,
    priceToRentRatio,
    grm,
    onePercentRule
  };
}

/**
 * Create default assumptions for calculations
 */
export function getDefaultAssumptions(): Partial<Inputs> {
  return {
    dpRate: 0.20,        // 20% down
    rate: 0.065,         // 6.5% interest
    years: 30,           // 30-year loan
    vacancyRate: 0.05,   // 5% vacancy
    maintenanceRate: 0.05, // 5% maintenance
    mgmtRate: 0.08,      // 8% management
    closingCosts: 0,     // Will be calculated as % of price if not specified
    rehabCosts: 0
  };
}

/**
 * Calculate default insurance as percentage of property price
 */
export function calculateDefaultInsurance(price: number, rate: number = 0.007): number {
  return price * rate; // Default 0.7% of price per year
}

/**
 * Calculate default closing costs as percentage of property price
 */
export function calculateDefaultClosingCosts(price: number, rate: number = 0.03): number {
  return price * rate; // Default 3% of price
}

/**
 * Multi-year projection with appreciation and rent growth
 */
export interface ProjectionInputs extends Inputs {
  appreciationRate: number;  // Annual appreciation rate (e.g., 0.03 for 3%)
  rentGrowthRate: number;    // Annual rent growth rate (e.g., 0.02 for 2%)
  projectionYears: number;   // Number of years to project
  sellCostRate: number;      // Selling cost rate (e.g., 0.06 for 6%)
}

export interface YearProjection {
  year: number;
  propertyValue: number;
  monthlyRent: number;
  annualRent: number;
  cashflowAnnual: number;
  loanBalance: number;
  equity: number;
}

export interface ProjectionResult {
  years: YearProjection[];
  exitScenario: {
    salePrice: number;
    sellingCosts: number;
    loanBalance: number;
    proceeds: number;
    totalCashFlow: number;
    totalProfit: number;
    irr?: number; // Will be calculated if possible
  };
}

/**
 * Calculate loan balance after a certain number of payments
 */
function calculateLoanBalance(
  originalLoanAmount: number,
  monthlyPayment: number,
  monthlyRate: number,
  paymentsCompleted: number
): number {
  if (monthlyRate === 0) {
    return Math.max(0, originalLoanAmount - (monthlyPayment * paymentsCompleted));
  }

  const pow = Math.pow(1 + monthlyRate, paymentsCompleted);
  const totalPow = Math.pow(1 + monthlyRate, originalLoanAmount > 0 ? 
    Math.log(monthlyPayment / (monthlyPayment - originalLoanAmount * monthlyRate)) / Math.log(1 + monthlyRate) : 0);
  
  return originalLoanAmount * (pow - totalPow) / (1 - totalPow);
}

/**
 * Generate multi-year projections with appreciation and rent growth
 */
export function generateProjections(inputs: ProjectionInputs): ProjectionResult {
  const baseCalculation = compute(inputs);
  const years: YearProjection[] = [];
  
  const monthlyRate = inputs.rate / 12;
  let cumulativeCashFlow = 0;

  for (let year = 0; year <= inputs.projectionYears; year++) {
    const propertyValue = inputs.price * Math.pow(1 + inputs.appreciationRate, year);
    const monthlyRent = inputs.rentMonthly * Math.pow(1 + inputs.rentGrowthRate, year);
    const annualRent = monthlyRent * 12;
    
    // Recalculate expenses and cash flow with new rent
    const adjustedInputs = { ...inputs, rentMonthly: monthlyRent };
    const yearCalculation = compute(adjustedInputs);
    
    const paymentsCompleted = year * 12;
    const loanBalance = paymentsCompleted === 0 ? baseCalculation.loanAmount :
      Math.max(0, calculateLoanBalance(baseCalculation.loanAmount, baseCalculation.pmtMonthly, monthlyRate, paymentsCompleted));
    
    const equity = propertyValue - loanBalance;
    
    years.push({
      year,
      propertyValue,
      monthlyRent,
      annualRent,
      cashflowAnnual: yearCalculation.cashflowAnnual,
      loanBalance,
      equity
    });

    if (year > 0) {
      cumulativeCashFlow += yearCalculation.cashflowAnnual;
    }
  }

  // Exit scenario at final year
  const finalYear = years[years.length - 1];
  const salePrice = finalYear.propertyValue;
  const sellingCosts = salePrice * inputs.sellCostRate;
  const proceeds = salePrice - sellingCosts - finalYear.loanBalance;
  const totalProfit = cumulativeCashFlow + proceeds - baseCalculation.initialCash;

  return {
    years,
    exitScenario: {
      salePrice,
      sellingCosts,
      loanBalance: finalYear.loanBalance,
      proceeds,
      totalCashFlow: cumulativeCashFlow,
      totalProfit
    }
  };
}