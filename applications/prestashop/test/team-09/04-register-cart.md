# T09-04 — Registering within a shopping flow makes the guest cart disappear

## Description

Registering a new customer during an existing shopping flow makes the guest's selected cart item disappear from the signed-in cart.

### Testing method and design basis

Black-box state-transition and cross-feature consistency testing: establish a nonempty guest cart, then perform the supported registration flow in the same browser. White-box inspection explains the result: [registration](../../backend/src/slices/store.ts#L297) starts a user session without migrating guest cart items; [`cartOwner`](../../backend/src/slices/store.ts#L46) immediately switches reads to the new account. The login path has cart migration, but registration does not.

## Requirement: Expected Output

- [REQ-4.2](../../requirements/requirements.yaml#L1050) and [REQ-4.5](../../requirements/requirements.yaml#L1179): cart state remains consistent across navigation within a flow, and count represents units.
- [REQ-6.2](../../requirements/requirements.yaml#L1665): registration creates a signed-in customer through the supported fields.

The proposed cross-flow oracle is that this same shopping session retains its selected product when its guest registers a fresh account. The customer has neither removed nor purchased the item, and the new account has no competing pre-existing cart. The test makes this interpretation explicit rather than relying on an unspecified merge priority between two existing accounts.

### Difference from existing tests

[`REQ-6.2.spec.ts`](../baseline/REQ-6.2.spec.ts) registers from an empty shopping state. The cart tests do not register a new customer after populating a guest cart. This test covers the transition between those existing features.

## Test description

Playwright-based. Follow these steps manually or use the automated test linked below.

1. Start a new private browser session, remaining signed out.
2. Open Men → **Hummingbird cart t-shirt**, add one default M/White unit, and open Shopping cart.
3. Confirm its Quantity is **1**, Subtotal **$25**, and header Cart count **1**.
4. Use the header **Sign in** action, then **No account? Create one here**.
5. Register with the [common account fields](README.md#common-manual-account-and-address-data), using a fresh unused email. Complete all listed choices and click Save.
6. Confirm My account is available, then click the header Cart link.
7. Inspect the cart after its summary has loaded.

## Observed Output

The signed-in cart is empty: header **Cart (0)**, no Hummingbird cart t-shirt row, Items subtotal **$0** and Total **$0**. Reproduced **3/3** times with fresh browser contexts and newly registered accounts.

### Evidence and automation

- [Guest cart before registration](evidence/t09-04-before.png)
- [Empty signed-in cart after registration](evidence/t09-04-after.png)
- [Observed cart counts and rows](evidence/validation.json)

Follow the [setup instructions](README.md), then run `npm test -- --grep T09-04`. The assertion checks that the existing product row remains visible.
