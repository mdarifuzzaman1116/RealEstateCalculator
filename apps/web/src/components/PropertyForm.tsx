import React, { useState } from 'react'
import { Search, MapPin, Home, DollarSign, Calendar, Maximize } from 'lucide-react'

interface PropertyFormProps {
  onAnalyze: (address: string) => void
  isLoading: boolean
  propertyData: {
    address: string
    price: number
    taxAnnual: number
    insAnnual: number
    rentMonthly: number
    beds: number
    baths: number
    sqft: number
    yearBuilt: number
  }
  onPropertyChange: (field: string, value: number) => void
}

export function PropertyForm({ onAnalyze, isLoading, propertyData, onPropertyChange }: PropertyFormProps) {
  const [address, setAddress] = useState('')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (address.trim()) {
      onAnalyze(address.trim())
    }
  }

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value)
  }

  const InputField = ({ 
    label, 
    value, 
    field, 
    icon: Icon, 
    prefix, 
    suffix 
  }: {
    label: string
    value: number
    field: string
    icon?: React.ComponentType<any>
    prefix?: string
    suffix?: string
  }) => (
    <div className="space-y-2">
      <label className="text-sm font-medium text-gray-700 flex items-center gap-2">
        {Icon && <Icon className="w-4 h-4" />}
        {label}
      </label>
      <div className="relative">
        {prefix && (
          <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500 text-sm">
            {prefix}
          </span>
        )}
        <input
          type="number"
          value={value || ''}
          onChange={(e) => onPropertyChange(field, parseFloat(e.target.value) || 0)}
          className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white/80 backdrop-blur-sm"
          style={{ paddingLeft: prefix ? '1.5rem' : undefined }}
        />
        {suffix && (
          <span className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 text-sm">
            {suffix}
          </span>
        )}
      </div>
    </div>
  )

  return (
    <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-white/20 shadow-lg">
      <div className="mb-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-2">Property Search</h2>
        <p className="text-sm text-gray-600">Enter an address to fetch property data</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-700 flex items-center gap-2">
            <MapPin className="w-4 h-4" />
            Property Address
          </label>
          <div className="relative">
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="123 Main St, City, State"
              className="w-full px-4 py-3 pr-12 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white/80 backdrop-blur-sm"
              disabled={isLoading}
            />
            <MapPin className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
          </div>
        </div>

        <button
          type="submit"
          disabled={!address.trim() || isLoading}
          className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-3 px-4 rounded-lg font-medium hover:from-blue-700 hover:to-purple-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 flex items-center justify-center gap-2"
        >
          {isLoading ? (
            <>
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
              Analyzing...
            </>
          ) : (
            <>
              <Search className="w-4 h-4" />
              Analyze Property
            </>
          )}
        </button>
      </form>

      {propertyData.address && (
        <div className="mt-6 space-y-4">
          <div className="border-t border-gray-200 pt-4">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Property Details</h3>
            <div className="text-sm text-gray-600 mb-4 flex items-center gap-2">
              <MapPin className="w-4 h-4" />
              {propertyData.address}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4">
            <InputField
              label="Purchase Price"
              value={propertyData.price}
              field="price"
              icon={DollarSign}
              prefix="$"
            />

            <InputField
              label="Annual Property Tax"
              value={propertyData.taxAnnual}
              field="taxAnnual"
              icon={DollarSign}
              prefix="$"
            />

            <InputField
              label="Annual Insurance"
              value={propertyData.insAnnual}
              field="insAnnual"
              icon={DollarSign}
              prefix="$"
            />

            <InputField
              label="Monthly Rent"
              value={propertyData.rentMonthly}
              field="rentMonthly"
              icon={DollarSign}
              prefix="$"
            />

            <div className="grid grid-cols-2 gap-4">
              <InputField
                label="Bedrooms"
                value={propertyData.beds}
                field="beds"
                icon={Home}
              />

              <InputField
                label="Bathrooms"
                value={propertyData.baths}
                field="baths"
                icon={Home}
              />
            </div>

            <InputField
              label="Square Footage"
              value={propertyData.sqft}
              field="sqft"
              icon={Maximize}
              suffix="sq ft"
            />

            <InputField
              label="Year Built"
              value={propertyData.yearBuilt}
              field="yearBuilt"
              icon={Calendar}
            />
          </div>

          <div className="bg-blue-50 rounded-lg p-4 mt-4">
            <h4 className="text-sm font-medium text-blue-900 mb-2">Property Summary</h4>
            <div className="grid grid-cols-2 gap-4 text-xs text-blue-800">
              <div>
                <div className="font-medium">Value</div>
                <div>{formatCurrency(propertyData.price)}</div>
              </div>
              <div>
                <div className="font-medium">Monthly Rent</div>
                <div>{formatCurrency(propertyData.rentMonthly)}</div>
              </div>
              <div>
                <div className="font-medium">Annual Tax</div>
                <div>{formatCurrency(propertyData.taxAnnual)}</div>
              </div>
              <div>
                <div className="font-medium">Size</div>
                <div>{propertyData.beds}bd / {propertyData.baths}ba</div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}