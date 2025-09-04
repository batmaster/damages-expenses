import { Elysia } from 'elysia'
import { cors } from '@elysiajs/cors'
import { swagger } from '@elysiajs/swagger'
import { authRoutes } from './routes/auth'
import { expenseRoutes } from './routes/expenses'
import { categoryRoutes } from './routes/categories'
import { bankStatementRoutes } from './routes/bank-statements'
import { summaryRoutes } from './routes/summaries'
import { authMiddleware } from './middleware/auth'

const app = new Elysia()
  .use(
    swagger({
      documentation: {
        info: {
          title: 'Expense Tracker API',
          version: '1.0.0',
          description: 'Cross-platform expense tracking application API'
        },
        tags: [
          { name: 'Authentication', description: 'User authentication endpoints' },
          { name: 'Expenses', description: 'Expense management endpoints' },
          { name: 'Categories', description: 'Category management endpoints' },
          { name: 'Bank Statements', description: 'Bank statement upload and processing' },
          { name: 'Summaries', description: 'Financial summary and reporting endpoints' }
        ]
      }
    })
  )
  .use(
    cors({
      origin: true,
      methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization'],
      credentials: true
    })
  )
  .onError(({ error, code }) => {
    console.error(`[${code}] ${error.message}`)
    
    if (code === 'VALIDATION') {
      return {
        error: 'Validation Error',
        message: error.message,
        timestamp: new Date().toISOString()
      }
    }
    
    return {
      error: 'Internal Server Error',
      message: 'Something went wrong',
      timestamp: new Date().toISOString()
    }
  })
  .get('/', () => ({
    message: 'Expense Tracker API',
    version: '1.0.0',
    status: 'healthy',
    timestamp: new Date().toISOString()
  }))
  .get('/health', () => ({
    status: 'healthy',
    timestamp: new Date().toISOString()
  }))
  .use(authRoutes)
  .group('/api', (app) =>
    app
      .use(authMiddleware)
      .use(expenseRoutes)
      .use(categoryRoutes)
      .use(bankStatementRoutes)
      .use(summaryRoutes)
  )

const port = process.env.PORT || 3001

app.listen(port)

console.log(`Server running at http://localhost:${port}`)
console.log(`API Documentation available at http://localhost:${port}/swagger`)

export default app