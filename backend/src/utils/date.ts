export function getWeekStart(date: Date = new Date()): Date {
  const startOfWeek = new Date(date)
  const day = startOfWeek.getDay()
  const diff = startOfWeek.getDate() - day
  startOfWeek.setDate(diff)
  startOfWeek.setHours(0, 0, 0, 0)
  return startOfWeek
}

export function getWeekEnd(date: Date = new Date()): Date {
  const endOfWeek = new Date(getWeekStart(date))
  endOfWeek.setDate(endOfWeek.getDate() + 6)
  endOfWeek.setHours(23, 59, 59, 999)
  return endOfWeek
}

export function getMonthStart(date: Date = new Date()): Date {
  const startOfMonth = new Date(date.getFullYear(), date.getMonth(), 1)
  startOfMonth.setHours(0, 0, 0, 0)
  return startOfMonth
}

export function getMonthEnd(date: Date = new Date()): Date {
  const endOfMonth = new Date(date.getFullYear(), date.getMonth() + 1, 0)
  endOfMonth.setHours(23, 59, 59, 999)
  return endOfMonth
}

export function getYearStart(date: Date = new Date()): Date {
  const startOfYear = new Date(date.getFullYear(), 0, 1)
  startOfYear.setHours(0, 0, 0, 0)
  return startOfYear
}

export function getYearEnd(date: Date = new Date()): Date {
  const endOfYear = new Date(date.getFullYear(), 11, 31)
  endOfYear.setHours(23, 59, 59, 999)
  return endOfYear
}

export function formatDateRange(startDate: Date, endDate: Date): string {
  const start = startDate.toISOString().split('T')[0]
  const end = endDate.toISOString().split('T')[0]
  return `${start} to ${end}`
}