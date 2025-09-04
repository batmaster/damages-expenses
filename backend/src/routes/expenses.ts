import { Elysia, t } from 'elysia'
import { prisma } from '../services/prisma'
import { generateChecksum, validateDate, parseCurrencyAmount } from '../utils/transaction'
import type { CreateExpenseRequest, UpdateExpenseRequest } from '../types'

export const expenseRoutes = new Elysia({ prefix: '/expenses' })
  .get(
    '/',
    async ({ query, user }: any) => {
      const {
        page = '1',
        limit = '10',
        startDate,
        endDate,
        categoryId,
        type,
        search
      } = query

      const pageNum = parseInt(page)
      const limitNum = parseInt(limit)
      const offset = (pageNum - 1) * limitNum

      // Build where clause
      const where: any = { userId: user.id }

      if (startDate || endDate) {
        where.date = {}
        if (startDate) where.date.gte = new Date(startDate)
        if (endDate) where.date.lte = new Date(endDate)
      }

      if (categoryId) {
        where.categoryId = categoryId
      }

      if (type) {
        where.type = type
      }

      if (search) {
        where.description = {
          contains: search,
          mode: 'insensitive'
        }
      }

      // Get expenses with pagination
      const [expenses, total] = await Promise.all([
        prisma.expense.findMany({
          where,
          include: {
            category: {
              select: {
                id: true,
                name: true,
                color: true,
                icon: true
              }
            }
          },
          orderBy: { date: 'desc' },
          skip: offset,
          take: limitNum
        }),
        prisma.expense.count({ where })
      ])

      return {
        expenses,
        pagination: {
          page: pageNum,
          limit: limitNum,
          total,
          pages: Math.ceil(total / limitNum)
        }
      }
    },
    {
      query: t.Object({
        page: t.Optional(t.String()),
        limit: t.Optional(t.String()),
        startDate: t.Optional(t.String()),
        endDate: t.Optional(t.String()),
        categoryId: t.Optional(t.String()),
        type: t.Optional(t.Union([t.Literal('EXPENSE'), t.Literal('INCOME')])),
        search: t.Optional(t.String())
      }),
      detail: {
        tags: ['Expenses'],
        summary: 'Get expenses',
        description: 'Retrieve expenses with filtering and pagination'
      }
    }
  )
  .post(
    '/',
    async ({ body, user }: any) => {
      const { amount, description, date, categoryId, type = 'EXPENSE' } = body as CreateExpenseRequest

      // Validate inputs
      const parsedAmount = parseCurrencyAmount(amount)
      const parsedDate = validateDate(date)

      // Verify category belongs to user
      const category = await prisma.category.findFirst({
        where: {
          id: categoryId,
          userId: user.id
        }
      })

      if (!category) {
        throw new Error('Category not found or does not belong to user')
      }

      // Generate checksum for duplicate detection
      const checksum = generateChecksum({
        amount: parsedAmount,
        description,
        date: parsedDate.toISOString(),
        userId: user.id
      })

      // Check for duplicates
      const existingExpense = await prisma.expense.findFirst({
        where: {
          checksum,
          userId: user.id
        }
      })

      if (existingExpense) {
        throw new Error('Duplicate expense detected')
      }

      const expense = await prisma.expense.create({
        data: {
          amount: parsedAmount,
          description,
          date: parsedDate,
          type,
          checksum,
          userId: user.id,
          categoryId
        },
        include: {
          category: {
            select: {
              id: true,
              name: true,
              color: true,
              icon: true
            }
          }
        }
      })

      return {
        message: 'Expense created successfully',
        expense
      }
    },
    {
      body: t.Object({
        amount: t.Number({ minimum: 0 }),
        description: t.String({ minLength: 1, maxLength: 255 }),
        date: t.String(),
        categoryId: t.String(),
        type: t.Optional(t.Union([t.Literal('EXPENSE'), t.Literal('INCOME')]))
      }),
      detail: {
        tags: ['Expenses'],
        summary: 'Create expense',
        description: 'Create a new expense record'
      }
    }
  )
  .get(
    '/:id',
    async ({ params, user }: any) => {
      const expense = await prisma.expense.findFirst({
        where: {
          id: params.id,
          userId: user.id
        },
        include: {
          category: {
            select: {
              id: true,
              name: true,
              color: true,
              icon: true
            }
          },
          bankStatement: {
            select: {
              id: true,
              filename: true
            }
          }
        }
      })

      if (!expense) {
        throw new Error('Expense not found')
      }

      return { expense }
    },
    {
      params: t.Object({
        id: t.String()
      }),
      detail: {
        tags: ['Expenses'],
        summary: 'Get expense by ID',
        description: 'Retrieve a specific expense by its ID'
      }
    }
  )
  .put(
    '/:id',
    async ({ params, body, user }: any) => {
      const { amount, description, date, categoryId, type } = body as UpdateExpenseRequest

      // Check if expense exists and belongs to user
      const existingExpense = await prisma.expense.findFirst({
        where: {
          id: params.id,
          userId: user.id
        }
      })

      if (!existingExpense) {
        throw new Error('Expense not found')
      }

      // Prepare update data
      const updateData: any = {}

      if (amount !== undefined) {
        updateData.amount = parseCurrencyAmount(amount)
      }

      if (description !== undefined) {
        updateData.description = description
      }

      if (date !== undefined) {
        updateData.date = validateDate(date)
      }

      if (type !== undefined) {
        updateData.type = type
      }

      if (categoryId !== undefined) {
        // Verify category belongs to user
        const category = await prisma.category.findFirst({
          where: {
            id: categoryId,
            userId: user.id
          }
        })

        if (!category) {
          throw new Error('Category not found or does not belong to user')
        }

        updateData.categoryId = categoryId
      }

      // Update checksum if relevant fields changed
      if (amount !== undefined || description !== undefined || date !== undefined) {
        updateData.checksum = generateChecksum({
          amount: updateData.amount ?? existingExpense.amount.toNumber(),
          description: updateData.description ?? existingExpense.description,
          date: updateData.date?.toISOString() ?? existingExpense.date.toISOString(),
          userId: user.id
        })
      }

      const expense = await prisma.expense.update({
        where: { id: params.id },
        data: updateData,
        include: {
          category: {
            select: {
              id: true,
              name: true,
              color: true,
              icon: true
            }
          }
        }
      })

      return {
        message: 'Expense updated successfully',
        expense
      }
    },
    {
      params: t.Object({
        id: t.String()
      }),
      body: t.Object({
        amount: t.Optional(t.Number({ minimum: 0 })),
        description: t.Optional(t.String({ minLength: 1, maxLength: 255 })),
        date: t.Optional(t.String()),
        categoryId: t.Optional(t.String()),
        type: t.Optional(t.Union([t.Literal('EXPENSE'), t.Literal('INCOME')]))
      }),
      detail: {
        tags: ['Expenses'],
        summary: 'Update expense',
        description: 'Update an existing expense record'
      }
    }
  )
  .delete(
    '/:id',
    async ({ params, user }: any) => {
      // Check if expense exists and belongs to user
      const expense = await prisma.expense.findFirst({
        where: {
          id: params.id,
          userId: user.id
        }
      })

      if (!expense) {
        throw new Error('Expense not found')
      }

      await prisma.expense.delete({
        where: { id: params.id }
      })

      return {
        message: 'Expense deleted successfully'
      }
    },
    {
      params: t.Object({
        id: t.String()
      }),
      detail: {
        tags: ['Expenses'],
        summary: 'Delete expense',
        description: 'Delete an expense record'
      }
    }
  )