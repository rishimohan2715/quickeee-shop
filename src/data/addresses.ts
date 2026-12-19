export interface Address {
  id: string
  label: string
  name: string
  phone: string
  line: string
  pincode: string
}

export const SEED_ADDRESSES: Address[] = [
  {
    id: 'home',
    label: 'Home',
    name: 'Rishi Mohan',
    phone: '9876543210',
    line: '42, 4th Cross, Indiranagar, Bengaluru',
    pincode: '560038',
  },
  {
    id: 'work',
    label: 'Work',
    name: 'Rishi Mohan',
    phone: '9876543210',
    line: 'Block C, Outer Ring Road, Marathahalli, Bengaluru',
    pincode: '560037',
  },
]

export function formatAddress(a: Address): string {
  return `${a.name}, ${a.line} ${a.pincode}. Phone ${a.phone}`
}

export type AddressFormErrors = Partial<Record<'name' | 'phone' | 'line' | 'pincode', string>>

export function validateAddress(v: Omit<Address, 'id' | 'label'>): AddressFormErrors {
  const errors: AddressFormErrors = {}
  if (v.name.trim().length < 2) errors.name = 'Enter the recipient name'
  if (!/^[6-9]\d{9}$/.test(v.phone)) errors.phone = 'Enter a 10-digit mobile number'
  if (v.line.trim().length < 8) errors.line = 'Add house number, street and area'
  if (!/^[1-9]\d{5}$/.test(v.pincode)) errors.pincode = 'Pincode is 6 digits'
  return errors
}
