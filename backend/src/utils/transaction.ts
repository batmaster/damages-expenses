import crypto from 'crypto'
import type { ParsedTransaction } from '../types'

export function generateChecksum(transaction: {
  amount: number
  description: string
  date: string
  userId: string
}): string {
  const data = `${transaction.amount}|${transaction.description.trim().toLowerCase()}|${transaction.date}|${transaction.userId}`
  return crypto.createHash('md5').update(data).digest('hex')
}

export function normalizeDescription(description: string): string {
  return description
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .replace(/[^\w\s-]/g, '')
}

export function parseCurrencyAmount(amount: string | number): number {
  if (typeof amount === 'number') return amount
  
  // Remove currency symbols and spaces
  const cleaned = amount.replace(/[$£€¥₹,\s]/g, '')
  const parsed = parseFloat(cleaned)
  
  if (isNaN(parsed)) {
    throw new Error(`Invalid amount format: ${amount}`)
  }
  
  return parsed
}

export function validateDate(dateString: string): Date {
  const date = new Date(dateString)
  
  if (isNaN(date.getTime())) {
    throw new Error(`Invalid date format: ${dateString}`)
  }
  
  return date
}

export function detectDuplicateTransactions(
  newTransactions: ParsedTransaction[],
  existingChecksums: string[]
): { unique: ParsedTransaction[]; duplicates: ParsedTransaction[] } {
  const unique: ParsedTransaction[] = []
  const duplicates: ParsedTransaction[] = []
  const seenChecksums = new Set(existingChecksums)
  
  newTransactions.forEach(transaction => {
    const checksum = generateChecksum({
      amount: transaction.amount,
      description: transaction.description,
      date: transaction.date,
      userId: '' // This will be set by the caller
    })
    
    if (seenChecksums.has(checksum)) {
      duplicates.push(transaction)
    } else {
      unique.push(transaction)
      seenChecksums.add(checksum)
    }
  })
  
  return { unique, duplicates }
}