# T09-08 — Two quick cart increments only add one unit

## Description

When an update is still pending, clicking Increase quantity again loses the second increase.

**Test method:** White-box interleaving testing. [`Cart.tsx`](../../../frontend/src/pages/Cart.tsx#L64) computes the next quantity from the last rendered `item.quantity`. The two enabled button clicks can therefore both send `2` while quantity is still displayed as `1`. The test delays each real PATCH request by 600 ms; it does not change its content or the server response.

## Requirement: Expected Output

[REQ-4.2](../../../requirements/requirements.yaml#L1050) defines the cart's Increase quantity action and consistent unit counts and totals. Starting at **1**, two accepted increases should leave **3** units, subtotal **$75**, and total **$80**, including $5 shipping. Stock is 50, so this is not a stock-limit case.

**Difference from existing tests:** The baseline [REQ-4.2](../../baseline/REQ-4.2.spec.ts) clicks Increase quantity once. Our earlier T09-01 and Team 14's repeated-add case use the product page's **Add to cart** operation. This case uses the cart's quantity-update endpoint. Spaced clicks work; overlapping clicks fail.

## Test description

Start a new private session and add one default M/White **Hummingbird cart t-shirt** through the product page. Open Shopping cart.

1. Click Increase quantity, wait for **2**, then click again and wait for **3**. This control succeeds.
2. Set Quantity back to **1**, blur the field, and wait for Total **$30**.
3. Enable a **600 ms delay** on the cart's PATCH requests in the test script.
4. Click **Increase quantity** twice without waiting for the first update.
5. Wait for both requests and their cart refreshes to finish.
6. Inspect the quantity and amounts, then reload the page and check the quantity again.

After the [common setup](README.md), run from `test/team-09`:

```sh
npm test -- --config additional/playwright.config.ts --grep T09-08
```

## Observed Output

Both requests succeed with status **200**, but both contain quantity **2**. The cart shows **2** units, subtotal **$50**, and total **$55**. Reloading still shows **2**. Reproduced **3/3** times.

Evidence: [initial quantity](evidence/t09-08-before.png), [after two clicks](evidence/t09-08-after.png), [after reload](evidence/t09-08-reload-control.png), [request and UI observations](evidence/validation.json), [test script](additional.spec.ts).
