# T09-02 — A new purchase returns an already completed checkout's order

## Description

Completing a new purchase with the same contents as an earlier purchase returns the earlier order reference.

### Testing method and design basis

White-box path testing. The order-creation handler [compares each active historical order](../../backend/src/slices/store.ts#L474) with the new cart, address, payment and carrier. If they match, it clears the new cart and returns the old order. We select identical inputs for two independently completed checkout flows to exercise that branch.

## Requirement: Expected Output

- [REQ-5.6](../../requirements/requirements.yaml#L1448): completing Place order creates the new order and exposes its assigned reference; Continue shopping returns to the storefront.
- [REQ-7.5](../../requirements/requirements.yaml#L1941): orders are identifiable records in the customer's order history.

After completing one purchase, returning to shopping, adding the product to a new cart and completing checkout again, the customer has made a second purchase. It should create a second order with a different assigned reference. The test observes both references; it does not predetermine their format or value.

### Difference from existing tests

[`REQ-5.6.spec.ts`](../baseline/REQ-5.6.spec.ts) checks one checkout per scenario. The history tests inspect a seeded historical order. They do not execute a second full purchase with matching contents after the first checkout has completed and cleared its cart.

## Test description

Playwright-based. Follow these steps manually or use the automated test linked below.

1. Start a new private browser session and create a fresh account using the [common account data](README.md#common-manual-account-and-address-data).
2. Through My account → Addresses, create **Home**, street **1 Commerce Road**, using the common address fields.
3. Open **Hummingbird order-complete t-shirt**, add one default unit, and open Shopping cart.
4. Click **Proceed to checkout**. Continue Personal Information, select Home, continue Addresses, select Delivery, and continue Shipping Method.
5. Select Bank wire, agree to Terms and conditions, and click Place order.
6. Wait for **Order confirmation** and record the displayed Order reference as **A**.
7. Click **Continue shopping**. Add one unit of the same product to the now-empty cart.
8. Complete the entire checkout again with Home, Delivery and Bank wire. Record the second confirmation's reference as **B**.
9. Compare A and B. These are two separate purchases, each with its own cart preparation and Place order action.

## Observed Output

**A equals B.** The application displays the old order for the second purchase and clears the newly populated cart. Example from repetition 0: both confirmations show **PS-MUWNR39F941**. All **3/3** repetitions returned the same reference within their respective pair; each repetition used a fresh customer.

### Evidence and automation

- [First purchase confirmation](evidence/t09-02-first-order.png)
- [Second purchase confirmation](evidence/t09-02-second-order.png)
- [References for all repetitions](evidence/validation.json)

Follow the [setup instructions](README.md), then run `npm test -- --grep T09-02`. The assertion requires the second reference to differ from the first.
