import { useEffect, useRef, useState } from 'react'
import { discountPercent, formatINR } from '../lib/money'
import type { Product } from '../types'
import { toneStyle } from '../lib/tone'
import { ProductImage } from './ProductImage'

interface Props {
  product: Product | null
  onClose: () => void
  onAdd: (product: Product, variant: string) => void
}

/** Bottom sheet on phones, centred dialog on desktop. Native <dialog> gives focus trapping and Escape. */
export function VariantSheet({ product, onClose, onAdd }: Props) {
  const ref = useRef<HTMLDialogElement>(null)
  // Set when the parent closes the dialog, so the resulting `close` event is not mistaken for a
  // shopper dismissing it. Without this a late event could clear a newer selection.
  const closedByParent = useRef(false)
  const [choice, setChoice] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (product && !dialog.open) {
      setChoice(null)
      setError(null)
      dialog.showModal()
    }
    if (!product && dialog.open) {
      closedByParent.current = true
      dialog.close()
    }
  }, [product])

  const submit = () => {
    if (!product) return
    if (!choice) {
      setError(`Pick a ${product.variantLabel.toLowerCase()} to continue`)
      return
    }
    onAdd(product, choice)
  }

  return (
    <dialog
      ref={ref}
      className="sheet"
      aria-labelledby="sheet-title"
      onClose={() => {
        if (closedByParent.current) {
          closedByParent.current = false
          return
        }
        onClose()
      }}
      onClick={(e) => {
        if (e.target === ref.current) ref.current?.close()
      }}
    >
      {product && (
        <form
          method="dialog"
          className="sheet__body"
          onSubmit={(e) => {
            e.preventDefault()
            submit()
          }}
        >
          <div className="sheet__head">
            <div className="sheet__thumb" style={toneStyle(product.tone)}>
              <ProductImage src={product.image} />
            </div>
            <div>
              <p className="brand">{product.brand}</p>
              <h2 id="sheet-title" className="sheet__title">
                {product.name}
              </h2>
              <p className="price">
                <strong>{formatINR(product.price)}</strong>
                <s>{formatINR(product.mrp)}</s>
                <span className="price__off">{discountPercent(product.price, product.mrp)}% off</span>
              </p>
            </div>
            <button type="button" className="icon-btn" aria-label="Close" onClick={() => ref.current?.close()}>
              ✕
            </button>
          </div>

          <fieldset className="chips" aria-describedby={error ? 'variant-error' : undefined}>
            <legend>{product.variantLabel}</legend>
            {product.variants.map((v) => (
              <label key={v} className="chip">
                <input
                  type="radio"
                  name="variant"
                  value={v}
                  checked={choice === v}
                  onChange={() => {
                    setChoice(v)
                    setError(null)
                  }}
                />
                <span>{v}</span>
              </label>
            ))}
          </fieldset>
          {error && (
            <p id="variant-error" className="field-error" role="alert">
              {error}
            </p>
          )}

          <button type="submit" className="btn btn--block btn--lg">
            Add to bag · {formatINR(product.price)}
          </button>
        </form>
      )}
    </dialog>
  )
}
