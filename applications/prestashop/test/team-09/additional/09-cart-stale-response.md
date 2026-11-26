# T09-09 — An older cart response brings back a deleted item

## Description

A completed deletion is overwritten on screen when an earlier cart read arrives late.

**Test method:** White-box response-order testing. [`refreshCart`](../../../frontend/src/foundation/StoreContext.tsx#L85) applies every successful response with `setCart`, even if a newer response has already arrived. The update and delete handlers in [`Cart.tsx`](../../../frontend/src/pages/Cart.tsx#L11) can start overlapping refreshes. The test holds one real server response and releases it later, without changing its body, status or headers.

## Requirement: Expected Output

[REQ-4.2](../../../requirements/requirements.yaml#L1050) requires Delete to remove the selected row, show the empty-cart message, and set Items subtotal and Total to **0**. After the deletion has completed, an older read must not bring the item back on screen.

**Difference from existing tests:** The baseline [REQ-4.2](../../baseline/REQ-4.2.spec.ts) deletes an item after setup has settled. It does not leave an earlier cart refresh in flight. T09-08 loses a quantity update; this case successfully deletes the item on the server but later displays stale data.

## Test description

Start a new private session and add one default M/White **Hummingbird cart t-shirt** through the product page. Open Shopping cart.

1. Click **Increase quantity**. Its PATCH completes and starts a GET of the updated cart.
2. In the script, hold that GET response after the server has produced it. It contains two units, total **$55**.
3. Click **Delete**. Let this request and its newer cart refresh finish normally.
4. Confirm the row is gone, the header says **Cart (0)**, and Total is **$0**.
5. Release the older GET response and inspect the page again.
6. Reload the page to check whether deletion actually persisted.

The script controls the response order so the test does not depend on random network timing. All cart changes come from UI actions; no database, cookie or response data is injected.

After the [common setup](README.md), run from `test/team-09`:

```sh
npm test -- --config additional/playwright.config.ts --grep T09-09
```

## Observed Output

The cart first becomes empty. When the older response arrives, the row reappears, the header becomes **Cart (2)**, and Total returns to **$55**. Reloading shows the empty cart and **$0** again, confirming that the problem is the stale display. Reproduced **3/3** times.

Evidence: [deletion completed](evidence/t09-09-deleted.png), [older response applied](evidence/t09-09-after.png), [after reload](evidence/t09-09-reload-control.png), [observations for all repetitions](evidence/validation.json), [test script](additional.spec.ts).
