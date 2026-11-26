# T09-01 — A second Add to cart overwrites the existing quantity

## Description

Adding one unit twice leaves only one unit in the cart.

### Testing method and design basis

White-box branch testing with state-transition inputs: compare the first addition to an empty cart with a second deliberate addition of the same product and variant. The `existing` branch in [`addToCart`](../../backend/src/slices/store.ts#L163) assigns `requested` to the stored quantity instead of adding it to the existing quantity.

## Requirement: Expected Output

- [REQ-3.3](../../requirements/requirements.yaml#L745): Add to cart increases the cart count; Continue shopping returns to the same product.
- [REQ-4.2](../../requirements/requirements.yaml#L1050): count represents units; quantities, subtotals and totals must remain consistent.

Two completed user additions of one available unit should leave two units in the cart. For Hummingbird cart t-shirt, the expected subtotal is $50 and total is $55 including $5 shipping. The second action is performed after the first success dialog has appeared and been dismissed, establishing two separate user operations.

### Difference from existing tests

[`REQ-3.3.spec.ts`](../baseline/REQ-3.3.spec.ts) checks the first addition and dialog navigation. [`REQ-4.2.spec.ts`](../baseline/REQ-4.2.spec.ts) increments quantity using the cart's Increase quantity button. Neither adds the same combination through the product page twice before inspecting the accumulated quantity.

## Test description

Playwright-based. Follow these steps manually or use the automated test linked below.

1. Start a new private browser session at the application homepage; do not sign in.
2. Hover CLOTHES, open Men, and open **Hummingbird cart t-shirt**.
3. Leave the default M/White combination and Quantity **1**. Click **Add to cart**.
4. Confirm the success dialog and header **Cart (1)**. Click **Continue shopping** in the dialog.
5. With Quantity still **1**, click **Add to cart** a second time.
6. Click **Proceed to checkout** in the success dialog to open Shopping cart.
7. Inspect the product row's Quantity, Subtotal and the Cart summary Total.

## Observed Output

Quantity is **1**, Subtotal **$25**, and Total **$30**. The second completed addition does not increase the cart count. This was reproduced **3/3** times with independent browser contexts.

### Evidence and automation

- [After first addition](evidence/t09-01-before.png)
- [After second addition](evidence/t09-01-after.png)
- [All repetitions and observed values](evidence/validation.json)

Follow the [setup instructions](README.md), then run `npm test -- --grep T09-01`. The fault assertion expects Quantity `2` and receives `1`.
