import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

const UPPER_ALPHANUM = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'

export function generateId(length: number = 16): string {
  const charset = UPPER_ALPHANUM
  const charsetLength = charset.length

  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    const bytes = new Uint8Array(length)
    crypto.getRandomValues(bytes)
    let result = ''
    for (let i = 0; i < length; i++) {
      result += charset[bytes[i] % charsetLength]
    }
    return result
  }

  let result = ''
  for (let i = 0; i < length; i++) {
    const idx = Math.floor(Math.random() * charsetLength)
    result += charset[idx]
  }
  return result
}
