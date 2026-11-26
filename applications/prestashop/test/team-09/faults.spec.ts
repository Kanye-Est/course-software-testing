import { test, expect } from '@playwright/test';
import {
  CART, DETAIL, STEP, nav, success, region, row, start, register, signIn, signOut,
  openProduct, chooseScarceVariant, addAndOpenCart, createAddress, checkoutAddresses,
  completeOrder, evidence,
} from './ui';

// These assert required behavior, so they are expected to FAIL on the supplied buggy implementation.
// Each test gets a new browser context; registered accounts have fresh, unique UI-created email addresses.
test.beforeEach(async ({ page }) => { await start(page); });

test('T09-01 repeated Add to cart must increase the existing quantity', async ({ page }, info) => {
  await openProduct(page, CART);
  await page.getByRole('button', { name: 'Add to cart', exact: true }).click();
  await expect(success(page)).toBeVisible();
  await expect(nav(page).getByRole('link', { name: 'Cart', exact: true })).toContainText('(1)');
  await evidence(page, info, 'before', { addClicks: 1, header: await nav(page).getByRole('link', { name: 'Cart', exact: true }).innerText() });
  await success(page).getByRole('link', { name: 'Continue shopping', exact: true }).click();
  await addAndOpenCart(page);
  const item = row(page, CART);
  await expect(item).toBeVisible();
  await evidence(page, info, 'after', {
    addClicks: 2, quantity: await item.getByRole('spinbutton', { name: 'Quantity', exact: true }).inputValue(),
    subtotal: await item.getByRole('region', { name: 'Subtotal', exact: true }).innerText(),
    total: await region(page, 'Cart summary').getByRole('region', { name: 'Total', exact: true }).innerText(),
  });
  await expect(item.getByRole('spinbutton', { name: 'Quantity', exact: true }), 'Two deliberate additions of one unit must produce two units').toHaveValue('2');
  await expect(item.getByRole('region', { name: 'Subtotal', exact: true })).toHaveText('$50.00');
});

test('T09-02 a second completed purchase must create a new order', async ({ page }, info) => {
  const product = 'Hummingbird order-complete t-shirt';
  const email = await register(page, 'repeat-order');
  await createAddress(page, 'Home', '1 Commerce Road');
  await openProduct(page, product);
  await addAndOpenCart(page);
  const firstReference = await completeOrder(page);
  await evidence(page, info, 'first-order', { email, firstReference });
  await page.getByRole('link', { name: 'Continue shopping', exact: true }).click();
  await openProduct(page, product);
  await addAndOpenCart(page);
  await expect(row(page, product).getByRole('spinbutton', { name: 'Quantity', exact: true })).toHaveValue('1');
  const secondReference = await completeOrder(page);
  await evidence(page, info, 'second-order', { email, firstReference, secondReference });
  expect(secondReference, 'A new cart and independently completed checkout must not return the previous order').not.toBe(firstReference);
});

test('T09-03 editing shipping details must preserve a separate invoice selection', async ({ page }, info) => {
  const email = await register(page, 'invoice');
  await createAddress(page, 'Home', '1 Commerce Road');
  await createAddress(page, 'Office', '2 Office Road');
  await openProduct(page, STEP);
  await addAndOpenCart(page);
  await checkoutAddresses(page);
  const addresses = region(page, 'Addresses');
  await addresses.getByRole('checkbox', { name: 'Use same address', exact: true }).uncheck();
  await addresses.getByRole('radio', { name: 'Home shipping address', exact: true }).check();
  await region(page, 'Invoice address').getByRole('radio', { name: 'Office', exact: true }).check();
  await expect(region(page, 'Invoice address').getByRole('radio', { name: 'Office', exact: true })).toBeChecked();
  await evidence(page, info, 'before', { email, shipping: 'Home', invoice: 'Office' });
  await addresses.getByRole('button', { name: 'Edit address Home', exact: true }).click();
  await page.getByLabel('Address', { exact: true }).fill('88 Market Street');
  await addresses.getByRole('button', { name: 'Save', exact: true }).click();
  await expect(addresses).toContainText('88 Market Street');
  const invoice = region(page, 'Invoice address');
  await evidence(page, info, 'after', {
    useSameAddress: await addresses.getByRole('checkbox', { name: 'Use same address', exact: true }).isChecked(),
    homeInvoiceSelected: await invoice.getByRole('radio', { name: 'Home', exact: true }).isChecked(),
    officeInvoiceSelected: await invoice.getByRole('radio', { name: 'Office', exact: true }).isChecked(),
  });
  await expect(invoice.getByRole('radio', { name: 'Office', exact: true }), 'Editing Home must not change the separate Office invoice selection').toBeChecked();
});

