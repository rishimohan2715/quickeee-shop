# Thought process

## Design direction

Most shopping UIs are a white grid of rounded cards, so I went the opposite way. DEBRIS sells
salvaged space hardware, and the interface is built like a salvage yard's paper tag system: a warm
paper background with a dot grid, thick black rules, hard offset shadows, stencil-style condensed
headlines, mono type for serial numbers and prices, and three loud colours (signal orange, sun
yellow, cobalt) used as flat blocks. Every product carries a serial number (`DB-0417`), discounts are
stickers stuck on at an angle, and the delivery meter is a hazard-stripe bar.

Product photos are free Unsplash images of real spaceflight hardware: a rocket nozzle, an Apollo
command module, an astronaut's gold visor, a satellite over Earth, a space-shuttle tile wall. They are
stand-ins for the fictional products, so some are close in spirit rather than literal. Early versions
used my own SVG illustrations, then everyday objects on white backgrounds (an alarm clock for the
cockpit clock); both broke the fiction, so the shop now uses photos that look like they came out of a
space museum. Photos sit on a tile washed with the product's accent colour and use `multiply`, which
keeps the dark ones deep black and lets the light ones pick up the tint. They are bundled in the repo
rather than hotlinked, so a CDN hiccup cannot break the page.

Type: Big Shoulders Display (headlines), DM Mono (data), Instrument Sans (body).

## Feel

The layout and look stay as designed; a handful of libraries raise the quality underneath it. Everything
that moves uses one spring (stiffness 320, damping 32, mass 0.8) via `motion`, so the step trail, the
category tabs and the bag count all feel like the same material. Vaul gives the variant picker and the
mobile summary real drag physics, Sonner handles toasts and undo, Base UI supplies the accessible
primitives (tabs, radios, meter, collapsible) without bringing its own styling, and Lenis adds scroll
inertia. Sound is a few synthesised ticks with a mute button, and nothing plays when reduced motion is
requested.

## Key decisions

**Totals have one source of truth.** `computeTotals` in `lib/pricing.ts` is a pure function; the
bag, offers and checkout all call it and render through the same `PriceBreakdown` component. I wrote
the rules down in the README (free delivery strictly above ₹999, measured before the coupon; coupon
minimums measured on the selling-price subtotal) and unit-tested the edges: the delivery threshold,
percentage caps, the coupon's last valid day, and the invariant that MRP − discounts − coupon +
delivery equals the payable amount.

**Coupons can go stale, so the reducer re-checks them.** If a shopper removes an item and the bag
drops below a coupon's minimum, the coupon is removed with a plain explanation, and undoing the
removal restores it. Showing "COSMIC25 applied" over a bag that no longer qualifies would be a quiet
way to get the totals wrong.

**State is a reducer behind a context, persisted defensively.** The bag, coupon, wishlist and last
payment method go to `localStorage`. On load every line is validated against the catalogue (unknown
product, bad variant, nonsense quantity are dropped), so a corrupted or outdated value cannot crash
the app. Card details are held only in component state and are never persisted.

**Money paths are guarded against double submits.** Going back from the receipt to checkout redirects
to the receipt instead of offering a second payment, adding something after an order starts a fresh bag,
and leaving the page while the mock gateway is working cancels the order instead of placing it in the
background. All three are covered by reducer tests or were checked in the browser.

**Payments are a mock with realistic failure modes.** `mockPay` takes a delay, can decline (`fail@upi`
or the `4000 0000 0000 0002` card), and the UI handles it: a processing overlay, a ref that blocks a
second tap before React re-renders the disabled button, and a failure panel with retry that explains
nothing was charged. The Pay button is disabled until the chosen method validates, with the reason
shown beneath it, because a disabled button with no explanation is a dead end.

**Forms are native where possible.** Payment methods are real radio groups, the variant sheet is a
`<dialog>` (focus trap and Escape for free), and chips are styled radio inputs, so the keyboard flow
works without custom key handling.

**Mobile gets its own summary treatment.** The brief asks for the amount to always be in view: a side
panel on desktop, a sticky bar on mobile that expands to the full breakdown. Both Pay buttons submit
the same form.

## Trade-offs and what I'd improve with more time

- **UI tests.** Pricing and payment logic are unit tested (35 tests, including the bag reducer); the screens are not. I'd add
  Playwright tests for the full purchase path and the coupon-drops-off case.
- **Accessibility audit.** I built on native controls (radio groups, `<dialog>`, labelled inputs) with
  visible focus, 44px tap targets and live regions. I spot-checked tab order in the header and the
  variant dialog (focus stays inside, Escape closes it and returns focus to the button), but I have
  not done a full keyboard walkthrough, a screen reader pass or an automated axe sweep. That is the
  first thing I would do next.
- **Search is a substring match** over name, brand and category. Fine for 14 products; a real
  catalogue needs ranking and server-side search.
- **Addresses are not persisted** and the wishlist has no page of its own, only a filter.
- **Receipt is a `.txt` file.** A printable PDF would be nicer.
- **Coupon dates are fixed.** They run out in early 2027; a real store would load them from an API.
- **Fonts load from Google Fonts.** Self-hosting them would remove the one external dependency.
- **Delivery estimate** is simply four days out. It should depend on the pincode and the slot.
