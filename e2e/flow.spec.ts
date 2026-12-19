import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'

async function addProduct(page: Page, name: string, variant: string) {
  const card = page.locator('article.card', { hasText: name })
  await card.getByRole('button', { name: 'Add to bag' }).click()
  await page.getByRole('radio', { name: variant }).click()
  await page.getByRole('button', { name: /^Add to bag/ }).click()
  await expect(page.getByRole('dialog')).toBeHidden()
}

async function expectNoViolations(page: Page) {
  const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze()
  expect(results.violations.map((v) => `${v.id}: ${v.nodes[0]?.html.slice(0, 90)}`)).toEqual([])
}

test.beforeEach(async ({ page }) => {
  await page.goto('/')
  await page.evaluate(() => localStorage.clear())
  await page.reload()
  await expect(page.locator('article.card').first()).toBeVisible()
})

test('buy something: coupon, failed payment, retry, receipt, refresh survives', async ({ page }) => {
  await addProduct(page, 'Micrometeorite Dust Vial', 'A')
  await addProduct(page, 'K-9 Thruster Bell', 'Raw')
  await expect(page.getByRole('link', { name: 'Bag, 2 items' })).toBeVisible()

  await page.getByRole('link', { name: /^Bag/ }).click()
  await page.reload()
  await expect(page.locator('.line')).toHaveCount(2)

  await page.getByRole('link', { name: 'View offers' }).click()
  await page.getByLabel('Have a code?').fill('nope')
  await page.getByRole('button', { name: 'Apply', exact: true }).first().click()
  await expect(page.getByRole('alert')).toContainText('could not find')
  await page.getByLabel('Have a code?').fill('cosmic25')
  await page.getByRole('button', { name: 'Apply', exact: true }).first().click()
  await expect(page).toHaveURL(/\/bag$/)
  await expect(page.locator('.breakdown__total')).toContainText('₹8,248')

  await page.getByRole('link', { name: /^Checkout/ }).first().click()
  const pay = page.locator('button[form=pay-form]:visible')
  await expect(pay).toBeDisabled()
  await page.getByRole('radio', { name: 'Enter UPI ID' }).check({ force: true })
  await page.getByRole('textbox', { name: 'UPI ID' }).fill('fail@upi')
  await expect(pay).toBeEnabled()
  await pay.click()
  await expect(page.getByText('Payment failed')).toBeVisible({ timeout: 10_000 })

  await page.getByRole('textbox', { name: 'UPI ID' }).fill('rishi@okhdfcbank')
  await page.locator('button[form=pay-form]:visible').first().click()
  await expect(page).toHaveURL(/\/success$/, { timeout: 10_000 })
  await expect(page.getByText(/^DBR-/)).toBeVisible()

  // Going back to checkout must not offer a second payment.
  await page.goto('/checkout')
  await expect(page).toHaveURL(/\/success$/)

  await page.getByRole('button', { name: 'Continue shopping' }).click()
  await expect(page.getByRole('link', { name: 'Bag, 0 items' })).toBeVisible()
})

test('coupon drops when the bag shrinks below its minimum', async ({ page }) => {
  await addProduct(page, 'Micrometeorite Dust Vial', 'A')
  await page.getByRole('link', { name: /^Bag/ }).click()
  for (let i = 0; i < 3; i++) await page.getByLabel(/Increase quantity/).click()
  await page.getByRole('link', { name: 'View offers' }).click()
  await page.getByLabel('Have a code?').fill('launch200')
  await page.getByRole('button', { name: 'Apply', exact: true }).first().click()
  await expect(page.locator('.coupon-row')).toContainText('LAUNCH200')
  // 4 x ₹349 = ₹1,396 qualifies; 3 x ₹349 = ₹1,047 is below the ₹1,199 minimum.
  await page.getByLabel(/Decrease quantity/).click()
  await expect(page.getByRole('status').filter({ hasText: 'LAUNCH200 was removed' })).toBeVisible()
})

test('keyboard only: open the variant drawer, pick, add, close', async ({ page }) => {
  const add = page.locator('article.card').first().getByRole('button', { name: 'Add to bag' })
  await add.focus()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toBeHidden()
  await expect(add).toBeFocused()
})

for (const [label, path] of [
  ['listing', '/'],
  ['offers', '/coupons'],
] as const) {
  test(`axe: ${label} has no WCAG A/AA violations`, async ({ page }) => {
    await page.goto(path)
    await expect(page.locator('main')).toBeVisible()
    await page.waitForTimeout(1200)
    await expectNoViolations(page)
  })
}

test('axe: bag, checkout and receipt', async ({ page }) => {
  await addProduct(page, 'Micrometeorite Dust Vial', 'A')
  await page.getByRole('link', { name: /^Bag/ }).click()
  await page.waitForTimeout(800)
  await expectNoViolations(page)
  await page.getByRole('link', { name: /^Checkout/ }).first().click()
  await page.waitForTimeout(800)
  await expectNoViolations(page)
  await page.getByRole('radio', { name: 'Google Pay', exact: true }).check({ force: true })
  await page.locator('button[form=pay-form]:visible').first().click()
  await expect(page).toHaveURL(/\/success$/, { timeout: 10_000 })
  await page.waitForTimeout(800)
  await expectNoViolations(page)
})
