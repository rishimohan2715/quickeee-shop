const inr = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 })

/** Indian grouping with the rupee sign: 1299 -> ₹1,299, 1250000 -> ₹12,50,000. */
export function formatINR(amount: number): string {
  const rounded = Math.round(amount)
  const sign = rounded < 0 ? '-' : ''
  return `${sign}₹${inr.format(Math.abs(rounded))}`
}

export function discountPercent(price: number, mrp: number): number {
  if (mrp <= 0 || price >= mrp) return 0
  return Math.round(((mrp - price) / mrp) * 100)
}
