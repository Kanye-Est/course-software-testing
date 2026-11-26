# T09-03 — Editing Home silently replaces a separate Office invoice selection

## Description

Editing the shipping address silently replaces a different invoice address that the customer selected.

### Testing method and design basis

Black-box interaction and state-transition testing: combine **separate invoice selection** with **editing the shipping address**, using different business identities for the two addresses. White-box diagnosis points to [`CheckoutPage.saveAddress`](../../frontend/src/pages/Checkout.tsx#L88): after any successful address save, it sets both shipping and invoice IDs to the saved address, regardless of Use same address.

## Requirement: Expected Output

- [REQ-5.4](../../requirements/requirements.yaml#L1352): users can select a separate invoice address by clearing Use same address; step data remain consistent during editing and reopening.
- [REQ-5.7](../../requirements/requirements.yaml#L1507): Edit address Home updates the chosen saved shipping address.
- The shared requirement rule says each mutation affects the selected business identity.

With Home selected for shipping and Office for invoicing, editing Home's street should update Home while retaining Office as the separately chosen invoice address. No operation in this sequence selects Home for invoicing or enables Use same address.

### Difference from existing tests

[`REQ-5.4.spec.ts`](../baseline/REQ-5.4.spec.ts) reveals the invoice region with Home available. [`REQ-5.7.spec.ts`](../baseline/REQ-5.7.spec.ts) edits Home. Neither first selects a different invoice address and then checks that the selection survives an edit of Home.

## Test description

Playwright-based. Follow these steps manually or use the automated test linked below.

1. In a new private browser session, register a fresh account with the [common account data](README.md#common-manual-account-and-address-data).
2. Create **Home**, street **1 Commerce Road**, and **Office**, street **2 Office Road**, through the account address UI. Use the common address fields for both.
3. Add one **Hummingbird checkout-step t-shirt** and proceed from Shopping cart to Checkout.
4. Continue Personal Information. In Addresses, clear **Use same address**.
5. Select **Home shipping address**, then select **Office** inside **Invoice address**. Confirm Office is selected.
6. Click **Edit address Home**, change Address to **88 Market Street**, and click Save.
7. Confirm the updated Home street and inspect the invoice radio buttons and Use same address.

## Observed Output

Use same address remains **unchecked**, but **Home becomes selected for invoicing and Office becomes unselected**. The shipping-address edit changes an independent selection without a corresponding user action. Reproduced **3/3** times.

### Evidence and automation

- [Home shipping / Office invoice before editing](evidence/t09-03-before.png)
- [Home invoice selected after editing](evidence/t09-03-after.png)
- [Radio-button observations for every repetition](evidence/validation.json)

Follow the [setup instructions](README.md), then run `npm test -- --grep T09-03`. The final assertion checks that Office remains selected; it receives unchecked.
