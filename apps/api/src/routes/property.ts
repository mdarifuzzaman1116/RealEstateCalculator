import express from 'express'
import { z } from 'zod'
import { compute, getDefaultAssumptions, calculateDefaultInsurance, calculateDefaultClosingCosts, type Inputs } from '../calc-engine/index.js'
import { PropertyService } from '../services/PropertyService.js'

const router = express.Router()

// Validation schemas
const AnalyzeRequestSchema = z.object({
  address: z.string().min(1, 'Address is required'),
  overrides: z.object({
    price: z.number().optional(),
    taxAnnual: z.number().optional(),
    insAnnual: z.number().optional(),
    rentMonthly: z.number().optional(),
    beds: z.number().optional(),
    baths: z.number().optional(),
    sqft: z.number().optional(),
    yearBuilt: z.number().optional()
  }).optional(),
  assumptions: z.object({
    dpRate: z.number().min(0).max(1).optional(),
    rate: z.number().min(0).optional(),
    years: z.number().min(1).max(50).optional(),
    vacancyRate: z.number().min(0).max(1).optional(),
    maintenanceRate: z.number().min(0).max(1).optional(),
    mgmtRate: z.number().min(0).max(1).optional(),
    closingCosts: z.number().min(0).optional(),
    rehabCosts: z.number().min(0).optional()
  }).optional()
})

const propertyService = new PropertyService()

// Analyze property endpoint
router.post('/analyze', async (req, res) => {
  try {
    // Validate request
    const validationResult = AnalyzeRequestSchema.safeParse(req.body)
    if (!validationResult.success) {
      return res.status(400).json({
        error: 'Validation Error',
        details: validationResult.error.errors
      })
    }

    const { address, overrides = {}, assumptions = {} } = validationResult.data

    // Fetch property data
    console.log(`Fetching property data for: ${address}`)
    const propertyResult = await propertyService.fetchPropertyData(address)
    
    if (!propertyResult.success) {
      return res.status(422).json({
        error: 'Property Data Error',
        message: propertyResult.error || 'Unable to fetch property data'
      })
    }

    // Merge fetched data with overrides
    const propertyData = { ...propertyResult.data, ...overrides }

    // Ensure we have minimum required data
    if (!propertyData.price || propertyData.price <= 0) {
      return res.status(422).json({
        error: 'Invalid Property Data',
        message: 'Property price is required and must be greater than 0'
      })
    }

    if (!propertyData.rentMonthly || propertyData.rentMonthly <= 0) {
      return res.status(422).json({
        error: 'Invalid Property Data',
        message: 'Monthly rent is required and must be greater than 0'
      })
    }

    // Merge assumptions with defaults
    const defaultAssumptions = getDefaultAssumptions()
    const finalAssumptions = { ...defaultAssumptions, ...assumptions }

    // Calculate default values if not provided
    const insAnnual = propertyData.insAnnual || calculateDefaultInsurance(propertyData.price)
    const closingCosts = finalAssumptions.closingCosts || calculateDefaultClosingCosts(propertyData.price)

    // Prepare calculation inputs
    const calculationInputs: Inputs = {
      price: propertyData.price,
      dpRate: finalAssumptions.dpRate!,
      rate: finalAssumptions.rate!,
      years: finalAssumptions.years!,
      taxAnnual: propertyData.taxAnnual || 0,
      insAnnual,
      rentMonthly: propertyData.rentMonthly,
      vacancyRate: finalAssumptions.vacancyRate!,
      maintenanceRate: finalAssumptions.maintenanceRate!,
      mgmtRate: finalAssumptions.mgmtRate!,
      closingCosts,
      rehabCosts: finalAssumptions.rehabCosts!
    }

    // Calculate results
    const results = compute(calculationInputs)

    // Return comprehensive response
    res.json({
      address: propertyData.address,
      fetched: {
        estPrice: propertyData.price,
        annualTax: propertyData.taxAnnual,
        rentEstimate: propertyData.rentMonthly,
        beds: propertyData.beds,
        baths: propertyData.baths,
        sqft: propertyData.sqft,
        yearBuilt: propertyData.yearBuilt,
        insuranceAnnual: insAnnual
      },
      assumptions: {
        downPaymentRate: finalAssumptions.dpRate,
        interestRate: finalAssumptions.rate,
        termYears: finalAssumptions.years,
        vacancyRate: finalAssumptions.vacancyRate,
        maintenanceRate: finalAssumptions.maintenanceRate,
        mgmtRate: finalAssumptions.mgmtRate,
        closingCosts,
        rehabCosts: finalAssumptions.rehabCosts
      },
      computed: {
        loanAmount: results.loanAmount,
        monthlyPayment: results.pmtMonthly,
        monthlyExpenses: results.expensesMonthly,
        cashflowMonthly: results.cashflowMonthly,
        cashflowAnnual: results.cashflowAnnual,
        noi: results.noi,
        capRate: results.capRate,
        cashOnCash: results.cashOnCash,
        dscr: results.dscr,
        initialCash: results.initialCash,
        breakEvenYears: results.breakEvenYears,
        ltv: results.ltv,
        priceToRentRatio: results.priceToRentRatio,
        onePercentRule: results.onePercentRule
      },
      metadata: {
        calculatedAt: new Date().toISOString(),
        version: '1.0.0'
      }
    })

  } catch (error) {
    console.error('Analysis error:', error)
    res.status(500).json({
      error: 'Analysis Error',
      message: error instanceof Error ? error.message : 'Unknown error occurred'
    })
  }
})

// Get property providers status
router.get('/providers/status', (req, res) => {
  res.json({
    providers: propertyService.getProviderStatus(),
    lastUpdated: new Date().toISOString()
  })
})

export { router as propertyRoutes }