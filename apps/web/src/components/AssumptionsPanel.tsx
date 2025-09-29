import React from 'react'
import { Settings, Percent, DollarSign, Clock, Users, Wrench, Shield } from 'lucide-react'

interface AssumptionsPanelProps {
  assumptions: {
    dpRate?: number
    rate?: number
    years?: number
    vacancyRate?: number
    maintenanceRate?: number
    mgmtRate?: number
    closingCosts?: number
    rehabCosts?: number
  }
  onAssumptionsChange: (field: string, value: number) => void
}

export function AssumptionsPanel({ assumptions, onAssumptionsChange }: AssumptionsPanelProps) {
  const formatPercentage = (decimal: number) => {
    return (decimal * 100).toFixed(1) + '%'
  }

  const AssumptionField = ({ 
    label, 
    value, 
    field, 
    icon: Icon, 
    isPercentage = false,
    min = 0,
    max = isPercentage ? 1 : undefined,
    step = isPercentage ? 0.001 : 1
  }: {
    label: string
    value: number
    field: string
    icon: React.ComponentType<any>
    isPercentage?: boolean
    min?: number
    max?: number
    step?: number
  }) => (
    <div className="space-y-2">
      <label className="text-sm font-medium text-gray-700 flex items-center gap-2">
        <Icon className="w-4 h-4" />
        {label}
      </label>
      <div className="relative">
        {!isPercentage && (
          <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500 text-sm">
            $
          </span>
        )}
        <input
          type="number"
          value={isPercentage ? ((value || 0) * 100).toFixed(1) : (value || 0)}
          onChange={(e) => {
            const inputValue = parseFloat(e.target.value) || 0
            const actualValue = isPercentage ? inputValue / 100 : inputValue
            onAssumptionsChange(field, actualValue)
          }}
          min={isPercentage ? (min * 100) : min}
          max={isPercentage ? (max ? max * 100 : undefined) : max}
          step={isPercentage ? (step * 100) : step}
          className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white/80 backdrop-blur-sm"
          style={{ paddingLeft: !isPercentage ? '1.5rem' : undefined }}
        />
        {isPercentage && (
          <span className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 text-sm">
            %
          </span>
        )}
      </div>
    </div>
  )

  return (
    <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-white/20 shadow-lg">
      <div className="mb-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-2 flex items-center gap-2">
          <Settings className="w-5 h-5" />
          Loan & Investment Assumptions
        </h2>
        <p className="text-sm text-gray-600">Adjust these values to match your scenario</p>
      </div>

      <div className="space-y-4">
        {/* Loan Terms */}
        <div className="bg-blue-50 rounded-lg p-4">
          <h3 className="text-sm font-semibold text-blue-900 mb-3">Financing</h3>
          <div className="space-y-4">
            <AssumptionField
              label="Down Payment"
              value={assumptions.dpRate || 0.20}
              field="dpRate"
              icon={DollarSign}
              isPercentage={true}
            />

            <AssumptionField
              label="Interest Rate"
              value={assumptions.rate || 0.065}
              field="rate"
              icon={Percent}
              isPercentage={true}
            />

            <AssumptionField
              label="Loan Term"
              value={assumptions.years || 30}
              field="years"
              icon={Clock}
            />
          </div>
        </div>

        {/* Operating Expenses */}
        <div className="bg-green-50 rounded-lg p-4">
          <h3 className="text-sm font-semibold text-green-900 mb-3">Operating Expenses</h3>
          <div className="space-y-4">
            <AssumptionField
              label="Vacancy Rate"
              value={assumptions.vacancyRate || 0.05}
              field="vacancyRate"
              icon={Shield}
              isPercentage={true}
            />

            <AssumptionField
              label="Maintenance Rate"
              value={assumptions.maintenanceRate || 0.05}
              field="maintenanceRate"
              icon={Wrench}
              isPercentage={true}
            />

            <AssumptionField
              label="Management Fee"
              value={assumptions.mgmtRate || 0.08}
              field="mgmtRate"
              icon={Users}
              isPercentage={true}
            />
          </div>
        </div>

        {/* Upfront Costs */}
        <div className="bg-purple-50 rounded-lg p-4">
          <h3 className="text-sm font-semibold text-purple-900 mb-3">Upfront Costs</h3>
          <div className="space-y-4">
            <AssumptionField
              label="Closing Costs"
              value={assumptions.closingCosts || 0}
              field="closingCosts"
              icon={DollarSign}
            />

            <AssumptionField
              label="Rehab Costs"
              value={assumptions.rehabCosts || 0}
              field="rehabCosts"
              icon={Wrench}
            />
          </div>
        </div>
      </div>

      {/* Quick Summary */}
      <div className="mt-6 bg-gray-50 rounded-lg p-4">
        <h3 className="text-sm font-semibold text-gray-900 mb-3">Summary</h3>
        <div className="grid grid-cols-2 gap-4 text-xs">
          <div>
            <div className="font-medium text-gray-700">Down Payment</div>
            <div className="text-gray-600">{formatPercentage(assumptions.dpRate || 0.20)}</div>
          </div>
          <div>
            <div className="font-medium text-gray-700">Interest Rate</div>
            <div className="text-gray-600">{formatPercentage(assumptions.rate || 0.065)}</div>
          </div>
          <div>
            <div className="font-medium text-gray-700">Total Expense Rate</div>
            <div className="text-gray-600">
              {formatPercentage((assumptions.vacancyRate || 0.05) + (assumptions.maintenanceRate || 0.05) + (assumptions.mgmtRate || 0.08))}
            </div>
          </div>
          <div>
            <div className="font-medium text-gray-700">Loan Term</div>
            <div className="text-gray-600">{assumptions.years || 30} years</div>
          </div>
        </div>
      </div>
    </div>
  )
}