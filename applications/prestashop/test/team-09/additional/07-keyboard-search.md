# T09-07 — Search suggestions disappear after receiving keyboard focus

## Description

The search suggestion works with a mouse, but disappears while the keyboard user is about to activate it.

**Test method:** White-box timer-path testing. In [`Shell.tsx`](../../../frontend/src/foundation/Shell.tsx#L71), leaving the search input starts a 120 ms timer that hides the suggestions. This also happens when focus moves to a suggestion inside the search control. We use a 350 ms pause between Tab and Enter.

## Requirement: Expected Output

[REQ-1.1](../../../requirements/requirements.yaml#L23) says all controls are keyboard-accessible. [REQ-1.3](../../../requirements/requirements.yaml#L103) provides the search suggestions. A suggestion that has received keyboard focus should remain available for activation. Enter should open the same product as a mouse click.

**Difference from existing tests:** The baseline [REQ-1.1](../../baseline/REQ-1.1.spec.ts) reaches the search input but does not enter a query. [REQ-1.3](../../baseline/REQ-1.3.spec.ts) presses Enter inside the input, not on a suggestion. This test moves focus into a populated suggestion list.

## Test description

Use the supplied catalog in a new private browser session; no account is needed.

1. Open the homepage and type **Hummingbird detail** in Search.
2. Click the **Hummingbird detail t-shirt** suggestion. Confirm that the product opens. This is the mouse control.
3. Load the homepage again and enter the same query.
4. Press **Tab** once. The suggestion initially receives focus.
5. Pause for **350 ms**, then press **Enter**.
6. Check whether the product opens.

After the [common setup](README.md), run from `test/team-09`:

```sh
npm test -- --config additional/playwright.config.ts --grep T09-07
```

## Observed Output

After Tab, focus reaches the suggestion button. During the pause, the suggestion disappears and focus falls back to the page body. Enter does nothing; the browser stays on the homepage. The mouse control opens the product correctly. Reproduced **3/3** times.

Evidence: [before Tab](evidence/t09-07-before.png), [after Enter](evidence/t09-07-after.png), [focus observations for all repetitions](evidence/validation.json), [test script](additional.spec.ts).
