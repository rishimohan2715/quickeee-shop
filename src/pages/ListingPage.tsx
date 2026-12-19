import { Tabs } from '@base-ui/react/tabs'
import { Heart } from '@phosphor-icons/react'
import { motion } from 'motion/react'
import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { MagneticButton } from '../components/craft/MagneticButton'
import { MaskedReveal } from '../components/craft/MaskedReveal'
import { EmptyState } from '../components/EmptyState'
import { CardSkeleton, ProductCard } from '../components/ProductCard'
import { VariantSheet } from '../components/VariantSheet'
import { fetchProducts } from '../data/products'
import { discountPercent, formatINR } from '../lib/money'
import { SPRING } from '../lib/motion'
import { notify } from '../lib/notify'
import { tick } from '../lib/sound'
import { useShop } from '../store/ShopContext'
import type { Category, Product } from '../types'

type Sort = 'featured' | 'price-asc' | 'price-desc' | 'discount-desc'
type PriceBand = 'any' | 'u1000' | '1000-3000' | '3000-6000' | 'o6000'

const CATEGORIES: ('All' | Category)[] = ['All', 'Hull', 'Wearable', 'Desk', 'Tools']

const BANDS: { id: PriceBand; label: string; test: (p: number) => boolean }[] = [
  { id: 'any', label: 'Any price', test: () => true },
  { id: 'u1000', label: `Under ${formatINR(1000)}`, test: (p) => p < 1000 },
  { id: '1000-3000', label: `${formatINR(1000)} to ${formatINR(3000)}`, test: (p) => p >= 1000 && p <= 3000 },
  { id: '3000-6000', label: `${formatINR(3000)} to ${formatINR(6000)}`, test: (p) => p > 3000 && p <= 6000 },
  { id: 'o6000', label: `Above ${formatINR(6000)}`, test: (p) => p > 6000 },
]

function sortProducts(list: Product[], sort: Sort): Product[] {
  const copy = [...list]
  switch (sort) {
    case 'price-asc':
      return copy.sort((a, b) => a.price - b.price)
    case 'price-desc':
      return copy.sort((a, b) => b.price - a.price)
    case 'discount-desc':
      return copy.sort((a, b) => discountPercent(b.price, b.mrp) - discountPercent(a.price, a.mrp))
    default:
      return copy
  }
}

