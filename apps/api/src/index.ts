import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import { propertyRoutes } from './routes/property.js'
import { healthRoutes } from './routes/health.js'

dotenv.config()

const app = express()
const PORT = process.env.PORT || 8787

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true
}))
app.use(express.json())

// Request logging
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`)
  next()
})

// Routes
app.use('/api/property', propertyRoutes)
app.use('/api/health', healthRoutes)

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    message: 'Real Estate Calculator API',
    version: '1.0.0',
    endpoints: [
      'GET /api/health',
      'POST /api/property/analyze',
      'GET /api/property/providers/status'
    ]
  })
})

// Error handling middleware
app.use((err: Error, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Error:', err.message)
  res.status(500).json({
    error: 'Internal Server Error',
    message: process.env.NODE_ENV === 'development' ? err.message : 'Something went wrong'
  })
})

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    error: 'Not Found',
    message: `Route ${req.path} not found`
  })
})

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Real Estate Calculator API running on port ${PORT}`)
  console.log(`📊 Health check: http://localhost:${PORT}/api/health`)
  console.log(`🏠 Property analysis: http://localhost:${PORT}/api/property/analyze`)
})