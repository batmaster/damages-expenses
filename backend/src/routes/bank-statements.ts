import { Elysia, t } from 'elysia'
import { prisma } from '../services/prisma'
import { detectDuplicateTransactions } from '../utils/transaction'
import type { ParsedTransaction } from '../types'

export const bankStatementRoutes = new Elysia({ prefix: '/bank-statements' })
  .get(
    '/',
    async ({ query, user }: any) => {
      const { page = '1', limit = '10' } = query

      const pageNum = parseInt(page)
      const limitNum = parseInt(limit)
      const offset = (pageNum - 1) * limitNum

      const [statements, total] = await Promise.all([
        prisma.bankStatement.findMany({
          where: { userId: user.id },
          orderBy: { createdAt: 'desc' },
          skip: offset,
          take: limitNum
        }),
        prisma.bankStatement.count({
          where: { userId: user.id }
        })
      ])

      return {
        statements,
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
        limit: t.Optional(t.String())
      }),
      detail: {
        tags: ['Bank Statements'],
        summary: 'Get bank statements',
        description: 'Retrieve uploaded bank statements with pagination'
      }
    }
  )
  .post(
    '/upload',
    async ({ body, user }: any) => {
      // Note: This is a simplified example. In a real implementation,
      // you would handle file upload using multer middleware and
      // implement actual PDF/CSV parsing logic.

      const { file } = body as { file: File }

      if (!file) {
        throw new Error('No file provided')
      }

      // Create bank statement record
      const bankStatement = await prisma.bankStatement.create({
        data: {
          filename: file.name,
          fileSize: file.size,
          mimeType: file.type,
          userId: user.id,
          status: 'PROCESSING'
        }
      })

      // TODO: Implement actual file parsing logic here
      // This is a placeholder for the bank statement processing
      
      try {
        // Mock parsed transactions - replace with actual parsing logic
        const parsedTransactions: ParsedTransaction[] = [
          {
            date: '2024-01-15',
            amount: -45.67,
            description: 'GROCERY STORE PURCHASE',
            transactionId: 'TXN123456'
          },
          {
            date: '2024-01-16',
            amount: -12.50,
            description: 'COFFEE SHOP',
            transactionId: 'TXN123457'
          }
        ]

        // Get existing checksums to check for duplicates
        const existingChecksums = await prisma.expense.findMany({
          where: { userId: user.id },
          select: { checksum: true }
        }).then(expenses => expenses.map(e => e.checksum).filter(Boolean) as string[])

        // Detect duplicates
        const { unique, duplicates } = detectDuplicateTransactions(parsedTransactions, existingChecksums)

        // Import unique transactions
        const importedExpenses = []
        for (const transaction of unique) {
          // Find or create a default category for imported transactions
          let category = await prisma.category.findFirst({
            where: {
              userId: user.id,
              name: 'Imported'
            }
          })

          if (!category) {
            category = await prisma.category.create({
              data: {
                name: 'Imported',
                description: 'Expenses imported from bank statements',
                color: '#6B7280',
                icon: 'upload',
                userId: user.id
              }
            })
          }

          const expense = await prisma.expense.create({
            data: {
              amount: Math.abs(transaction.amount),
              description: transaction.description,
              date: new Date(transaction.date),
              type: transaction.amount < 0 ? 'EXPENSE' : 'INCOME',
              userId: user.id,
              categoryId: category.id,
              bankStatementId: bankStatement.id,
              bankTransactionId: transaction.transactionId
            }
          })

          importedExpenses.push(expense)
        }

        // Update bank statement with processing results
        await prisma.bankStatement.update({
          where: { id: bankStatement.id },
          data: {
            status: 'COMPLETED',
            processedAt: new Date(),
            totalTransactions: parsedTransactions.length,
            importedCount: unique.length,
            duplicateCount: duplicates.length,
            errorCount: 0
          }
        })

        return {
          message: 'Bank statement processed successfully',
          bankStatement: await prisma.bankStatement.findUnique({
            where: { id: bankStatement.id }
          }),
          results: {
            totalTransactions: parsedTransactions.length,
            imported: unique.length,
            duplicates: duplicates.length,
            errors: 0
          }
        }

      } catch (error) {
        // Update bank statement with error status
        await prisma.bankStatement.update({
          where: { id: bankStatement.id },
          data: {
            status: 'FAILED',
            errorMessage: error instanceof Error ? error.message : 'Unknown error'
          }
        })

        throw new Error(`Failed to process bank statement: ${error instanceof Error ? error.message : 'Unknown error'}`)
      }
    },
    {
      body: t.Object({
        file: t.File()
      }),
      detail: {
        tags: ['Bank Statements'],
        summary: 'Upload bank statement',
        description: 'Upload and process a bank statement file (PDF, CSV, etc.)'
      }
    }
  )
  .get(
    '/:id',
    async ({ params, user }: any) => {
      const statement = await prisma.bankStatement.findFirst({
        where: {
          id: params.id,
          userId: user.id
        },
        include: {
          expenses: {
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
            orderBy: { date: 'desc' }
          }
        }
      })

      if (!statement) {
        throw new Error('Bank statement not found')
      }

      return { statement }
    },
    {
      params: t.Object({
        id: t.String()
      }),
      detail: {
        tags: ['Bank Statements'],
        summary: 'Get bank statement by ID',
        description: 'Retrieve a specific bank statement with its imported expenses'
      }
    }
  )
  .delete(
    '/:id',
    async ({ params, user }: any) => {
      const statement = await prisma.bankStatement.findFirst({
        where: {
          id: params.id,
          userId: user.id
        }
      })

      if (!statement) {
        throw new Error('Bank statement not found')
      }

      // Delete associated expenses first (if desired)
      // Or you can keep them and just remove the bankStatementId reference
      await prisma.expense.updateMany({
        where: { bankStatementId: params.id },
        data: { bankStatementId: null }
      })

      // Delete the bank statement
      await prisma.bankStatement.delete({
        where: { id: params.id }
      })

      return {
        message: 'Bank statement deleted successfully'
      }
    },
    {
      params: t.Object({
        id: t.String()
      }),
      detail: {
        tags: ['Bank Statements'],
        summary: 'Delete bank statement',
        description: 'Delete a bank statement (imported expenses will be kept but unlinked)'
      }
    }
  )