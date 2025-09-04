import { Elysia, t } from 'elysia'
import { prisma } from '../services/prisma'
import type { CreateCategoryRequest, UpdateCategoryRequest } from '../types'

export const categoryRoutes = new Elysia({ prefix: '/categories' })
  .get(
    '/',
    async ({ user }: any) => {
      const categories = await prisma.category.findMany({
        where: { userId: user.id },
        include: {
          _count: {
            select: { expenses: true }
          }
        },
        orderBy: [
          { isDefault: 'desc' },
          { name: 'asc' }
        ]
      })

      return {
        categories: categories.map(category => ({
          ...category,
          expenseCount: category._count.expenses
        }))
      }
    },
    {
      detail: {
        tags: ['Categories'],
        summary: 'Get user categories',
        description: 'Retrieve all categories for the authenticated user'
      }
    }
  )
  .post(
    '/',
    async ({ body, user }: any) => {
      const { name, description, color, icon } = body as CreateCategoryRequest

      // Check if category name already exists for user
      const existingCategory = await prisma.category.findUnique({
        where: {
          name_userId: {
            name,
            userId: user.id
          }
        }
      })

      if (existingCategory) {
        throw new Error(`Category with name "${name}" already exists`)
      }

      const category = await prisma.category.create({
        data: {
          name,
          description,
          color: color || '#3B82F6',
          icon: icon || 'category',
          userId: user.id
        }
      })

      return {
        message: 'Category created successfully',
        category
      }
    },
    {
      body: t.Object({
        name: t.String({ minLength: 1, maxLength: 50 }),
        description: t.Optional(t.String({ maxLength: 200 })),
        color: t.Optional(t.String({ pattern: '^#[0-9A-Fa-f]{6}$' })),
        icon: t.Optional(t.String({ maxLength: 30 }))
      }),
      detail: {
        tags: ['Categories'],
        summary: 'Create category',
        description: 'Create a new expense category'
      }
    }
  )
  .get(
    '/:id',
    async ({ params, user }: any) => {
      const category = await prisma.category.findFirst({
        where: {
          id: params.id,
          userId: user.id
        },
        include: {
          _count: {
            select: { expenses: true }
          }
        }
      })

      if (!category) {
        throw new Error('Category not found')
      }

      return {
        category: {
          ...category,
          expenseCount: category._count.expenses
        }
      }
    },
    {
      params: t.Object({
        id: t.String()
      }),
      detail: {
        tags: ['Categories'],
        summary: 'Get category by ID',
        description: 'Retrieve a specific category by its ID'
      }
    }
  )
  .put(
    '/:id',
    async ({ params, body, user }: any) => {
      const { name, description, color, icon } = body as UpdateCategoryRequest

      // Check if category exists and belongs to user
      const existingCategory = await prisma.category.findFirst({
        where: {
          id: params.id,
          userId: user.id
        }
      })

      if (!existingCategory) {
        throw new Error('Category not found')
      }

      // Check if new name conflicts with existing category
      if (name && name !== existingCategory.name) {
        const nameConflict = await prisma.category.findUnique({
          where: {
            name_userId: {
              name,
              userId: user.id
            }
          }
        })

        if (nameConflict) {
          throw new Error(`Category with name "${name}" already exists`)
        }
      }

      const category = await prisma.category.update({
        where: { id: params.id },
        data: {
          ...(name && { name }),
          ...(description !== undefined && { description }),
          ...(color && { color }),
          ...(icon && { icon })
        }
      })

      return {
        message: 'Category updated successfully',
        category
      }
    },
    {
      params: t.Object({
        id: t.String()
      }),
      body: t.Object({
        name: t.Optional(t.String({ minLength: 1, maxLength: 50 })),
        description: t.Optional(t.String({ maxLength: 200 })),
        color: t.Optional(t.String({ pattern: '^#[0-9A-Fa-f]{6}$' })),
        icon: t.Optional(t.String({ maxLength: 30 }))
      }),
      detail: {
        tags: ['Categories'],
        summary: 'Update category',
        description: 'Update an existing category'
      }
    }
  )
  .delete(
    '/:id',
    async ({ params, user }: any) => {
      // Check if category exists and belongs to user
      const category = await prisma.category.findFirst({
        where: {
          id: params.id,
          userId: user.id
        },
        include: {
          _count: {
            select: { expenses: true }
          }
        }
      })

      if (!category) {
        throw new Error('Category not found')
      }

      // Prevent deletion of default categories with expenses
      if (category.isDefault && category._count.expenses > 0) {
        throw new Error('Cannot delete default category with existing expenses')
      }

      // Delete category (expenses will be handled by cascading delete or reassignment)
      await prisma.category.delete({
        where: { id: params.id }
      })

      return {
        message: 'Category deleted successfully'
      }
    },
    {
      params: t.Object({
        id: t.String()
      }),
      detail: {
        tags: ['Categories'],
        summary: 'Delete category',
        description: 'Delete a category (cannot delete default categories with expenses)'
      }
    }
  )