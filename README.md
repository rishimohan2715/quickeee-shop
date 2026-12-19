# DEBRIS: reclaimed orbital hardware

A five-screen mock shopping flow for the Quickeee engineering assignment. DEBRIS sells retired
thrusters, scuffed helmets and other things that used to be in space. Everything is mocked: there is
no backend, and no payment, address or card detail ever leaves the browser.

**Flow:** Product listing → Bag → Offers (coupons) → Checkout & payment → Order success.

- Live: _add the deployed URL here_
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
npm test         # unit tests for pricing, coupons and payment validation
npm run build    # type-check + production build into dist/
npm run lint
```

Node 20 or newer.

## Stack

React 19 + TypeScript, Vite, React Router, plain CSS (custom properties, no UI kit), Vitest.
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
cropped square, in natural colour on a tile tinted with each product's accent. Source images
(`https://images.unsplash.com/photo-<id>`):

| Product                  | Photo id                          |
| ------------------------ | --------------------------------- |
| K-9 Thruster Bell        | 1637946902191-57cf1fe3c056       |
| Cracked Solar Wing       | 1621495995068-18144056a287       |
| Porthole Hatch No. 7     | 1735802247361-b5902cf33049       |
| Flight-Worn Helmet Shell | 1748077472389-017a7766cc9f       |
| Gold Visor Lens          | 1689666418910-1f43a80b943b       |
| Pressure Gloves          | 1673294861057-4584f92b91d2        |
| Mission Patch Pack       | 1577595227458-da04364a61de       |
| Oxygen Tank Lamp         | 1507473885765-e6ed057f782c        |
| Cockpit Clock            | 1541480601022-2308c0f02487       |
| Heat-Shield Coasters     | 1780241626535-9787b7b1a842        |
| Re-entry Capsule Mug     | 1680818080459-1b9ad0e9cd78       |
| Zero-G Torque Wrench     | 1611288870280-4a322b8ec7ec       |
| EVA Tether Line          | 1615486172027-23610c38d3a8        |
| Micrometeorite Dust Vial | 1786311127561-cd8b4c9d0671       |

The photos show everyday objects standing in for the fictional products.
