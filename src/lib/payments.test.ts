import { describe, expect, it } from 'vitest'
import {
  detectCardBrand,
  formatCardNumber,
  formatExpiry,
  luhnValid,
  mockPay,
  validateCard,
  validateUpiId,
} from './payments'

const NOW = new Date('2026-12-19T12:00:00')

describe('card helpers', () => {
  it('groups the number in fours', () => {
    expect(formatCardNumber('4111111111111111')).toBe('4111 1111 1111 1111')
    expect(formatCardNumber('4111 11a')).toBe('4111 11')
    expect(formatCardNumber('41111111111111119999')).toBe('4111 1111 1111 1111')
  })

  it('detects Visa, Mastercard and RuPay', () => {
    expect(detectCardBrand('4111 1111')).toBe('visa')
    expect(detectCardBrand('5555 5555')).toBe('mastercard')
    expect(detectCardBrand('2221 0000')).toBe('mastercard')
    expect(detectCardBrand('6521 0000')).toBe('rupay')
    expect(detectCardBrand('8100 0000')).toBe('rupay')
    expect(detectCardBrand('9999')).toBe('unknown')
    expect(detectCardBrand('')).toBe('unknown')
  })

  it('checks the Luhn digit', () => {
    expect(luhnValid('4111111111111111')).toBe(true)
    expect(luhnValid('4111111111111112')).toBe(false)
  })

  it('formats expiry as MM/YY', () => {
    expect(formatExpiry('1')).toBe('1')
    expect(formatExpiry('122')).toBe('12/2')
    expect(formatExpiry('1227')).toBe('12/27')
  })

  it('validates a complete card', () => {
    const good = { number: '4111 1111 1111 1111', expiry: '12/30', cvv: '123', name: 'Rishi Mohan' }
    expect(validateCard(good, NOW)).toEqual({})
    expect(validateCard({ ...good, expiry: '11/26' }, NOW).expiry).toBe('This card has expired')
    expect(validateCard({ ...good, expiry: '13/30' }, NOW).expiry).toBe('Month must be 01 to 12')
    expect(validateCard({ ...good, cvv: '12' }, NOW).cvv).toBeDefined()
    expect(validateCard({ ...good, number: '4111 1111' }, NOW).number).toBeDefined()
    expect(validateCard({ ...good, name: ' ' }, NOW).name).toBeDefined()
  })

  it('accepts the current month as not yet expired', () => {
    const card = { number: '4111 1111 1111 1111', expiry: '12/26', cvv: '123', name: 'R M' }
    expect(validateCard(card, NOW).expiry).toBeUndefined()
  })
})

describe('validateUpiId', () => {
  it('accepts well-formed IDs', () => {
    expect(validateUpiId('rishi@okhdfcbank')).toBeNull()
    expect(validateUpiId('rishi.mohan-1@paytm')).toBeNull()
    expect(validateUpiId('fail@upi')).toBeNull()
  })

  it('explains what is wrong', () => {
    expect(validateUpiId('')).toBe('Enter your UPI ID')
    expect(validateUpiId('rishi')).toBe('A UPI ID looks like name@bank')
    expect(validateUpiId('r@bank')).toBe('That UPI ID does not look right')
    expect(validateUpiId('rishi@')).toBe('That UPI ID does not look right')
  })
})

describe('mockPay', () => {
  it('fails for fail@upi and the decline test card', async () => {
    await expect(mockPay({ method: 'upi', upiId: 'FAIL@upi' }, 0)).rejects.toThrow(/declined/)
    await expect(mockPay({ method: 'card', cardNumber: '4000 0000 0000 0002' }, 0)).rejects.toThrow(
      /declined/,
    )
  })

  it('succeeds otherwise', async () => {
    await expect(mockPay({ method: 'upi', upiId: 'a@b' }, 0)).resolves.toBeUndefined()
    await expect(mockPay({ method: 'cod' }, 0)).resolves.toBeUndefined()
  })
})
