"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.compute = compute;
exports.getDefaultAssumptions = getDefaultAssumptions;
exports.calculateDefaultInsurance = calculateDefaultInsurance;
exports.calculateDefaultClosingCosts = calculateDefaultClosingCosts;
exports.generateProjections = generateProjections;
/**
 * Calculate mortgage payment using standard amortization formula
 * PMT = L * [ i * (1 + i)^n ] / [ (1 + i)^n - 1 ]
 */
function calculateMortgagePayment(loanAmount, annualRate, years) {
    if (loanAmount === 0)
        return 0;
    if (annualRate === 0)
        return loanAmount / (years * 12);
    const monthlyRate = annualRate / 12;
    const numPayments = years * 12;
    const pow = Math.pow(1 + monthlyRate, numPayments);
    return loanAmount * (monthlyRate * pow) / (pow - 1);
}
/**
 * Main calculation function that computes all real estate investment metrics
 */
function compute(inputs) {
    const { price, dpRate, rate, years, taxAnnual, insAnnual, rentMonthly, vacancyRate, maintenanceRate, mgmtRate, closingCosts, rehabCosts } = inputs;
    // Validate inputs
    if (price <= 0)
        throw new Error('Price must be positive');
    if (dpRate < 0 || dpRate > 1)
        throw new Error('Down payment rate must be between 0 and 1');
    if (rate < 0)
        throw new Error('Interest rate must be non-negative');
    if (years <= 0)
        throw new Error('Loan term must be positive');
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
    const expensesMonthly = {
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
function getDefaultAssumptions() {
    return {
        dpRate: 0.20, // 20% down
        rate: 0.065, // 6.5% interest
        years: 30, // 30-year loan
        vacancyRate: 0.05, // 5% vacancy
        maintenanceRate: 0.05, // 5% maintenance
        mgmtRate: 0.08, // 8% management
        closingCosts: 0, // Will be calculated as % of price if not specified
        rehabCosts: 0
    };
}
/**
 * Calculate default insurance as percentage of property price
 */
function calculateDefaultInsurance(price, rate = 0.007) {
    return price * rate; // Default 0.7% of price per year
}
/**
 * Calculate default closing costs as percentage of property price
 */
function calculateDefaultClosingCosts(price, rate = 0.03) {
    return price * rate; // Default 3% of price
}
/**
 * Calculate loan balance after a certain number of payments
 */
function calculateLoanBalance(originalLoanAmount, monthlyPayment, monthlyRate, paymentsCompleted) {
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
function generateProjections(inputs) {
    const baseCalculation = compute(inputs);
    const years = [];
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
//# sourceMappingURL=index.js.map