export function ListingPage() {
  const { state, dispatch } = useShop()
  const navigate = useNavigate()

  const [products, setProducts] = useState<Product[] | null>(null)
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<'All' | Category>('All')
  const [band, setBand] = useState<PriceBand>('any')
  const [sort, setSort] = useState<Sort>('featured')
  const [savedOnly, setSavedOnly] = useState(false)
  const [picking, setPicking] = useState<Product | null>(null)

  useEffect(() => {
    let live = true
    fetchProducts().then((list) => live && setProducts(list))
    return () => {
      live = false
    }
  }, [])

  const visible = useMemo(() => {
    if (!products) return []
    const bandTest = BANDS.find((b) => b.id === band)?.test ?? (() => true)
    const q = query.trim().toLowerCase()
    const filtered = products.filter(
      (p) =>
        (category === 'All' || p.category === category) &&
        bandTest(p.price) &&
        (!savedOnly || state.wishlist.includes(p.id)) &&
        (!q || `${p.name} ${p.brand} ${p.category}`.toLowerCase().includes(q)),
    )
    return sortProducts(filtered, sort)
  }, [products, query, category, band, sort, savedOnly, state.wishlist])

  const filtersActive = query !== '' || category !== 'All' || band !== 'any' || savedOnly
  const clearFilters = () => {
    setQuery('')
    setCategory('All')
    setBand('any')
    setSavedOnly(false)
  }

  const addToBag = (product: Product, variant: string) => {
    tick('add')
    dispatch({ type: 'add', productId: product.id, variant })
    setPicking(null)
    notify(`${product.name} (${variant}) is in your bag`, {
      id: 'bag-added',
      action: { label: 'View bag', onClick: () => navigate('/bag') },
    })
  }

  return (
    <div className="wrap page">
      <section className="hero">
        <p className="eyebrow">Reclaimed orbital hardware</p>
        <MaskedReveal
          as="h1"
          className="hero__title"
          label="Own a piece of the wreckage."
          lines={['Own a piece', 'of the', <em key="w">wreckage.</em>]}
        />
        <p className="hero__sub">
          Retired thrusters, scuffed helmets and other things that used to be in space. Every piece
          is tagged, serialised and slightly sorry.
        </p>
      </section>

      <section className="toolbar" aria-label="Find and filter">
        <div className="field toolbar__search">
          <label htmlFor="search">Search</label>
          <input
            id="search"
            type="search"
            placeholder="Thruster, helmet, mug..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <div className="field">
          <label htmlFor="sort">Sort by</label>
          <select id="sort" value={sort} onChange={(e) => setSort(e.target.value as Sort)}>
            <option value="featured">Featured</option>
            <option value="price-asc">Price: low to high</option>
            <option value="price-desc">Price: high to low</option>
            <option value="discount-desc">Biggest discount</option>
          </select>
        </div>
        <div className="field">
          <label htmlFor="band">Price</label>
          <select id="band" value={band} onChange={(e) => setBand(e.target.value as PriceBand)}>
            {BANDS.map((b) => (
              <option key={b.id} value={b.id}>
                {b.label}
              </option>
            ))}
          </select>
        </div>
      </section>

      <div className="chiprow">
        <Tabs.Root
          className="chiprow__tabs"
          value={category}
          onValueChange={(v) => {
            tick('tap')
            setCategory(v as 'All' | Category)
          }}
        >
          <Tabs.List className="chiprow__list" aria-label="Category">
            {CATEGORIES.map((c) => (
              <Tabs.Tab key={c} value={c} className="tag">
                {category === c && <motion.span layoutId="tag-bg" className="tag__bg" transition={SPRING} />}
                <span className="tag__label">{c}</span>
              </Tabs.Tab>
            ))}
          </Tabs.List>
        </Tabs.Root>
        <button
          type="button"
          className="tag tag--saved"
          aria-pressed={savedOnly}
          onClick={() => {
            tick('tap')
            setSavedOnly((v) => !v)
          }}
        >
          <Heart size={15} weight={savedOnly ? 'fill' : 'light'} aria-hidden="true" />
          <span className="tag__label">Saved ({state.wishlist.length})</span>
        </button>
      </div>

      <p className="count" aria-live="polite">
        {products ? `${visible.length} ${visible.length === 1 ? 'piece' : 'pieces'}` : 'Loading the cargo bay...'}
      </p>

      {!products ? (
        <div className="grid" aria-busy="true" aria-label="Loading products">
          {Array.from({ length: 8 }, (_, i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
      ) : visible.length === 0 ? (
        <EmptyState
          title="Nothing matches that"
          action={
            filtersActive ? (
              <MagneticButton onClick={clearFilters}>Clear filters</MagneticButton>
            ) : undefined
          }
        >
          {savedOnly && state.wishlist.length === 0
            ? 'You have not saved anything yet. Tap the heart on a piece you like.'
            : 'Try a different search or loosen the filters.'}
        </EmptyState>
      ) : (
        <div className="grid">
          {visible.map((p, i) => (
            <ProductCard
              key={p.id}
              index={i}
              product={p}
              saved={state.wishlist.includes(p.id)}
              onToggleSaved={() => dispatch({ type: 'toggle-wish', id: p.id })}
              onAdd={() => setPicking(p)}
            />
          ))}
        </div>
      )}

      <VariantSheet product={picking} onClose={() => setPicking(null)} onAdd={addToBag} />
    </div>
  )
}
