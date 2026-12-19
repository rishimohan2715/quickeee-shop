const dateFmt = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
const longDateFmt = new Intl.DateTimeFormat('en-IN', { weekday: 'short', day: 'numeric', month: 'short' })
const timeFmt = new Intl.DateTimeFormat('en-IN', { hour: 'numeric', minute: '2-digit', hour12: true })

/** "2027-01-31" -> "31 Jan 2027". Parsed as a local date so the day never shifts. */
export function formatIsoDate(iso: string): string {
  return dateFmt.format(new Date(`${iso}T00:00:00`))
}

export function formatDateTime(date: Date): string {
  return `${dateFmt.format(date)}, ${timeFmt.format(date)}`
}

export function formatDeliveryDate(date: Date): string {
  return longDateFmt.format(date)
}

export function addDays(date: Date, days: number): Date {
  const next = new Date(date)
  next.setDate(next.getDate() + days)
  return next
}
