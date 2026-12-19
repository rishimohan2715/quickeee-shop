import { Radio } from '@base-ui/react/radio'
import { RadioGroup } from '@base-ui/react/radio-group'
import { Cross2Icon } from '@radix-ui/react-icons'
import { useState } from 'react'
import { Drawer } from 'vaul'
import { discountPercent, formatINR } from '../lib/money'
import { useMediaQuery } from '../lib/useMediaQuery'
import type { Product } from '../types'
import { MagneticButton } from './craft/MagneticButton'
import { ProductImage } from './ProductImage'

interface Props {
  product: Product | null
  onClose: () => void
  onAdd: (product: Product, variant: string) => void
}

function Picker({ product, onAdd }: { product: Product; onAdd: Props['onAdd'] }) {
  const [choice, setChoice] = useState('')
  const [error, setError] = useState<string | null>(null)
  return (
    <form
      className="drawer__body"
      onSubmit={(e) => {
        e.preventDefault()
        if (!choice) {
          setError(`Pick a ${product.variantLabel.toLowerCase()} first`)
          return
        }
        onAdd(product, choice)
      }}
    >
      <div className="drawer__head">
        <div className="drawer__thumb">
          <ProductImage src={product.image} />
        </div>
        <div>
          <p className="brand">{product.brand}</p>
          <Drawer.Title className="drawer__title">{product.name}</Drawer.Title>
          <Drawer.Description asChild>
            <p className="price">
              <strong className="num">{formatINR(product.price)}</strong>
              <s className="num">{formatINR(product.mrp)}</s>
              <span className="price__off">{discountPercent(product.price, product.mrp)}% off</span>
            </p>
          </Drawer.Description>
        </div>
        <Drawer.Close className="icon-btn" aria-label="Close">
          <Cross2Icon width={15} height={15} />
        </Drawer.Close>
      </div>

      <RadioGroup
        className="options"
        value={choice}
        onValueChange={(v) => {
          setChoice(String(v))
          setError(null)
        }}
        aria-label={product.variantLabel}
        aria-describedby={error ? 'variant-error' : undefined}
      >
        <span className="label">{product.variantLabel}</span>
        <div className="options__row">
          {product.variants.map((v) => (
            <Radio.Root key={v} value={v} className="option">
              {v}
            </Radio.Root>
          ))}
        </div>
      </RadioGroup>
      {error && (
        <p id="variant-error" className="field-error" role="alert">
          {error}
        </p>
      )}

      <MagneticButton type="submit" size="lg" block>
        Add to bag · <span className="num">{formatINR(product.price)}</span>
      </MagneticButton>
    </form>
  )
}

/** Vaul drawer: slides up from the bottom on phones, in from the right on desktop. */
export function VariantSheet({ product, onClose, onAdd }: Props) {
  const wide = useMediaQuery('(min-width: 900px)')
  // Keep the last product mounted while the drawer animates out.
  const [lastProduct, setLastProduct] = useState<Product | null>(product)
  if (product && product !== lastProduct) setLastProduct(product)
  const shown = product ?? lastProduct

  return (
    <Drawer.Root
      open={product !== null}
      onOpenChange={(open) => !open && onClose()}
      direction={wide ? 'right' : 'bottom'}
    >
      <Drawer.Portal>
        <Drawer.Overlay className="drawer__overlay" />
        <Drawer.Content className="drawer" data-lenis-prevent aria-describedby={undefined}>
          {shown && <Picker key={shown.id} product={shown} onAdd={onAdd} />}
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  )
}
