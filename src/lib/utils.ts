import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs))

/** The preview's demo clock starts at Monday 16 Nov 2026, 10:00 IST; in API mode it is the real time. */
export const REFERENCE_NOW = new Date('2026-11-16T10:00:00+05:30')
const pageLoadedAt = Date.now()
const REAL_TIME = import.meta.env.VITE_DATA_MODE === 'api'
export function now() {
  return REAL_TIME ? new Date() : new Date(REFERENCE_NOW.getTime() + (Date.now() - pageLoadedAt))
}

export function formatDate(value?: string | null, includeTime = false) {
  if (!value) return '—'
  const date = new Date(value.length === 10 ? `${value}T12:00:00+05:30` : value)
  if (Number.isNaN(date.getTime())) return value
  return new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Kolkata', ...(includeTime ? { hour: 'numeric', minute: '2-digit' } : {}) }).format(date)
}

export function monthYear(value?: string | null) {
  if (!value) return ''
  const date = new Date(value.length === 10 ? `${value}T12:00:00+05:30` : value)
  return Number.isNaN(date.getTime()) ? value : new Intl.DateTimeFormat('en-IN', { month: 'long', year: 'numeric' }).format(date)
}

/** ₹60,00,000: the full Indian figure, as the customer document shows amounts. */
export const rupees = (amount: number) => `₹${Math.round(amount).toLocaleString('en-IN')}`

/** ₹1.85 Cr, ₹25.8 L or ₹4,500, as the backend writes amounts in notices. */
export function shortRupees(amount: number) {
  const trim = (value: number) => String(Number(value.toFixed(2)))
  if (amount >= 1_00_00_000) return `₹${trim(amount / 1_00_00_000)} Cr`
  if (amount >= 1_00_000) return `₹${trim(amount / 1_00_000)} L`
  return rupees(amount)
}

/** "5 Nov 2026", as the backend writes dates in notices. */
export function shortDate(value: string) {
  if (!value) return ''
  const [year, month, day] = value.slice(0, 10).split('-').map(Number)
  return `${day} ${['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][month - 1]} ${year}`
}
