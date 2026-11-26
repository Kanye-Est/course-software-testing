# T09-06 — Login cart merging bypasses the selected variant's stock bound

## Description

Signing in merges two individually valid carts into a quantity above the selected variant's published stock limit.

### Testing method and design basis

White-box branch testing with boundary values. The [normal add path](../../backend/src/slices/store.ts#L163) checks quantity against variant stock. The [login merge path](../../backend/src/slices/store.ts#L276) instead adds the guest quantity directly to an existing account row. Use two individually valid quantities at the stock boundary: **2 + 2**, for a variant with stock **2**.

## Requirement: Expected Output

- [REQ-3.2](../../requirements/requirements.yaml#L692): exceeding stock must not add the requested product.
- [REQ-3.9](../../requirements/requirements.yaml#L981): Hummingbird detail t-shirt L/Black has published stock **2**.
- [REQ-4.5](../../requirements/requirements.yaml#L1179): selected variant and cart quantities remain consistent through the flow.
- [REQ-6.1](../../requirements/requirements.yaml#L1615): valid credentials support the sign-in transition.

The existing quantity restriction should also hold when two cart rows for that variant are combined. A successful sign-in should not silently produce a cart quantity above the published stock. No particular error wording or merge-priority policy is required by this test.

### Difference from existing tests

[`REQ-3.2.spec.ts`](../baseline/REQ-3.2.spec.ts) exercises a large quantity directly on the product page. [`REQ-6.1.spec.ts`](../baseline/REQ-6.1.spec.ts) signs in without two matching populated carts. Neither traverses the `existing` merge branch with individually valid inputs whose sum exceeds stock.

## Test description

Playwright-based. Follow these steps manually or use the automated test linked below.

1. Start a new private browser session and register a fresh account with the [common account data](README.md#common-manual-account-and-address-data). Keep its email and password for step 6. The automated setup also creates Home at 1 Commerce Road through the account UI; the failure does not depend on this address.
2. Open **Hummingbird detail t-shirt** and choose **L / Black**. Verify Available stock **2**.
3. As a control, enter Quantity **3** and click Add to cart. Confirm an insufficient-stock alert and an unchanged empty cart. Enter **2**, add successfully and open Shopping cart; verify Quantity **2**.
4. Sign out through the header. Stay in the same browser session.
5. As a guest, open the same product, select **L / Black**, verify stock **2**, and add **2** units. Confirm the guest cart's quantity is **2**.
6. Sign in using the account created in step 1, then open Cart.
7. Inspect the merged row's variant, Quantity, Subtotal and header count.

## Observed Output

The L/Black row has Quantity **4**, Unit price **$36**, and Subtotal **$144**, although the published stock is **2**. The direct-add control rejected 3 units immediately before this sequence. All **3/3** repetitions reproduced the merge bypass with fresh accounts.

### Evidence and automation

- [Control: requesting 3 when stock is 2](evidence/t09-06-stock-boundary-control.png)
- [Valid guest cart before sign-in](evidence/t09-06-before.png)
- [Quantity 4 after sign-in](evidence/t09-06-after.png)
- [Boundary and merged-quantity observations](evidence/validation.json)

Follow the [setup instructions](README.md), then run `npm test -- --grep T09-06`. The final assertion requires the merged quantity to be at most 2; it receives 4.
