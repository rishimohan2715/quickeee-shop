import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { EmptyState } from '../components/EmptyState'
import { CardSkeleton, ProductCard } from '../components/ProductCard'
import { useToast } from '../components/Toasts'
import { VariantSheet } from '../components/VariantSheet'
import { fetchProducts } from '../data/products'
import { discountPercent, formatINR } from '../lib/money'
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
  const toast = useToast()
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
    dispatch({ type: 'add', productId: product.id, variant })
    setPicking(null)
    toast({
      message: `${product.name} (${variant}) is in your bag`,
      actionLabel: 'View bag',
      onAction: () => navigate('/bag'),
    })
  }

  return (
    <div className="wrap page">
      <section className="hero">
        <p className="eyebrow">Reclaimed orbital hardware</p>
        <h1 className="hero__title">
          Own a piece
          <br />
          of the <em>wreckage.</em>
        </h1>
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

      <div className="chiprow" role="group" aria-label="Category">
        {CATEGORIES.map((c) => (
          <button
            key={c}
            type="button"
            className="tag"
            aria-pressed={category === c}
            onClick={() => setCategory(c)}
          >
            {c}
          </button>
        ))}
        <button
          type="button"
          className="tag tag--saved"
          aria-pressed={savedOnly}
          onClick={() => setSavedOnly((v) => !v)}
        >
          ♥ Saved ({state.wishlist.length})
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
              <button type="button" className="btn" onClick={clearFilters}>
                Clear filters
              </button>
            ) : undefined
          }
        >
          {savedOnly && state.wishlist.length === 0
            ? 'You have not saved anything yet. Tap the heart on a piece you like.'
            : 'Try a different search or loosen the filters.'}
        </EmptyState>
      ) : (
        <div className="grid">
          {visible.map((p) => (
            <ProductCard
              key={p.id}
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
