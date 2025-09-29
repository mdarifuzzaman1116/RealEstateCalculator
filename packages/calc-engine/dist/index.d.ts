export interface Inputs {
    price: number;
    dpRate: number;
    rate: number;
    years: number;
    taxAnnual: number;
    insAnnual: number;
    rentMonthly: number;
    vacancyRate: number;
    maintenanceRate: number;
    mgmtRate: number;
    closingCosts: number;
    rehabCosts: number;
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
    noi: number;
    capRate: number;
    cashOnCash: number;
    dscr: number;
    initialCash: number;
    breakEvenYears: number;
    ltv: number;
    priceToRentRatio: number;
    grm: number;
    onePercentRule: boolean;
}
/**
 * Main calculation function that computes all real estate investment metrics
 */
export declare function compute(inputs: Inputs): Outputs;
/**
 * Create default assumptions for calculations
 */
export declare function getDefaultAssumptions(): Partial<Inputs>;
/**
 * Calculate default insurance as percentage of property price
 */
export declare function calculateDefaultInsurance(price: number, rate?: number): number;
/**
 * Calculate default closing costs as percentage of property price
 */
export declare function calculateDefaultClosingCosts(price: number, rate?: number): number;
/**
 * Multi-year projection with appreciation and rent growth
 */
export interface ProjectionInputs extends Inputs {
    appreciationRate: number;
    rentGrowthRate: number;
    projectionYears: number;
    sellCostRate: number;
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
        irr?: number;
    };
}
/**
 * Generate multi-year projections with appreciation and rent growth
 */
export declare function generateProjections(inputs: ProjectionInputs): ProjectionResult;
//# sourceMappingURL=index.d.ts.map