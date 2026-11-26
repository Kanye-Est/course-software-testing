import { expect, type Page, type TestInfo } from '@playwright/test';
import { randomUUID } from 'node:crypto';
import { writeFile } from 'node:fs/promises';

export const CART = 'Hummingbird cart t-shirt';
export const DETAIL = 'Hummingbird detail t-shirt';
export const STEP = 'Hummingbird checkout-step t-shirt';
export const PASSWORD = 'ShopPass123!';

export const nav = (page: Page) => page.getByRole('navigation', { name: 'Global navigation', exact: true });
export const success = (page: Page) => page.getByRole('dialog', {
  name: 'Product successfully added to your shopping cart', exact: true,
});
export const region = (page: Page, name: string) => page.getByRole('region', { name, exact: true });
export const row = (page: Page, name: string) => page.getByRole('row', { name, exact: true });

export async function start(page: Page) {
  await page.goto('/');
  await expect(nav(page)).toBeVisible();
  await expect(nav(page).getByRole('button', { name: 'Sign in', exact: true })).toBeVisible();
}

export async function register(page: Page, label: string) {
  const email = `team09-${label}-${randomUUID().slice(0, 12)}@example.com`;
  await nav(page).getByRole('button', { name: 'Sign in', exact: true }).click();
  await page.getByRole('link', { name: 'No account? Create one here', exact: true }).click();
  for (const [name, value] of Object.entries({
    'First name': 'New', 'Last name': 'Customer', Email: email,
    Password: PASSWORD, Birthdate: '1995-08-21',
  })) await page.getByLabel(name, { exact: true }).fill(value);
  await page.getByRole('radio', { name: 'Mr.', exact: true }).check();
  for (const name of ['Receive offers', 'Newsletter', 'Terms']) {
    await page.getByRole('checkbox', { name, exact: true }).check();
  }
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  await expect(nav(page).getByRole('link', { name: 'My account', exact: true })).toBeVisible();
  return email;
}

export async function signIn(page: Page, email: string) {
  await nav(page).getByRole('button', { name: 'Sign in', exact: true }).click();
  await page.getByLabel('Email', { exact: true }).fill(email);
  await page.getByLabel('Password', { exact: true }).fill(PASSWORD);
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();
  await expect(nav(page).getByRole('link', { name: 'My account', exact: true })).toBeVisible();
}

export async function signOut(page: Page) {
  await nav(page).getByRole('button', { name: 'Sign out', exact: true }).click();
  await expect(nav(page).getByRole('link', { name: 'My account', exact: true })).toHaveCount(0);
  await expect(page.getByRole('region', { name: 'Popular Products', exact: true })).toBeVisible();
}

export async function openProduct(page: Page, name: string) {
  await nav(page).getByRole('link', { name: 'CLOTHES', exact: true }).hover();
  await nav(page).getByRole('link', { name: 'Men', exact: true }).click();
  await region(page, 'Product list').getByRole('region', { name: `Product ${name}`, exact: true })
    .getByRole('link', { name, exact: true }).click();
  await expect(page.getByRole('heading', { name, exact: true })).toBeVisible();
}

export async function chooseScarceVariant(page: Page) {
  await page.getByRole('combobox', { name: 'Size', exact: true }).selectOption({ label: 'L' });
  await page.getByRole('radio', { name: 'Black', exact: true }).check();
  await expect(page.getByRole('status', { name: 'Stock', exact: true })).toContainText(/Available stock:\s*2\b/);
  await expect(region(page, 'Product information').getByRole('region', { name: 'Sale price', exact: true })).toHaveText('$36.00');
  await page.getByRole('spinbutton', { name: 'Quantity', exact: true }).fill('2');
}

export async function addAndOpenCart(page: Page) {
  await page.getByRole('button', { name: 'Add to cart', exact: true }).click();
  await expect(success(page)).toBeVisible();
  await success(page).getByRole('link', { name: 'Proceed to checkout', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Shopping cart', exact: true })).toBeVisible();
}

export async function createAddress(page: Page, alias: string, street: string) {
  await nav(page).getByRole('link', { name: 'My account', exact: true }).click();
  await region(page, 'Account overview').getByRole('link', { name: 'Addresses', exact: true }).click();
  await page.getByRole('button', { name: 'Create new address', exact: true }).click();
  for (const [name, value] of Object.entries({
    Alias: alias, 'First name': 'New', 'Last name': 'Customer', Address: street,
    'Postal code': '200000', City: 'Shanghai', Phone: '13800000020',
  })) await page.getByLabel(name, { exact: true }).fill(value);
  await page.getByRole('combobox', { name: 'Country', exact: true }).selectOption({ label: 'China' });
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  await expect(page.getByRole('article', { name: alias, exact: true })).toContainText(street);
}

export async function checkoutAddresses(page: Page) {
  await page.getByRole('link', { name: 'Proceed to checkout', exact: true }).click();
  await region(page, 'Personal Information').getByRole('button', { name: 'Continue', exact: true }).click();
  await expect(region(page, 'Addresses').getByRole('radio', { name: 'Home', exact: true })).toBeVisible();
}

export async function completeOrder(page: Page) {
  await checkoutAddresses(page);
  await region(page, 'Addresses').getByRole('radio', { name: 'Home', exact: true }).check();
  await region(page, 'Addresses').getByRole('button', { name: 'Continue', exact: true }).click();
  await region(page, 'Shipping Method').getByRole('radio', { name: 'Delivery', exact: true }).check();
  await region(page, 'Shipping Method').getByRole('button', { name: 'Continue', exact: true }).click();
  await region(page, 'Payment').getByRole('radio', { name: 'Bank wire', exact: true }).check();
  await region(page, 'Payment').getByRole('checkbox', { name: 'Terms and conditions', exact: true }).check();
  await region(page, 'Payment').getByRole('button', { name: 'Place order', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Order confirmation', exact: true })).toBeVisible();
  return (await region(page, 'Order reference').innerText()).trim();
}

export async function evidence(page: Page, info: TestInfo, name: string, observed: unknown) {
  const image = info.outputPath(`${name}.png`);
  const json = info.outputPath(`${name}.json`);
  await page.screenshot({ path: image, fullPage: true });
  await writeFile(json, JSON.stringify({ test: info.title, repeat: info.repeatEachIndex, observed }, null, 2) + '\n');
  await info.attach(name, { path: image, contentType: 'image/png' });
  await info.attach(`${name}-observations`, { path: json, contentType: 'application/json' });
}
