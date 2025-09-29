import React from 'react'
import { TrendingUp, DollarSign, Percent, Shield, Home, Calculator, BarChart3 } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from 'recharts'

interface ResultsDashboardProps {
  results: {
    loanAmount: number
    pmtMonthly: number
    expensesMonthly: {
      tax: number
      insurance: number
      vacancy: number
      maintenance: number
      management: number
      total: number
    }
    cashflowMonthly: number
    cashflowAnnual: number
    noi: number
    capRate: number
    cashOnCash: number
    dscr: number
    initialCash: number
    breakEvenYears: number
    ltv: number
    priceToRentRatio: number
    grm: number
    onePercentRule: boolean
  }
  propertyData: {
    address: string
    price: number
    rentMonthly: number
  }
  assumptions: {
    dpRate?: number
    rate?: number
    years?: number
  }
}

export function ResultsDashboard({ results, propertyData, assumptions }: ResultsDashboardProps) {
  const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount)
  }

  const formatPercentage = (decimal: number): string => {
    return new Intl.NumberFormat('en-US', {
      style: 'percent',
      minimumFractionDigits: 1,
      maximumFractionDigits: 2,
    }).format(decimal)
  }

  // Data for charts
  const cashFlowData = [
    { name: 'Monthly Rent', amount: propertyData.rentMonthly, color: '#10b981' },
    { name: 'Mortgage Payment', amount: -results.pmtMonthly, color: '#ef4444' },
    { name: 'Operating Expenses', amount: -results.expensesMonthly.total, color: '#f59e0b' },
    { name: 'Net Cash Flow', amount: results.cashflowMonthly, color: results.cashflowMonthly >= 0 ? '#10b981' : '#ef4444' }
  ]

  const expenseBreakdown = [
    { name: 'Property Tax', value: results.expensesMonthly.tax, color: '#8b5cf6' },
    { name: 'Insurance', value: results.expensesMonthly.insurance, color: '#06b6d4' },
    { name: 'Vacancy', value: results.expensesMonthly.vacancy, color: '#f59e0b' },
    { name: 'Maintenance', value: results.expensesMonthly.maintenance, color: '#ef4444' },
    { name: 'Management', value: results.expensesMonthly.management, color: '#84cc16' }
  ].filter(item => item.value > 0)

  // Investment metrics cards data
  const metrics = [
    {
      title: 'Cash Flow',
      value: formatCurrency(results.cashflowMonthly),
      subtitle: 'Monthly',
      icon: DollarSign,
      color: results.cashflowMonthly >= 0 ? 'green' : 'red',
      trend: results.cashflowAnnual >= 0 ? 'positive' : 'negative'
    },
    {
      title: 'Cap Rate',
      value: formatPercentage(results.capRate),
      subtitle: 'Annual Return',
      icon: Percent,
      color: results.capRate >= 0.08 ? 'green' : results.capRate >= 0.06 ? 'yellow' : 'red',
      trend: results.capRate >= 0.06 ? 'positive' : 'negative'
    },
    {
      title: 'Cash-on-Cash',
      value: formatPercentage(results.cashOnCash),
      subtitle: 'ROI',
      icon: TrendingUp,
      color: results.cashOnCash >= 0.12 ? 'green' : results.cashOnCash >= 0.08 ? 'yellow' : 'red',
      trend: results.cashOnCash >= 0.08 ? 'positive' : 'negative'
    },
    {
      title: 'DSCR',
      value: results.dscr === Infinity ? '∞' : results.dscr.toFixed(2),
      subtitle: 'Debt Coverage',
      icon: Shield,
      color: results.dscr >= 1.25 ? 'green' : results.dscr >= 1.0 ? 'yellow' : 'red',
      trend: results.dscr >= 1.0 ? 'positive' : 'negative'
    }
  ]

  const MetricCard = ({ metric }: { metric: typeof metrics[0] }) => {
    const colorClasses = {
      green: 'from-green-500 to-green-600 text-white',
      yellow: 'from-yellow-500 to-yellow-600 text-white', 
      red: 'from-red-500 to-red-600 text-white'
    }

    return (
      <div className={`bg-gradient-to-br ${colorClasses[metric.color as keyof typeof colorClasses]} rounded-xl p-6 shadow-lg`}>
        <div className="flex items-center justify-between mb-3">
          <metric.icon className="w-6 h-6" />
          <div className={`px-2 py-1 rounded-full text-xs font-medium ${
            metric.trend === 'positive' 
              ? 'bg-white/20 text-white' 
              : 'bg-white/20 text-white'
          }`}>
            {metric.trend === 'positive' ? '↗' : '↘'}
          </div>
        </div>
        <div className="text-2xl font-bold mb-1">{metric.value}</div>
        <div className="text-sm opacity-90">{metric.subtitle}</div>
        <div className="text-lg font-semibold mt-2">{metric.title}</div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Key Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {metrics.map((metric, index) => (
          <MetricCard key={index} metric={metric} />
        ))}
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Cash Flow Chart */}
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-white/20 shadow-lg">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <BarChart3 className="w-5 h-5" />
            Monthly Cash Flow Breakdown
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={cashFlowData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" angle={-45} textAnchor="end" height={60} />
              <YAxis tickFormatter={(value) => `$${value}`} />
              <Tooltip formatter={(value: number) => [formatCurrency(value), 'Amount']} />
              <Bar dataKey="amount" fill={(entry) => entry.color} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Expense Breakdown Pie Chart */}
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-white/20 shadow-lg">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Calculator className="w-5 h-5" />
            Monthly Expenses Breakdown
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={expenseBreakdown}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {expenseBreakdown.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip formatter={(value: number) => [formatCurrency(value), 'Monthly Cost']} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Detailed Analysis */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Investment Details */}
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-white/20 shadow-lg">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Home className="w-5 h-5" />
            Investment Analysis
          </h3>
          <div className="space-y-4">
            <div className="flex justify-between items-center py-2 border-b border-gray-100">
              <span className="text-gray-600">Initial Investment</span>
              <span className="font-semibold">{formatCurrency(results.initialCash)}</span>
            </div>
            <div className="flex justify-between items-center py-2 border-b border-gray-100">
              <span className="text-gray-600">Loan Amount</span>
              <span className="font-semibold">{formatCurrency(results.loanAmount)}</span>
            </div>
            <div className="flex justify-between items-center py-2 border-b border-gray-100">
              <span className="text-gray-600">Loan-to-Value (LTV)</span>
              <span className="font-semibold">{formatPercentage(results.ltv)}</span>
            </div>
            <div className="flex justify-between items-center py-2 border-b border-gray-100">
              <span className="text-gray-600">Annual NOI</span>
              <span className="font-semibold">{formatCurrency(results.noi)}</span>
            </div>
            <div className="flex justify-between items-center py-2 border-b border-gray-100">
              <span className="text-gray-600">Break-even Period</span>
              <span className="font-semibold">
                {results.breakEvenYears === Infinity ? 'Never' : `${results.breakEvenYears.toFixed(1)} years`}
              </span>
            </div>
            <div className="flex justify-between items-center py-2">
              <span className="text-gray-600">1% Rule</span>
              <span className={`font-semibold px-2 py-1 rounded text-sm ${
                results.onePercentRule 
                  ? 'bg-green-100 text-green-800' 
                  : 'bg-red-100 text-red-800'
              }`}>
                {results.onePercentRule ? 'Passes' : 'Fails'}
              </span>
            </div>
          </div>
        </div>

        {/* Market Analysis */}
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-white/20 shadow-lg">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <TrendingUp className="w-5 h-5" />
            Market Metrics
          </h3>
          <div className="space-y-4">
            <div className="flex justify-between items-center py-2 border-b border-gray-100">
              <span className="text-gray-600">Property Price</span>
              <span className="font-semibold">{formatCurrency(propertyData.price)}</span>
            </div>
            <div className="flex justify-between items-center py-2 border-b border-gray-100">
              <span className="text-gray-600">Monthly Rent</span>
              <span className="font-semibold">{formatCurrency(propertyData.rentMonthly)}</span>
            </div>
            <div className="flex justify-between items-center py-2 border-b border-gray-100">
              <span className="text-gray-600">Price-to-Rent Ratio</span>
              <span className="font-semibold">{results.priceToRentRatio.toFixed(1)}</span>
            </div>
            <div className="flex justify-between items-center py-2 border-b border-gray-100">
              <span className="text-gray-600">Gross Rent Multiplier</span>
              <span className="font-semibold">{results.grm.toFixed(1)}</span>
            </div>
            <div className="flex justify-between items-center py-2 border-b border-gray-100">
              <span className="text-gray-600">Interest Rate</span>
              <span className="font-semibold">{formatPercentage(assumptions.rate || 0.065)}</span>
            </div>
            <div className="flex justify-between items-center py-2">
              <span className="text-gray-600">Loan Term</span>
              <span className="font-semibold">{assumptions.years || 30} years</span>
            </div>
          </div>
        </div>
      </div>

      {/* Summary Alert */}
      <div className={`rounded-xl p-6 ${
        results.cashflowMonthly >= 0 && results.capRate >= 0.06 && results.dscr >= 1.0
          ? 'bg-green-50 border border-green-200'
          : results.cashflowMonthly >= 0 || results.capRate >= 0.04
          ? 'bg-yellow-50 border border-yellow-200'
          : 'bg-red-50 border border-red-200'
      }`}>
        <div className="flex items-center gap-3">
          <div className={`w-3 h-3 rounded-full ${
            results.cashflowMonthly >= 0 && results.capRate >= 0.06 && results.dscr >= 1.0
              ? 'bg-green-500'
              : results.cashflowMonthly >= 0 || results.capRate >= 0.04
              ? 'bg-yellow-500'
              : 'bg-red-500'
          }`} />
          <div>
            <h4 className="font-semibold text-gray-900">Investment Assessment</h4>
            <p className="text-gray-700 mt-1">
              {results.cashflowMonthly >= 0 && results.capRate >= 0.06 && results.dscr >= 1.0
                ? 'This property shows strong investment potential with positive cash flow, good cap rate, and adequate debt coverage.'
                : results.cashflowMonthly >= 0 || results.capRate >= 0.04
                ? 'This property has moderate investment potential. Consider adjusting assumptions or negotiating a better price.'
                : 'This property shows poor investment returns under current assumptions. Consider alternative scenarios or look for other opportunities.'
              }
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}