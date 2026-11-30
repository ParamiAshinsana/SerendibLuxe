import type { BookingStatus } from '../api/types'

const money = new Intl.NumberFormat('en-LK', {
  maximumFractionDigits: 0,
})

export function formatMoney(amount: number | null | undefined, currency = 'LKR'): string {
  if (amount === null || amount === undefined) {
    return 'On request'
  }
  return `${currency} ${money.format(amount)}`
}

export function formatDate(value: string | null | undefined): string {
  if (!value) {
    return 'Flexible dates'
  }
  return new Date(`${value}T00:00:00`).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

export function formatDateTime(value: string): string {
  return new Date(value).toLocaleString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

export function bookingStatusLabel(status: BookingStatus): string {
  switch (status) {
    case 'PendingPayment':
      return 'Awaiting payment'
    case 'Confirmed':
      return 'Confirmed'
    case 'Cancelled':
      return 'Cancelled'
    case 'Completed':
      return 'Completed'
    default:
      return 'Draft'
  }
}

export function isFallbackPlan(source: string): boolean {
  return source.startsWith('ai-') || source.includes('stub') || source.includes('unavailable')
}

export function daysBetween(start: string, end: string): number {
  const from = new Date(`${start}T00:00:00`)
  const to = new Date(`${end}T00:00:00`)
  const diff = Math.round((to.getTime() - from.getTime()) / 86_400_000) + 1
  return Math.max(diff, 1)
}
