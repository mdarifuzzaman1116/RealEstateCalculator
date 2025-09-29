import React, { useState, useEffect } from 'react'
import { Calculator, TrendingUp, Home, DollarSign } from 'lucide-react'
import { PropertyForm } from './components/PropertyForm'
import { ResultsDashboard } from './components/ResultsDashboard'
import { AssumptionsPanel } from './components/AssumptionsPanel'
import { compute, getDefaultAssumptions, calculateDefaultInsurance, calculateDefaultClosingCosts, type Inputs } from './calc-engine/index'

function App() {
  const [propertyData, setPropertyData] = useState({
    address: '',
    price: 0,
    taxAnnual: 0,
    insAnnual: 0,
    rentMonthly: 0,
    beds: 0,
    baths: 0,
    sqft: 0,
    yearBuilt: 0
  })

  const [assumptions, setAssumptions] = useState(() => ({
    ...getDefaultAssumptions(),
    closingCosts: 0,
    rehabCosts: 0
  }))

  const [results, setResults] = useState(null)
  const [isLoading, setIsLoading] = useState(false)

  // Calculate results whenever inputs change
  useEffect(() => {
    if (propertyData.price > 0 && propertyData.rentMonthly > 0) {
      try {
        const inputs: Inputs = {
          price: propertyData.price,
          dpRate: assumptions.dpRate || 0.20,
          rate: assumptions.rate || 0.065,
          years: assumptions.years || 30,
          taxAnnual: propertyData.taxAnnual,
          insAnnual: propertyData.insAnnual || calculateDefaultInsurance(propertyData.price),
          rentMonthly: propertyData.rentMonthly,
          vacancyRate: assumptions.vacancyRate || 0.05,
          maintenanceRate: assumptions.maintenanceRate || 0.05,
          mgmtRate: assumptions.mgmtRate || 0.08,
          closingCosts: assumptions.closingCosts || calculateDefaultClosingCosts(propertyData.price),
          rehabCosts: assumptions.rehabCosts || 0
        }
        
        const calculatedResults = compute(inputs)
        setResults(calculatedResults)
      } catch (error) {
        console.error('Calculation error:', error)
        setResults(null)
      }
    }
  }, [propertyData, assumptions])

  const handleAnalyze = async (address: string) => {
    setIsLoading(true)
    
    // Simulate API call for now
    setTimeout(() => {
      // Mock data - in real app this would come from API
      setPropertyData({
        address,
        price: 450000,
        taxAnnual: 5400,
        insAnnual: calculateDefaultInsurance(450000),
        rentMonthly: 2800,
        beds: 3,
        baths: 2,
        sqft: 1350,
        yearBuilt: 1995
      })
      setIsLoading(false)
    }, 1500)
  }

  const handlePropertyChange = (field: string, value: number) => {
    setPropertyData(prev => ({
      ...prev,
      [field]: value
    }))
  }

  const handleAssumptionsChange = (field: string, value: number) => {
    setAssumptions(prev => ({
      ...prev,
      [field]: value
    }))
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-sm border-b border-white/20 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg">
                <Calculator className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                  Real Estate Calculator
                </h1>
                <p className="text-sm text-gray-600">
                  Investor-grade analysis in seconds
                </p>
              </div>
            </div>
            
            <div className="hidden md:flex items-center space-x-6">
              <div className="flex items-center space-x-2 text-sm text-gray-600">
                <Home className="w-4 h-4" />
                <span>Property Analysis</span>
              </div>
              <div className="flex items-center space-x-2 text-sm text-gray-600">
                <TrendingUp className="w-4 h-4" />
                <span>Investment Metrics</span>
              </div>
              <div className="flex items-center space-x-2 text-sm text-gray-600">
                <DollarSign className="w-4 h-4" />
                <span>Cash Flow</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Input Form */}
          <div className="lg:col-span-1">
            <div className="space-y-6">
              {/* Property Search */}
              <PropertyForm
                onAnalyze={handleAnalyze}
                isLoading={isLoading}
                propertyData={propertyData}
                onPropertyChange={handlePropertyChange}
              />
              
              {/* Assumptions Panel */}
              <AssumptionsPanel
                assumptions={assumptions}
                onAssumptionsChange={handleAssumptionsChange}
              />
            </div>
          </div>

          {/* Right Column - Results */}
          <div className="lg:col-span-2">
            {results ? (
              <ResultsDashboard 
                results={results} 
                propertyData={propertyData}
                assumptions={assumptions}
              />
            ) : (
              <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-8 border border-white/20">
                <div className="text-center">
                  <div className="w-24 h-24 bg-gradient-to-r from-blue-100 to-purple-100 rounded-full flex items-center justify-center mx-auto mb-6">
                    <Calculator className="w-12 h-12 text-blue-600" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">
                    Ready to Analyze
                  </h3>
                  <p className="text-gray-600 mb-6">
                    Enter a property address to get started with your investment analysis
                  </p>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                    <div className="p-4 bg-blue-50 rounded-lg">
                      <TrendingUp className="w-6 h-6 text-blue-600 mx-auto mb-2" />
                      <div className="font-medium">Cap Rate</div>
                      <div className="text-gray-600">Return on investment</div>
                    </div>
                    <div className="p-4 bg-green-50 rounded-lg">
                      <DollarSign className="w-6 h-6 text-green-600 mx-auto mb-2" />
                      <div className="font-medium">Cash Flow</div>
                      <div className="text-gray-600">Monthly income</div>
                    </div>
                    <div className="p-4 bg-purple-50 rounded-lg">
                      <Home className="w-6 h-6 text-purple-600 mx-auto mb-2" />
                      <div className="font-medium">DSCR</div>
                      <div className="text-gray-600">Debt coverage</div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}

export default App