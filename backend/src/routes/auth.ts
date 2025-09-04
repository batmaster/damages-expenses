import { Elysia, t } from 'elysia'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { prisma } from '../services/prisma'
import type { LoginRequest, RegisterRequest } from '../types'

export const authRoutes = new Elysia({ prefix: '/auth' })
  .post(
    '/register',
    async ({ body, set }: any) => {
      const { email, password, name } = body as RegisterRequest

      // Check if user already exists
      const existingUser = await prisma.user.findUnique({
        where: { email }
      })

      if (existingUser) {
        set.status = 400
        return {
          error: 'User Already Exists',
          message: 'A user with this email already exists'
        }
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(password, 12)

      // Create user
      const user = await prisma.user.create({
        data: {
          email,
          password: hashedPassword,
          name
        },
        select: {
          id: true,
          email: true,
          name: true,
          createdAt: true
        }
      })

      // Create default categories
      await prisma.category.createMany({
        data: [
          { name: 'Food & Dining', userId: user.id, isDefault: true, color: '#EF4444', icon: 'restaurant' },
          { name: 'Transportation', userId: user.id, isDefault: true, color: '#3B82F6', icon: 'directions_car' },
          { name: 'Shopping', userId: user.id, isDefault: true, color: '#8B5CF6', icon: 'shopping_bag' },
          { name: 'Entertainment', userId: user.id, isDefault: true, color: '#F59E0B', icon: 'movie' },
          { name: 'Bills & Utilities', userId: user.id, isDefault: true, color: '#10B981', icon: 'receipt' },
          { name: 'Healthcare', userId: user.id, isDefault: true, color: '#EC4899', icon: 'local_hospital' },
          { name: 'Income', userId: user.id, isDefault: true, color: '#059669', icon: 'attach_money' }
        ]
      })

      // Generate JWT token
      const tokenPayload = { id: user.id, email: user.email, name: user.name }
      const token = (jwt.sign as any)(
        tokenPayload,
        process.env.JWT_SECRET as string,
        { expiresIn: (process.env.JWT_EXPIRES_IN || '7d') as string }
      )

      return {
        message: 'User registered successfully',
        user,
        token
      }
    },
    {
      body: t.Object({
        email: t.String({ format: 'email' }),
        password: t.String({ minLength: 6 }),
        name: t.String({ minLength: 1 })
      }),
      detail: {
        tags: ['Authentication'],
        summary: 'Register a new user',
        description: 'Create a new user account with email and password'
      }
    }
  )
  .post(
    '/login',
    async ({ body, set }: any) => {
      const { email, password } = body as LoginRequest

      // Find user
      const user = await prisma.user.findUnique({
        where: { email }
      })

      if (!user) {
        set.status = 401
        return {
          error: 'Invalid Credentials',
          message: 'Invalid email or password'
        }
      }

      // Check password
      const isPasswordValid = await bcrypt.compare(password, user.password)

      if (!isPasswordValid) {
        set.status = 401
        return {
          error: 'Invalid Credentials',
          message: 'Invalid email or password'
        }
      }

      // Generate JWT token
      const tokenPayload = { id: user.id, email: user.email, name: user.name }
      const token = (jwt.sign as any)(
        tokenPayload,
        process.env.JWT_SECRET as string,
        { expiresIn: (process.env.JWT_EXPIRES_IN || '7d') as string }
      )

      return {
        message: 'Login successful',
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          createdAt: user.createdAt
        },
        token
      }
    },
    {
      body: t.Object({
        email: t.String({ format: 'email' }),
        password: t.String({ minLength: 1 })
      }),
      detail: {
        tags: ['Authentication'],
        summary: 'Login user',
        description: 'Authenticate user with email and password'
      }
    }
  )