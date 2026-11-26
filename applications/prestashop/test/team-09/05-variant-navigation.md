# T09-05 — The selected cart variant is reset when its product is reopened

## Description

Opening the product link in an L/Black cart row resets the detail page to the default M/White variant and its different price.

### Testing method and design basis

Black-box round-trip state consistency: follow a selected variant from product detail to cart and back using that row's product link. White-box inspection shows that [the row link](../../frontend/src/pages/Cart.tsx#L48) carries only the product ID, while [ProductPage initialization](../../frontend/src/pages/Product.tsx#L22) always restores the base variant.

## Requirement: Expected Output

- [REQ-3.9](../../requirements/requirements.yaml#L981): L/Black has sale price $36, regular price $45 and stock 2; selected product and variant remain consistent across navigation within a flow.
- [REQ-4.5](../../requirements/requirements.yaml#L1179): the cart represents the selected L/Black combination with its corresponding price and quantity.

The proposed oracle applies to following the link in that specific L/Black cart row within the same flow. Reopened detail should identify L/Black and show its $36 price. This does not require a global remembered variant for unrelated future catalog visits.

### Difference from existing tests

[`REQ-3.9.spec.ts`](../baseline/REQ-3.9.spec.ts) changes combinations on the product page. [`REQ-4.5.spec.ts`](../baseline/REQ-4.5.spec.ts) checks the one-way transfer into cart. Neither follows the selected cart row back to detail and checks the variant state.

## Test description

Playwright-based. Follow these steps manually or use the automated test linked below.

1. Start a new private browser session. Open Men → **Hummingbird detail t-shirt**.
2. Select Size **L**, Color **Black**, and Quantity **2**.
3. Verify Sale price **$36**, Regular price **$45**, and Available stock **2**.
4. Add to cart and use the success dialog's Proceed to checkout link to open Shopping cart.
5. Confirm the row says **Size: L**, **Color: Black**, Quantity **2**, Unit price **$36**, and Subtotal **$72**.
6. Click **Hummingbird detail t-shirt** inside that cart row.
7. Inspect the detail page's selected Size, selected Color and Sale price.

## Observed Output

Detail resets to **M**, **White**, and **$24**, despite being reopened from the L/Black row. Reproduced **3/3** times. The test checks the selected business state and price, not styling or image similarity.

### Evidence and automation

- [Selected L/Black cart row](evidence/t09-05-before.png)
- [Reset M/White detail](evidence/t09-05-after.png)
- [Selected values in each repetition](evidence/validation.json)

Follow the [setup instructions](README.md), then run `npm test -- --grep T09-05`. The first final assertion expects Size L and receives M.
