# DEBRIS: reclaimed orbital hardware

A five-screen mock shopping flow for the Quickeee engineering assignment. DEBRIS sells retired
thrusters, scuffed helmets and other things that used to be in space. Everything is mocked: there is
no backend, and no payment, address or card detail ever leaves the browser.

**Flow:** Product listing → Bag → Offers (coupons) → Checkout & payment → Order success.

- Live: https://quickeee-shop-one.vercel.app
- Repo: https://github.com/rishimohan2715/quickeee-shop
- Write-up: [THOUGHT_PROCESS.md](./THOUGHT_PROCESS.md)

## Screenshots

| Screen             | Desktop                                                  | Mobile (360px)                                            |
| ------------------ | -------------------------------------------------------- | --------------------------------------------------------- |
| 1. Listing         | [view](screenshots/01-listing-desktop.jpg)               | [view](screenshots/01-listing-mobile.jpg)                 |
| 2. Bag             | [view](screenshots/02-bag-desktop.jpg)                   | [view](screenshots/02-bag-mobile.jpg), [coupon](screenshots/02b-bag-coupon-mobile.jpg) |
| 3. Offers          | [view](screenshots/03-offers-desktop.jpg)                | [view](screenshots/03-offers-mobile.jpg)                  |
| 4. Checkout        | [view](screenshots/04-checkout-desktop.jpg)              | [view](screenshots/04-checkout-mobile.jpg)                |
| 5. Success         | [view](screenshots/05-success-desktop.jpg), [receipt](screenshots/05b-success-receipt-desktop.jpg) | [view](screenshots/05-success-mobile.jpg), [receipt](screenshots/05b-success-receipt-mobile.jpg) |

## Run it

```bash
npm install
npm run dev      # http://localhost:5173
npm test         # unit tests: pricing, coupons, payment validation, bag reducer
npm run test:e2e # Playwright: full purchase path, keyboard use, axe scans (first run: npx playwright install chromium)
npm run build    # type-check + production build into dist/
npm run lint
```

Node 20 or newer.

## Stack

React 19 + TypeScript, Vite, React Router, plain CSS (custom properties, no UI kit), Vitest.

Interface layer (none of it changes the layout, it is there for feel and accessibility):

| Library | Used for |
| --- | --- |
| `motion` | One spring for all movement, shared-element indicators (step trail, category tabs), masked headline reveals, magnetic buttons, page transitions |
| `lenis` | Scroll inertia at the app root (off when reduced motion is requested) |
| `vaul` | Variant picker (bottom sheet on phones, side drawer on desktop) and the mobile order summary |
| `sonner` | Toasts with undo and swipe to dismiss |
| `@base-ui/react` | Unstyled, accessible tabs, radio group, meter and collapsible |
| `@react-spring/web` | Rolling rupee amounts that can be retargeted mid-flight |
| `@phosphor-icons/react`, `@radix-ui/react-icons` | Icons |
| Web Audio | A few synthesised ticks (no audio files), with a mute button in the header |

`@base-ui/react` is the maintained name of `@base-ui-components/react`, which only exists as an old pre-release.
No state library: one reducer behind a context. Product photos are bundled in `public/products/`
(downloaded once, not hotlinked), so the only external request is the web fonts.

## Try these

| What                      | Do this                                                              |
| ------------------------- | -------------------------------------------------------------------- |
| Failed payment and retry  | UPI → Enter UPI ID → `fail@upi` → Pay, then fix the ID and retry     |
| Declined card             | New card `4000 0000 0000 0002`, any future expiry, any CVV           |
| Working card              | `4111 1111 1111 1111` (Visa), `5555 5555 5555 4444` (Mastercard)     |
| Locked coupon             | Keep the bag under ₹1,199 and look at `LAUNCH200` on the Offers page |
| Expired coupon            | `SOLSTICE10` (type it in manually to see the error)                  |
| Coupon drops off          | Apply `COSMIC25`, then remove an item so the bag falls below ₹2,999  |
| COD rule                  | Cash on delivery is disabled once the payable amount reaches ₹5,000  |
| Survives refresh          | Add items, apply a coupon, refresh the tab                           |

## Rules the totals follow

