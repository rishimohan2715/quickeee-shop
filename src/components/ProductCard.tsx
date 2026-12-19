import { discountPercent, formatINR } from '../lib/money'
import type { Product } from '../types'
import { toneStyle } from '../lib/tone'
import { ProductImage } from './ProductImage'

interface Props {
  product: Product
  saved: boolean
  onToggleSaved: () => void
  onAdd: () => void
}

export function ProductCard({ product, saved, onToggleSaved, onAdd }: Props) {
  const off = discountPercent(product.price, product.mrp)
  return (
    <article className="card">
      <div className="card__media" style={toneStyle(product.tone)}>
        <span className="card__serial">{product.serial}</span>
        <button
          type="button"
          className="wish"
          aria-pressed={saved}
          aria-label={saved ? `Remove ${product.name} from saved` : `Save ${product.name}`}
          onClick={onToggleSaved}
        >
          <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false">
            <path
              d="M12 20.5s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.6a4.3 4.3 0 0 1 7.5 2.9c0 5.4-7.5 10-7.5 10z"
              fill={saved ? 'currentColor' : 'none'}
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
          </svg>
        </button>
        <ProductImage src={product.image} />
        {off > 0 && <span className="sticker">{off}% off</span>}
        <p className="card__blurb">{product.blurb}</p>
      </div>
      <div className="card__body">
        <p className="brand">{product.brand}</p>
        <h3 className="card__name">{product.name}</h3>
        <p className="price">
          <strong>{formatINR(product.price)}</strong>
          <s aria-label={`MRP ${formatINR(product.mrp)}`}>{formatINR(product.mrp)}</s>
          <span className="price__off">{off}% off</span>
        </p>
        <button type="button" className="btn btn--block" onClick={onAdd}>
          Add to bag
        </button>
      </div>
    </article>
  )
}

export function CardSkeleton() {
  return (
    <div className="card card--skeleton" aria-hidden="true">
      <div className="card__media skeleton" />
      <div className="card__body">
        <div className="skeleton skeleton--line skeleton--short" />
        <div className="skeleton skeleton--line" />
        <div className="skeleton skeleton--line skeleton--short" />
        <div className="skeleton skeleton--btn" />
      </div>
    </div>
  )
}
