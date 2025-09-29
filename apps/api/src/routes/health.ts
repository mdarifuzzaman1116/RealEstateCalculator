import express from 'express'

const router = express.Router()

// Health check endpoint
router.get('/', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    version: '1.0.0',
    environment: process.env.NODE_ENV || 'development'
  })
})

// Provider status check
router.get('/providers', (req, res) => {
  const providers = [
    {
      name: 'Zillow',
      status: process.env.ZILLOW_API_KEY ? 'configured' : 'not configured',
      description: 'Property values and rent estimates'
    },
    {
      name: 'RentCast',
      status: process.env.RENTCAST_API_KEY ? 'configured' : 'not configured',
      description: 'Rental market data'
    },
    {
      name: 'ATTOM',
      status: process.env.ATTOM_API_KEY ? 'configured' : 'not configured',
      description: 'Property details and tax records'
    },
    {
      name: 'Estated',
      status: process.env.ESTATED_API_KEY ? 'configured' : 'not configured',
      description: 'Property tax and ownership data'
    }
  ]

  res.json({
    providers,
    configuredCount: providers.filter(p => p.status === 'configured').length,
    totalCount: providers.length
  })
})

export { router as healthRoutes }