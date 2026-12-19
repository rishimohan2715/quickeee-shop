import { MinusIcon, PlusIcon } from '@radix-ui/react-icons'
import { tick } from '../lib/sound'

interface Props {
  value: number
  onChange: (next: number) => void
  min?: number
  max: number
  label: string
}

export function Stepper({ value, onChange, min = 1, max, label }: Props) {
  const change = (next: number) => {
    tick('tap')
    onChange(next)
  }
  return (
    <div className="stepper" role="group" aria-label={`Quantity for ${label}`}>
      <button
        type="button"
        onClick={() => change(value - 1)}
        disabled={value <= min}
        aria-label={`Decrease quantity of ${label}`}
      >
        <MinusIcon width={15} height={15} />
      </button>
      <output className="num" aria-live="polite">
        {value}
      </output>
      <button
        type="button"
        onClick={() => change(value + 1)}
        disabled={value >= max}
        aria-label={`Increase quantity of ${label}`}
      >
        <PlusIcon width={15} height={15} />
      </button>
    </div>
  )
}
