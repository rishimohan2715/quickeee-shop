import { Heart } from '@phosphor-icons/react'
import { motion } from 'motion/react'
import { discountPercent, formatINR } from '../lib/money'
import { SPRING } from '../lib/motion'
import { tick } from '../lib/sound'
import type { Product } from '../types'
import { toneStyle } from '../lib/tone'
import { MagneticButton } from './craft/MagneticButton'
import { ProductImage } from './ProductImage'

interface Props {
  product: Product
  index: number
  saved: boolean
  onToggleSaved: () => void
  onAdd: () => void
}

export function ProductCard({ product, index, saved, onToggleSaved, onAdd }: Props) {
  const off = discountPercent(product.price, product.mrp)
  return (
    <motion.article
      className="card"
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -40px 0px' }}
      transition={{ ...SPRING, delay: (index % 4) * 0.04 }}
    >
      <div className="card__media" style={toneStyle(product.tone)}>
        <span className="card__serial">{product.serial}</span>
        <button
          type="button"
          className="wish"
          aria-pressed={saved}
          aria-label={saved ? `Remove ${product.name} from saved` : `Save ${product.name}`}
          onClick={() => {
            tick('tap')
            onToggleSaved()
          }}
        >
          <Heart size={19} weight={saved ? 'fill' : 'bold'} aria-hidden="true" />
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
        <MagneticButton block onClick={onAdd}>
          Add to bag
        </MagneticButton>
      </div>
    </motion.article>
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