All amounts are whole rupees, shown in Indian grouping (₹12,499, ₹1,25,000).

- **Subtotal** is the sum of selling prices. **Discount on MRP** is MRP minus selling price.
- **Free delivery** applies when the subtotal is **above ₹999**, otherwise delivery is ₹49. This is
  measured on the subtotal _before_ the coupon, so a coupon never flips delivery from free to paid.
- **Coupon minimum order** is measured on the same subtotal. Percentage coupons are floored to a
  whole rupee and capped. One coupon at a time; applying another replaces it.
- **Amount payable** = subtotal − coupon discount + delivery fee. Every screen renders totals
  through the same `computeTotals` function and the same `PriceBreakdown` component, so the numbers
  cannot drift between screens.
- If the bag changes so the coupon no longer qualifies, it is removed and a notice explains why.
  Undoing a removal puts the coupon back.
- **COD** is offered only when the payable amount is under ₹5,000.

## Project layout

```
src/
  data/        products, coupons, mock addresses (plain data, no logic)
  lib/         money formatting, pricing and coupon rules, payment validation, dates
               (pure functions, covered by unit tests)
  store/       reducer + context + localStorage persistence
  components/  Layout, ProductCard, VariantSheet, Stepper, PriceBreakdown, Toasts, checkout/*
  pages/       one file per screen
```

The rule of thumb: data and business rules live in `data/` and `lib/` with no React in them, state
transitions live in the reducer, and components only render.

## What is covered

Must-haves: 14 products with image, brand, name, price, struck MRP and discount %; sort by price
(both ways) and discount; category and price filters; variant picker before add to bag; live bag
count; skeleton loading and empty states; bag with quantity, variant change, remove and a full price
breakdown; free-delivery nudge; 6 coupons (flat and percentage) split into available and
unavailable with reasons; manual code entry with specific errors; checkout with address, UPI, card,
net banking and COD; Pay button with the exact amount that stays disabled until the method is valid;
processing state with double-tap protection; success screen with order ID, amount, method, time,
items and estimated delivery; "Made with ❤ by" footer on every screen.

Nice-to-haves done: search, wishlist (with a saved filter), card hover blurb, undo after remove,
move to wishlist, savings highlight, best-offer tag, expandable terms, copy code, saved addresses and
add-new (mocked), delivery slot picker, remembered payment method, saved card, receipt download,
mock failure path with retry.

Across the app: bag, coupon and last payment method persist in `localStorage`; responsive from a
360px phone to a 1440px desktop; labelled form fields, visible focus rings, 44px tap targets,
`aria-live` for the bag count and toasts, errors announced with `role="alert"`, reduced-motion
respected.

## Photo credits

Product photos are from [Unsplash](https://unsplash.com) and used under the Unsplash License,
cropped square. Source images
(`https://images.unsplash.com/photo-<id>`):

| Product                  | Photo id                          |
| ------------------------ | --------------------------------- |
| K-9 Thruster Bell        | 1777886817803-b8a5afbddc6a       |
| Cracked Solar Wing       | 1708738793054-32b71e3fc822       |
| Porthole Hatch No. 7     | 1791106701659-31694bd31955       |
| Flight-Worn Helmet Shell | 1669287731461-bd8ce3126710       |
| Gold Visor Lens          | 1710267224216-8eced3320dac       |
| Pressure Gloves          | 1758656476392-b671be122529       |
| Mission Patch Pack       | 1577595227458-da04364a61de       |
| Oxygen Tank Lamp         | 1789370710537-344039164de3       |
| Cockpit Clock            | 1789273496179-55467a9f1fab       |
| Heat-Shield Coasters     | 1596827414894-911f1265e391       |
| Re-entry Capsule Mug     | 1786294113313-8b68a7ab65ac       |
| Zero-G Torque Wrench     | 1712512161479-3d78afd4d2ce       |
| EVA Tether Line          | 1614727187346-ec3a009092b0       |
| Micrometeorite Dust Vial | 1778750743133-fbfd20903a5f       |

They are real spaceflight and astronaut photos (museum pieces, suits, satellites, an Apollo capsule) standing in for the fictional products, so a few are close matches in spirit rather than literal.
