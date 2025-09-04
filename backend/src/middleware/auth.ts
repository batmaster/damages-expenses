import { Elysia } from 'elysia'
import jwt from 'jsonwebtoken'
import type { UserPayload } from '../types'

export const authMiddleware = new Elysia({ name: 'auth' })
  .derive(async ({ headers }: any) => {
    const authorization = headers.authorization

    if (!authorization || !authorization.startsWith('Bearer ')) {
      throw new Error('Missing or invalid authorization header')
    }

    const token = authorization.split(' ')[1]

    try {
      const payload = jwt.verify(token, process.env.JWT_SECRET as string) as UserPayload
      return { user: payload }
    } catch (error) {
      throw new Error('Invalid or expired token')
    }
  })
  .onError(({ error, set }: any) => {
    if (error.message.includes('authorization') || error.message.includes('token')) {
      set.status = 401
      return {
        error: 'Unauthorized',
        message: error.message,
        timestamp: new Date().toISOString()
      }
    }
  })