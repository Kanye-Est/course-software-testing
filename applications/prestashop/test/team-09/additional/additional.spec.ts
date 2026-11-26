import { test, expect } from '@playwright/test';
import { start, nav, region, row, openProduct, addAndOpenCart, evidence, CART, DETAIL } from '../ui';

test('T09-07: search suggestion disappears after keyboard focus', async ({ page }, info) => {
  await start(page);
  const search = nav(page).getByRole('searchbox', { name: 'Search', exact: true });
  const suggestion = region(page, 'Search suggestions').getByRole('button', { name: DETAIL, exact: true });

  // Control: the same suggestion works with a mouse.
  await search.fill('Hummingbird detail');
  await suggestion.click();
  await expect(page.getByRole('heading', { name: DETAIL, exact: true })).toBeVisible();

  // A fresh document prevents the control's pending blur timer from affecting setup.
  await start(page);
  await search.fill('Hummingbird detail');
  await expect(suggestion).toBeVisible();
  await evidence(page, info, 'before', {
    mouseControl: 'opened the expected product',
    suggestions: await region(page, 'Search suggestions').innerText(),
  });
  await search.press('Tab');
  await expect(suggestion).toBeFocused();
  const focusedAfterTab = await page.evaluate(() => ({
    tag: document.activeElement?.tagName,
    text: document.activeElement?.textContent,
  }));

  // Allow an ordinary pause between key presses, longer than the 120 ms blur timer.
  await page.waitForTimeout(350);
  const afterPause = {
    suggestionCount: await suggestion.count(),
    focused: await page.evaluate(() => document.activeElement?.tagName),
    focusedAfterTab,
  };
  await page.keyboard.press('Enter');
  await evidence(page, info, 'after', { ...afterPause, pathname: new URL(page.url()).pathname });
  await expect(
    page.getByRole('heading', { name: DETAIL, exact: true }),
    'Tab then Enter should open the focused product suggestion',
  ).toBeVisible();
});

test('T09-08: two quick cart increments lose one increase', async ({ page }, info) => {
  await start(page);
  await openProduct(page, CART);
  await addAndOpenCart(page);
  const item = row(page, CART);
  const quantity = item.getByRole('spinbutton', { name: 'Quantity', exact: true });
  const increase = item.getByRole('button', { name: 'Increase quantity', exact: true });

  // Control: the two operations work when each update is allowed to finish.
  await increase.click();
  await expect(quantity).toHaveValue('2');
  await increase.click();
  await expect(quantity).toHaveValue('3');
  await quantity.fill('1');
  await quantity.blur();
  await expect(region(page, 'Cart summary').getByRole('region', { name: 'Total', exact: true })).toHaveText('$30.00');
  await expect(quantity).toHaveValue('1');
  await evidence(page, info, 'before', {
    spacedClicksControl: '1 -> 2 -> 3', resetQuantity: await quantity.inputValue(),
  });

  const sent: number[] = [];
  const statuses: number[] = [];
  let completed = 0;
  let cartReads = 0;
  page.on('response', async response => {
    if (response.request().method() === 'PATCH' && response.url().includes('/api/cart/items/')) {
      await response.finished();
      statuses.push(response.status());
      completed++;
    }
    if (response.request().method() === 'GET' && new URL(response.url()).pathname === '/api/cart') {
      await response.finished();
      cartReads++;
    }
  });
  // Only add latency. The browser's request bodies and the server's replies are unchanged.
  await page.route('**/api/cart/items/*', async route => {
    if (route.request().method() === 'PATCH') {
      sent.push(route.request().postDataJSON().quantity);
      await new Promise(resolve => setTimeout(resolve, 600));
    }
    await route.continue();
  });
  await increase.click();
  await increase.click();
  await expect.poll(() => completed).toBe(2);
  await expect.poll(() => cartReads).toBeGreaterThanOrEqual(2);
  expect(statuses).toEqual([200, 200]);
  await evidence(page, info, 'after', {
    sent, statuses, completed, cartReads,
    quantity: await quantity.inputValue(),
    subtotal: await item.getByRole('region', { name: 'Subtotal', exact: true }).innerText(),
    total: await region(page, 'Cart summary').getByRole('region', { name: 'Total', exact: true }).innerText(),
  });
  await page.reload();
  await expect(quantity).toBeVisible();
  await evidence(page, info, 'reload-control', { quantity: await quantity.inputValue() });
  await expect(quantity, 'Two accepted Increase quantity clicks should change 1 to 3').toHaveValue('3');
});

test('T09-09: an older cart response brings back a deleted row', async ({ page }, info) => {
  await start(page);
  await openProduct(page, CART);
  await addAndOpenCart(page);
  const item = row(page, CART);
  const summary = region(page, 'Cart summary');
  const header = nav(page).getByRole('link', { name: 'Cart', exact: true });
  await expect(item.getByRole('spinbutton', { name: 'Quantity', exact: true })).toHaveValue('1');
  await evidence(page, info, 'before', { quantity: 1 });

  let capture = true;
  let release!: () => void;
  let snapshot: unknown;
  let delivered = false;
  const gate = new Promise<void>(resolve => { release = resolve; });
  await page.route('**/api/cart', async route => {
    if (capture && route.request().method() === 'GET') {
      capture = false;
      const response = await route.fetch();
      const cart = await response.json();
      snapshot = {
        count: cart.count, subtotal: cart.subtotal, total: cart.total,
        items: cart.items.map((entry: { name: string; quantity: number }) => ({
          name: entry.name, quantity: entry.quantity,
        })),
      };
      // Keep the real response unchanged; deliver it after the deletion's newer response.
      await gate;
      await route.fulfill({ response });
      delivered = true;
    } else {
      await route.continue();
    }
  });

  try {
    await item.getByRole('button', { name: 'Increase quantity', exact: true }).click();
    await expect.poll(() => snapshot !== undefined, { timeout: 5_000 }).toBe(true);
    await item.getByRole('button', { name: 'Delete', exact: true }).click();
    await expect(summary.getByRole('region', { name: 'Total', exact: true })).toHaveText('$0.00');
    await expect(header).toContainText('(0)');
    await expect(item).toHaveCount(0);
    await evidence(page, info, 'deleted', { cartRows: await item.count(), heldResponse: snapshot });

    release();
    await expect.poll(() => delivered).toBe(true);
    // Allow the fulfilled response to be parsed and rendered before recording the UI.
    await page.waitForTimeout(300);
    const stale = {
      cartRows: await item.count(), header: await header.innerText(),
      total: await summary.getByRole('region', { name: 'Total', exact: true }).innerText(),
    };
    await evidence(page, info, 'after', stale);

    // Control: a fresh page confirms that deletion persisted on the server.
    await page.reload();
    await expect(summary).toBeVisible();
    await expect(item).toHaveCount(0);
    await expect(summary.getByRole('region', { name: 'Total', exact: true })).toHaveText('$0.00');
    await evidence(page, info, 'reload-control', {
      cartRows: await item.count(), total: await summary.getByRole('region', { name: 'Total', exact: true }).innerText(),
    });
    expect(stale.cartRows, 'A completed deletion must not be undone by an older read response').toBe(0);
  } finally {
    release();
  }
});