test('T09-04 registering during a shopping flow must preserve the existing cart', async ({ page }, info) => {
  await openProduct(page, CART);
  await addAndOpenCart(page);
  await expect(row(page, CART).getByRole('spinbutton', { name: 'Quantity', exact: true })).toHaveValue('1');
  await evidence(page, info, 'before', { header: await nav(page).getByRole('link', { name: 'Cart', exact: true }).innerText() });
  const email = await register(page, 'cart-registration');
  await nav(page).getByRole('link', { name: 'Cart', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Shopping cart', exact: true })).toBeVisible();
  // Wait for the cart request to settle, rather than asserting against a loading placeholder.
  await expect(region(page, 'Cart summary')).toBeVisible();
  await evidence(page, info, 'after', {
    email, header: await nav(page).getByRole('link', { name: 'Cart', exact: true }).innerText(),
    productRows: await row(page, CART).count(), summary: await region(page, 'Cart summary').innerText(),
  });
  await expect(row(page, CART), 'Registering a new customer neither removes nor purchases the existing cart item').toBeVisible();
});

test('T09-05 returning from cart to the selected product must retain its variant', async ({ page }, info) => {
  await openProduct(page, DETAIL);
  await chooseScarceVariant(page);
  await addAndOpenCart(page);
  const item = row(page, DETAIL);
  await expect(item).toContainText('Size: L');
  await expect(item).toContainText('Color: Black');
  await expect(item.getByRole('region', { name: 'Unit price', exact: true })).toHaveText('$36.00');
  await evidence(page, info, 'before', { selectedVariant: 'L / Black', unitPrice: '$36.00' });
  await item.getByRole('link', { name: DETAIL, exact: true }).click();
  await expect(page.getByRole('heading', { name: DETAIL, exact: true })).toBeVisible();
  await evidence(page, info, 'after', {
    size: await page.getByRole('combobox', { name: 'Size', exact: true }).inputValue(),
    blackSelected: await page.getByRole('radio', { name: 'Black', exact: true }).isChecked(),
    salePrice: await region(page, 'Product information').getByRole('region', { name: 'Sale price', exact: true }).innerText(),
  });
  await expect(page.getByRole('combobox', { name: 'Size', exact: true }), 'The product link in the L/Black cart row must preserve that selected variant').toHaveValue('L');
  await expect(page.getByRole('radio', { name: 'Black', exact: true })).toBeChecked();
});

test('T09-06 signing in must not merge cart quantities beyond variant stock', async ({ page }, info) => {
  const email = await register(page, 'stock-merge');
  await createAddress(page, 'Home', '1 Commerce Road');
  await openProduct(page, DETAIL);
  await chooseScarceVariant(page);
  // Control: the ordinary add path enforces this variant's published stock boundary.
  await page.getByRole('spinbutton', { name: 'Quantity', exact: true }).fill('3');
  await page.getByRole('button', { name: 'Add to cart', exact: true }).click();
  await expect(page.getByRole('alert')).toContainText(/stock/i);
  await expect(success(page)).toHaveCount(0);
  await expect(nav(page).getByRole('link', { name: 'Cart', exact: true })).toContainText('(0)');
  await evidence(page, info, 'stock-boundary-control', {
    availableStock: 2, requested: 3, alert: await page.getByRole('alert').innerText(),
  });
  await page.getByRole('spinbutton', { name: 'Quantity', exact: true }).fill('2');
  await addAndOpenCart(page);
  await expect(row(page, DETAIL).getByRole('spinbutton', { name: 'Quantity', exact: true })).toHaveValue('2');
  await signOut(page);
  await openProduct(page, DETAIL);
  await chooseScarceVariant(page);
  await addAndOpenCart(page);
  await expect(row(page, DETAIL).getByRole('spinbutton', { name: 'Quantity', exact: true })).toHaveValue('2');
  await evidence(page, info, 'before', { email, accountCartUnits: 2, guestCartUnits: 2, availableStock: 2 });
  await signIn(page, email);
  await nav(page).getByRole('link', { name: 'Cart', exact: true }).click();
  await expect(row(page, DETAIL)).toBeVisible();
  const quantity = Number(await row(page, DETAIL).getByRole('spinbutton', { name: 'Quantity', exact: true }).inputValue());
  await evidence(page, info, 'after', { email, availableStock: 2, mergedQuantity: quantity, row: await row(page, DETAIL).innerText() });
  expect(quantity, 'Two individually valid carts must not merge into more units than the selected variant has in stock').toBeLessThanOrEqual(2);
});
