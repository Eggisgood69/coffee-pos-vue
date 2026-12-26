import { test, expect } from '@playwright/test'

test('completes an order and shows it in the history', async ({ page }) => {
  page.on('dialog', (dialog) => dialog.accept())
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Welcome to Coffee Shop POS')

  await page.getByRole('link', { name: 'Checkout' }).first().click()
  await page.getByRole('button', { name: /Latte/ }).click()
  await page.getByRole('button', { name: 'Add to Order' }).click()
  await page.getByRole('button', { name: 'Complete Order' }).click()

  await page.getByRole('link', { name: 'Transactions' }).click()
  await expect(page.getByText('Total Orders: 1')).toBeVisible()
  await expect(page.getByText('Total: $140')).toBeVisible()
})
