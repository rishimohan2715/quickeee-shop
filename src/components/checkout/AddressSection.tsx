import { useId, useState, type FormEvent } from 'react'
import { validateAddress, type Address, type AddressFormErrors } from '../../data/addresses'

interface Props {
  addresses: Address[]
  selectedId: string
  onSelect: (id: string) => void
  onAdd: (address: Address) => void
}

export function AddressSection({ addresses, selectedId, onSelect, onAdd }: Props) {
  const uid = useId()
  const selected = addresses.find((a) => a.id === selectedId) ?? addresses[0]
  const [mode, setMode] = useState<'view' | 'choose' | 'add'>('view')
  const [form, setForm] = useState({ name: '', phone: '', line: '', pincode: '' })
  const [errors, setErrors] = useState<AddressFormErrors>({})

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const found = validateAddress(form)
    setErrors(found)
    if (Object.keys(found).length > 0) return
    const address: Address = { ...form, id: `a-${Date.now()}`, label: 'New' }
    onAdd(address)
    setForm({ name: '', phone: '', line: '', pincode: '' })
    setMode('view')
  }

  const field = (key: keyof typeof form, label: string, props: Record<string, string | number> = {}) => (
    <div className={`field${key === 'line' ? ' field--wide' : ''}`}>
      <label htmlFor={`${uid}-${key}`}>{label}</label>
      <input
        id={`${uid}-${key}`}
        type="text"
        autoComplete="off"
        value={form[key]}
        aria-invalid={errors[key] ? true : undefined}
        aria-describedby={errors[key] ? `${uid}-${key}-err` : undefined}
        onChange={(e) => {
          setForm({ ...form, [key]: e.target.value })
          setErrors({ ...errors, [key]: undefined })
        }}
        {...props}
      />
      {errors[key] && (
        <p id={`${uid}-${key}-err`} className="field-error" role="alert">
          {errors[key]}
        </p>
      )}
    </div>
  )

  return (
    <section className="block" aria-labelledby={`${uid}-h`}>
      <div className="block__head">
        <h2 id={`${uid}-h`} className="section-title">
          Deliver to
        </h2>
        {mode === 'view' && (
          <button type="button" className="link" onClick={() => setMode('choose')}>
            Change
          </button>
        )}
      </div>

      {mode === 'view' && (
        <div className="address">
          <p className="address__label">{selected.label}</p>
          <p>{selected.name}</p>
          <p>{selected.line}</p>
          <p>
            {selected.pincode} · {selected.phone}
          </p>
        </div>
      )}

      {mode === 'choose' && (
        <div className="address-list">
          <fieldset className="chips chips--stack">
            <legend>Saved addresses</legend>
            {addresses.map((a) => (
              <label className="chip chip--wide" key={a.id}>
                <input
                  type="radio"
                  name={`${uid}-address`}
                  checked={selectedId === a.id}
                  onChange={() => onSelect(a.id)}
                />
                <span>
                  <strong>{a.label}</strong> · {a.line}, {a.pincode}
                </span>
              </label>
            ))}
          </fieldset>
          <div className="address-list__btns">
            <button type="button" className="btn" onClick={() => setMode('view')}>
              Deliver here
            </button>
            <button type="button" className="btn btn--ghost" onClick={() => setMode('add')}>
              Add a new address
            </button>
          </div>
        </div>
      )}

      {mode === 'add' && (
        <form className="address-form" onSubmit={submit} noValidate>
          {field('name', 'Full name', { autoComplete: 'name' })}
          {field('phone', 'Mobile number', { inputMode: 'numeric', maxLength: 10, autoComplete: 'tel-national' })}
          {field('pincode', 'Pincode', { inputMode: 'numeric', maxLength: 6, autoComplete: 'postal-code' })}
          {field('line', 'Address', { autoComplete: 'street-address' })}
          <div className="address-list__btns field--wide">
            <button type="submit" className="btn">
              Save and deliver here
            </button>
            <button type="button" className="btn btn--ghost" onClick={() => setMode('choose')}>
              Cancel
            </button>
          </div>
        </form>
      )}
    </section>
  )
}
