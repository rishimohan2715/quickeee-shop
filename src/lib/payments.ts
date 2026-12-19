export type CardBrand = 'visa' | 'mastercard' | 'rupay' | 'unknown'

export const CARD_BRAND_LABEL: Record<CardBrand, string> = {
  visa: 'Visa',
  mastercard: 'Mastercard',
  rupay: 'RuPay',
  unknown: 'Card',
}

export function digitsOnly(value: string): string {
  return value.replace(/\D/g, '')
}

/** "4111111111111111" -> "4111 1111 1111 1111" (max 16 digits). */
export function formatCardNumber(value: string): string {
  return digitsOnly(value)
    .slice(0, 16)
    .replace(/(.{4})/g, '$1 ')
    .trim()
}

export function detectCardBrand(value: string): CardBrand {
  const d = digitsOnly(value)
  if (d.startsWith('4')) return 'visa'
  const two = Number(d.slice(0, 2))
  const four = Number(d.slice(0, 4))
  if (d.length >= 2 && two >= 51 && two <= 55) return 'mastercard'
  if (d.length >= 4 && four >= 2221 && four <= 2720) return 'mastercard'
  if (/^(60|65|81|82|508)/.test(d)) return 'rupay'
  return 'unknown'
}

export function luhnValid(value: string): boolean {
  const d = digitsOnly(value)
  if (d.length < 12) return false
  let sum = 0
  let double = false
  for (let i = d.length - 1; i >= 0; i--) {
    let n = Number(d[i])
    if (double) {
      n *= 2
      if (n > 9) n -= 9
    }
    sum += n
    double = !double
  }
  return sum % 10 === 0
}

/** "1225" -> "12/25". Keeps the slash out of the way while typing. */
export function formatExpiry(value: string): string {
  const d = digitsOnly(value).slice(0, 4)
  if (d.length <= 2) return d
  return `${d.slice(0, 2)}/${d.slice(2)}`
}

export interface CardInput {
  number: string
  expiry: string
  cvv: string
  name: string
}

export type CardErrors = Partial<Record<keyof CardInput, string>>

export function validateCard(input: CardInput, now: Date = new Date()): CardErrors {
  const errors: CardErrors = {}
  const digits = digitsOnly(input.number)
  if (digits.length === 0) errors.number = 'Enter your card number'
  else if (digits.length !== 16) errors.number = 'Card number should be 16 digits'
  else if (!luhnValid(digits)) errors.number = 'This card number does not look right'

  const match = /^(\d{2})\/(\d{2})$/.exec(input.expiry)
  if (!input.expiry) errors.expiry = 'Enter MM/YY'
  else if (!match) errors.expiry = 'Use the MM/YY format'
  else {
    const month = Number(match[1])
    const year = 2000 + Number(match[2])
    if (month < 1 || month > 12) errors.expiry = 'Month must be 01 to 12'
    else if (new Date(year, month, 1).getTime() <= now.getTime()) errors.expiry = 'This card has expired'
  }

  if (!/^\d{3}$/.test(input.cvv)) errors.cvv = 'CVV is 3 digits'
  if (input.name.trim().length < 2) errors.name = 'Enter the name on the card'
  return errors
}

const UPI_PATTERN = /^[a-zA-Z0-9._-]{2,256}@[a-zA-Z][a-zA-Z0-9]{1,63}$/

export function validateUpiId(value: string): string | null {
  const id = value.trim()
  if (!id) return 'Enter your UPI ID'
  if (!id.includes('@')) return 'A UPI ID looks like name@bank'
  if (!UPI_PATTERN.test(id)) return 'That UPI ID does not look right'
  return null
}

export const UPI_APPS = ['Google Pay', 'PhonePe', 'Paytm'] as const

export const POPULAR_BANKS = ['SBI', 'HDFC Bank', 'ICICI Bank', 'Axis Bank', 'Kotak'] as const

export const ALL_BANKS = [
  'Axis Bank',
  'Bank of Baroda',
  'Canara Bank',
  'Federal Bank',
  'HDFC Bank',
  'ICICI Bank',
  'IDFC First Bank',
  'IndusInd Bank',
  'Kotak',
  'Punjab National Bank',
  'SBI',
  'Union Bank of India',
  'Yes Bank',
] as const

export interface PaymentAttempt {
  method: 'upi' | 'card' | 'netbanking' | 'cod'
  upiId?: string
  cardNumber?: string
}

export class PaymentError extends Error {}

/**
 * Fully mocked gateway. Nothing leaves the browser.
 * Failure paths for testing: UPI ID fail@upi, or card 4000 0000 0000 0002.
 */
export function mockPay(attempt: PaymentAttempt, delayMs = 1800): Promise<void> {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (attempt.method === 'upi' && attempt.upiId?.trim().toLowerCase() === 'fail@upi') {
        reject(new PaymentError('Your bank declined this UPI request. Try another UPI ID or method.'))
        return
      }
      if (attempt.method === 'card' && digitsOnly(attempt.cardNumber ?? '') === '4000000000000002') {
        reject(new PaymentError('This card was declined. Try another card or method.'))
        return
      }
      resolve()
    }, delayMs)
  })
}
