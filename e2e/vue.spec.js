import process from 'node:process'
import { test, expect } from '@playwright/test'

const ingredient = (page, name) => page.getByRole('listitem').filter({ hasText: name })

async function amountOf(page, name) {
  await expect(ingredient(page, name)).toBeVisible()
  return Number((await ingredient(page, name).innerText()).match(/(\d+) \w+$/)[1])
}

test.beforeEach(async ({ page }) => {
  page.on('dialog', (dialog) => dialog.accept())
})

test('stores orders and stock on the back end', async ({ page }) => {
  await page.goto('/inventory')
  await page.getByLabel('Password:').fill(process.env.POS_API_PASSWORD)
  await page.getByRole('button', { name: 'Log in' }).click()
  await expect(page).toHaveURL('/inventory')

  await page.getByLabel('Ingredient:').selectOption('Milk')
  const before = await amountOf(page, 'Milk')
  await page.getByLabel('Amount:').fill('500')
  await page.getByRole('button', { name: 'Restock' }).click()
  await expect(ingredient(page, 'Milk')).toContainText(`${before + 500} ml`)

  await page.getByRole('link', { name: 'Checkout' }).click()
  await page.getByRole('button', { name: /Latte/ }).click()
  await page.getByRole('button', { name: 'Add to Order' }).click()
  await page.getByRole('button', { name: 'Complete Order' }).click()
  await expect(page.getByText('Total: $ 0')).toBeVisible()

  // 重新整理後資料仍在
  await page.goto('/inventory')
  await expect(ingredient(page, 'Milk')).toContainText(`${before + 300} ml`)
  await page.goto('/transactions')
  await expect(page.getByText('Total: $140').first()).toBeVisible()
  await expect(page.getByText('拿鐵(Latte) (中, 冰)').first()).toBeVisible()
})

test('rejects a wrong password', async ({ page }) => {
  await page.goto('/')
  await page.getByLabel('Password:').fill('definitely-wrong')
  await page.getByRole('button', { name: 'Log in' }).click()
  await expect(page.getByRole('alert')).toHaveText('Wrong username or password.')
})
