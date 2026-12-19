export type Category = 'Hull' | 'Wearable' | 'Desk' | 'Tools'

export interface Product {
  id: string
  serial: string
  brand: string
  name: string
  category: Category
  /** Selling price in whole rupees. */
  price: number
  /** Printed MRP in whole rupees. */
  mrp: number
  variantLabel: string
  variants: string[]
  /** Public path to the product photo (Unsplash, see README credits). */
  image: string
  /** Tile colour the photo is printed onto. */
  tone: string
  /** Dark-background photos use `screen` so the tile colour shows through; light ones use `multiply`. */
  blend: 'multiply' | 'screen'
  blurb: string
}

export interface BagLine {
  productId: string
  variant: string
  qty: number
}

export type CouponKind = 'flat' | 'percent'

export interface Coupon {
  code: string
  title: string
  description: string
  kind: CouponKind
  /** Rupees for flat coupons, percent for percent coupons. */
  value: number
  /** Maximum discount in rupees (percent coupons only). */
  cap?: number
  minOrder: number
  /** Last valid day, ISO date (YYYY-MM-DD), inclusive. */
  expires: string
  terms: string[]
}

export type PaymentMethod = 'upi' | 'card' | 'netbanking' | 'cod'

export interface OrderItem {
  name: string
  brand: string
  variant: string
  variantLabel: string
  qty: number
  price: number
  productId: string
}

export interface Order {
  id: string
  placedAt: string
  amount: number
  methodLabel: string
  slotLabel: string
  deliveryBy: string
  items: OrderItem[]
  address: string
}
