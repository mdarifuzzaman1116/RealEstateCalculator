import { describe, it, expect } from 'vitest';
import { 
  compute, 
  getDefaultAssumptions, 
  calculateDefaultInsurance, 
  calculateDefaultClosingCosts,
  type Inputs 
} from './index';

describe('Real Estate Calculator', () => {
  const baseInputs: Inputs = {
    price: 500000,
    dpRate: 0.20,
    rate: 0.065,
    years: 30,
    taxAnnual: 6000,
    insAnnual: 3500,
    rentMonthly: 3000,
    vacancyRate: 0.05,
    maintenanceRate: 0.05,
    mgmtRate: 0.08,
    closingCosts: 15000,
    rehabCosts: 0
  };

  describe('compute function', () => {
    it('should calculate basic mortgage metrics correctly', () => {
      const result = compute(baseInputs);
      
      expect(result.loanAmount).toBe(400000); // 80% of 500k
      expect(result.pmtMonthly).toBeCloseTo(2528.27, 1); // Standard mortgage calculation
      expect(result.initialCash).toBe(115000); // 20% down + closing costs
    });

    it('should calculate cash flow correctly', () => {
      const result = compute(baseInputs);
      
      // Monthly expenses: tax (500) + insurance (291.67) + vacancy (150) + maintenance (150) + management (240)
      const expectedMonthlyExpenses = 500 + 291.67 + 150 + 150 + 240;
      expect(result.expensesMonthly.total).toBeCloseTo(expectedMonthlyExpenses, 1);
      
      // Cash flow = rent - (mortgage + expenses)
      const expectedCashFlow = 3000 - (result.pmtMonthly + expectedMonthlyExpenses);
      expect(result.cashflowMonthly).toBeCloseTo(expectedCashFlow, 1);
    });

    it('should calculate investment metrics correctly', () => {
      const result = compute(baseInputs);
      
      // NOI = Annual rent - operating expenses (excluding debt service)
      const annualRent = 36000;
      const operatingExpenses = 6000 + 3500 + (36000 * 0.18); // tax + ins + (vacancy + maint + mgmt)
      const expectedNOI = annualRent - operatingExpenses;
      expect(result.noi).toBeCloseTo(expectedNOI, 1);
      
      // Cap rate = NOI / Price
      expect(result.capRate).toBeCloseTo(expectedNOI / 500000, 4);
      
      // Cash on cash = Annual cash flow / Initial cash
      expect(result.cashOnCash).toBeCloseTo(result.cashflowAnnual / 115000, 4);
      
      // DSCR = NOI / Annual debt service
      const annualDebtService = result.pmtMonthly * 12;
      expect(result.dscr).toBeCloseTo(expectedNOI / annualDebtService, 2);
    });

    it('should handle zero interest rate correctly', () => {
      const zeroRateInputs = { ...baseInputs, rate: 0 };
      const result = compute(zeroRateInputs);
      
      // With 0% interest, payment should be principal only
      expect(result.pmtMonthly).toBeCloseTo(400000 / (30 * 12), 1);
    });

    it('should calculate additional metrics correctly', () => {
      const result = compute(baseInputs);
      
      expect(result.ltv).toBe(0.8); // 80% loan-to-value
      expect(result.priceToRentRatio).toBeCloseTo(500000 / 36000, 2);
      expect(result.grm).toBe(result.priceToRentRatio); // Same calculation
      expect(result.onePercentRule).toBe(false); // 3000 < 5000 (1% of 500k)
    });

    it('should pass the 1% rule test', () => {
      const onePercentInputs = { ...baseInputs, rentMonthly: 5500 };
      const result = compute(onePercentInputs);
      
      expect(result.onePercentRule).toBe(true); // 5500 > 5000 (1% of 500k)
    });
  });

  describe('helper functions', () => {
    it('should provide reasonable defaults', () => {
      const defaults = getDefaultAssumptions();
      
      expect(defaults.dpRate).toBe(0.20);
      expect(defaults.rate).toBe(0.065);
      expect(defaults.years).toBe(30);
      expect(defaults.vacancyRate).toBe(0.05);
      expect(defaults.maintenanceRate).toBe(0.05);
      expect(defaults.mgmtRate).toBe(0.08);
    });

    it('should calculate default insurance correctly', () => {
      const insurance = calculateDefaultInsurance(500000);
      expect(insurance).toBe(3500); // 0.7% of 500k
    });

    it('should calculate default closing costs correctly', () => {
      const closingCosts = calculateDefaultClosingCosts(500000);
      expect(closingCosts).toBe(15000); // 3% of 500k
    });
  });

  describe('input validation', () => {
    it('should throw error for invalid price', () => {
      const invalidInputs = { ...baseInputs, price: 0 };
      expect(() => compute(invalidInputs)).toThrow('Price must be positive');
    });

    it('should throw error for invalid down payment rate', () => {
      const invalidInputs = { ...baseInputs, dpRate: 1.5 };
      expect(() => compute(invalidInputs)).toThrow('Down payment rate must be between 0 and 1');
    });

    it('should throw error for negative interest rate', () => {
      const invalidInputs = { ...baseInputs, rate: -0.1 };
      expect(() => compute(invalidInputs)).toThrow('Interest rate must be non-negative');
    });

    it('should throw error for invalid loan term', () => {
      const invalidInputs = { ...baseInputs, years: 0 };
      expect(() => compute(invalidInputs)).toThrow('Loan term must be positive');
    });
  });

  describe('edge cases', () => {
    it('should handle 100% cash purchase', () => {
      const cashInputs = { ...baseInputs, dpRate: 1.0 };
      const result = compute(cashInputs);
      
      expect(result.loanAmount).toBe(0);
      expect(result.pmtMonthly).toBe(0);
      expect(result.dscr).toBe(Infinity); // No debt service
    });

    it('should handle negative cash flow scenario', () => {
      const negativeCashFlowInputs = { ...baseInputs, rentMonthly: 1000 };
      const result = compute(negativeCashFlowInputs);
      
      expect(result.cashflowMonthly).toBeLessThan(0);
      expect(result.cashflowAnnual).toBeLessThan(0);
      expect(result.breakEvenYears).toBe(Infinity);
    });
  });
});