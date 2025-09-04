export interface UserPayload {
  id: string
  email: string
  name: string
}

export interface LoginRequest {
  email: string
  password: string
}

export interface RegisterRequest {
  email: string
  password: string
  name: string
}

export interface CreateExpenseRequest {
  amount: number
  description: string
  date: string
  categoryId: string
  type?: 'EXPENSE' | 'INCOME'
}

export interface UpdateExpenseRequest {
  amount?: number
  description?: string
  date?: string
  categoryId?: string
  type?: 'EXPENSE' | 'INCOME'
}

export interface CreateCategoryRequest {
  name: string
  description?: string
  color?: string
  icon?: string
}

export interface UpdateCategoryRequest {
  name?: string
  description?: string
  color?: string
  icon?: string
}

export interface SummaryQuery {
  startDate?: string
  endDate?: string
  categoryId?: string
  type?: 'weekly' | 'monthly' | 'yearly'
}

export interface BankStatementUpload {
  file: File
}

export interface ParsedTransaction {
  date: string
  amount: number
  description: string
  transactionId?: string
  category?: string
}