import { Elysia, t } from 'elysia'
import { prisma } from '../services/prisma'
import { getWeekStart, getWeekEnd, getMonthStart, getMonthEnd, getYearStart, getYearEnd } from '../utils/date'
import type { SummaryQuery } from '../types'

export const summaryRoutes = new Elysia({ prefix: '/summaries' })
  .get(
    '/overview',
    async ({ query, user }: any) => {
      const { startDate, endDate, categoryId } = query as SummaryQuery

      // Default to current month if no dates provided
      const start = startDate ? new Date(startDate) : getMonthStart()
      const end = endDate ? new Date(endDate) : getMonthEnd()

      // Build where clause
      const where: any = {
        userId: user.id,
        date: {
          gte: start,
          lte: end
        }
      }

      if (categoryId) {
        where.categoryId = categoryId
      }

      // Get expense and income totals
      const [expenseTotal, incomeTotal, transactionCount] = await Promise.all([
        prisma.expense.aggregate({
          where: { ...where, type: 'EXPENSE' },
          _sum: { amount: true }
        }),
        prisma.expense.aggregate({
          where: { ...where, type: 'INCOME' },
          _sum: { amount: true }
        }),
        prisma.expense.count({ where })
      ])

      const totalExpenses = expenseTotal._sum.amount?.toNumber() || 0
      const totalIncome = incomeTotal._sum.amount?.toNumber() || 0
      const balance = totalIncome - totalExpenses

      return {
        summary: {
          period: {
            startDate: start.toISOString().split('T')[0],
            endDate: end.toISOString().split('T')[0]
          },
          totalExpenses,
          totalIncome,
          balance,
          transactionCount
        }
      }
    },
    {
      query: t.Object({
        startDate: t.Optional(t.String()),
        endDate: t.Optional(t.String()),
        categoryId: t.Optional(t.String())
      }),
      detail: {
        tags: ['Summaries'],
        summary: 'Get financial overview',
        description: 'Get total expenses, income, and balance for a period'
      }
    }
  )
  .get(
    '/by-category',
    async ({ query, user }: any) => {
      const { startDate, endDate, type = 'EXPENSE' } = query as SummaryQuery & { type?: 'EXPENSE' | 'INCOME' }

      // Default to current month if no dates provided
      const start = startDate ? new Date(startDate) : getMonthStart()
      const end = endDate ? new Date(endDate) : getMonthEnd()

      const categoryTotals = await prisma.expense.groupBy({
        by: ['categoryId'],
        where: {
          userId: user.id,
          type,
          date: {
            gte: start,
            lte: end
          }
        },
        _sum: {
          amount: true
        },
        _count: {
          id: true
        }
      })

      // Get category details
      const categoryIds = categoryTotals.map(ct => ct.categoryId)
      const categories = await prisma.category.findMany({
        where: {
          id: { in: categoryIds }
        },
        select: {
          id: true,
          name: true,
          color: true,
          icon: true
        }
      })

      const categoryMap = new Map(categories.map(c => [c.id, c]))

      const categorySummary = categoryTotals.map(ct => ({
        category: categoryMap.get(ct.categoryId),
        totalAmount: ct._sum.amount?.toNumber() || 0,
        transactionCount: ct._count.id
      })).sort((a, b) => b.totalAmount - a.totalAmount)

      return {
        categorySummary,
        period: {
          startDate: start.toISOString().split('T')[0],
          endDate: end.toISOString().split('T')[0]
        }
      }
    },
    {
      query: t.Object({
        startDate: t.Optional(t.String()),
        endDate: t.Optional(t.String()),
        type: t.Optional(t.Union([t.Literal('EXPENSE'), t.Literal('INCOME')]))
      }),
      detail: {
        tags: ['Summaries'],
        summary: 'Get summary by category',
        description: 'Get expense/income breakdown by category'
      }
    }
  )
  .get(
    '/trends',
    async ({ query, user }: any) => {
      const { type: periodType = 'monthly' } = query as { type?: 'weekly' | 'monthly' | 'yearly' }

      let dateFormat: string
      let startDate: Date
      let groupByClause: string

      switch (periodType) {
        case 'weekly':
          startDate = new Date()
          startDate.setDate(startDate.getDate() - 84) // 12 weeks
          dateFormat = 'YYYY-\"W\"WW'
          groupByClause = 'DATE_TRUNC(\'week\', date)'
          break
        case 'yearly':
          startDate = new Date()
          startDate.setFullYear(startDate.getFullYear() - 5) // 5 years
          dateFormat = 'YYYY'
          groupByClause = 'DATE_TRUNC(\'year\', date)'
          break
        case 'monthly':
        default:
          startDate = new Date()
          startDate.setMonth(startDate.getMonth() - 12) // 12 months
          dateFormat = 'YYYY-MM'
          groupByClause = 'DATE_TRUNC(\'month\', date)'
          break
      }

      // Use raw SQL for better date grouping
      const trends = await prisma.$queryRaw`
        SELECT 
          ${groupByClause} as period,
          type,
          SUM(amount) as total_amount,
          COUNT(*) as transaction_count
        FROM expenses 
        WHERE user_id = ${user.id} 
          AND date >= ${startDate}
        GROUP BY ${groupByClause}, type
        ORDER BY period ASC
      ` as Array<{
        period: Date
        type: 'EXPENSE' | 'INCOME'
        total_amount: number
        transaction_count: number
      }>

      // Group by period and separate expenses/income
      const trendMap = new Map()

      trends.forEach(trend => {
        const periodKey = trend.period.toISOString().split('T')[0]
        
        if (!trendMap.has(periodKey)) {
          trendMap.set(periodKey, {
            period: periodKey,
            expenses: 0,
            income: 0,
            expenseCount: 0,
            incomeCount: 0
          })
        }

        const periodData = trendMap.get(periodKey)
        
        if (trend.type === 'EXPENSE') {
          periodData.expenses = Number(trend.total_amount)
          periodData.expenseCount = Number(trend.transaction_count)
        } else {
          periodData.income = Number(trend.total_amount)
          periodData.incomeCount = Number(trend.transaction_count)
        }
      })

      const trendData = Array.from(trendMap.values()).sort((a, b) => 
        new Date(a.period).getTime() - new Date(b.period).getTime()
      )

      return {
        trends: trendData,
        periodType
      }
    },
    {
      query: t.Object({
        type: t.Optional(t.Union([
          t.Literal('weekly'),
          t.Literal('monthly'),
          t.Literal('yearly')
        ]))
      }),
      detail: {
        tags: ['Summaries'],
        summary: 'Get expense trends',
        description: 'Get expense and income trends over time periods'
      }
    }
  )
  .get(
    '/current-period',
    async ({ query, user }: any) => {
      const { type = 'monthly' } = query as { type?: 'weekly' | 'monthly' | 'yearly' }

      let startDate: Date
      let endDate: Date
      let periodName: string

      switch (type) {
        case 'weekly':
          startDate = getWeekStart()
          endDate = getWeekEnd()
          periodName = 'This Week'
          break
        case 'yearly':
          startDate = getYearStart()
          endDate = getYearEnd()
          periodName = 'This Year'
          break
        case 'monthly':
        default:
          startDate = getMonthStart()
          endDate = getMonthEnd()
          periodName = 'This Month'
          break
      }

      // Get current period summary
      const [currentExpenses, currentIncome, previousExpenses, previousIncome] = await Promise.all([
        prisma.expense.aggregate({
          where: {
            userId: user.id,
            type: 'EXPENSE',
            date: { gte: startDate, lte: endDate }
          },
          _sum: { amount: true },
          _count: { id: true }
        }),
        prisma.expense.aggregate({
          where: {
            userId: user.id,
            type: 'INCOME',
            date: { gte: startDate, lte: endDate }
          },
          _sum: { amount: true },
          _count: { id: true }
        }),
        // Previous period for comparison
        prisma.expense.aggregate({
          where: {
            userId: user.id,
            type: 'EXPENSE',
            date: {
              gte: new Date(startDate.getTime() - (endDate.getTime() - startDate.getTime())),
              lt: startDate
            }
          },
          _sum: { amount: true }
        }),
        prisma.expense.aggregate({
          where: {
            userId: user.id,
            type: 'INCOME',
            date: {
              gte: new Date(startDate.getTime() - (endDate.getTime() - startDate.getTime())),
              lt: startDate
            }
          },
          _sum: { amount: true }
        })
      ])

      const currentExpenseTotal = currentExpenses._sum.amount?.toNumber() || 0
      const currentIncomeTotal = currentIncome._sum.amount?.toNumber() || 0
      const previousExpenseTotal = previousExpenses._sum.amount?.toNumber() || 0
      const previousIncomeTotal = previousIncome._sum.amount?.toNumber() || 0

      // Calculate percentage changes
      const expenseChange = previousExpenseTotal > 0 
        ? ((currentExpenseTotal - previousExpenseTotal) / previousExpenseTotal) * 100 
        : 0

      const incomeChange = previousIncomeTotal > 0 
        ? ((currentIncomeTotal - previousIncomeTotal) / previousIncomeTotal) * 100 
        : 0

      return {
        currentPeriod: {
          name: periodName,
          startDate: startDate.toISOString().split('T')[0],
          endDate: endDate.toISOString().split('T')[0],
          expenses: {
            total: currentExpenseTotal,
            count: currentExpenses._count.id,
            changePercent: Math.round(expenseChange * 100) / 100
          },
          income: {
            total: currentIncomeTotal,
            count: currentIncome._count.id,
            changePercent: Math.round(incomeChange * 100) / 100
          },
          balance: currentIncomeTotal - currentExpenseTotal
        }
      }
    },
    {
      query: t.Object({
        type: t.Optional(t.Union([
          t.Literal('weekly'),
          t.Literal('monthly'),
          t.Literal('yearly')
        ]))
      }),
      detail: {
        tags: ['Summaries'],
        summary: 'Get current period summary',
        description: 'Get summary for current week, month, or year with comparison to previous period'
      }
    }
  )