# Team 09 — Additional PrestaShop tests

**Members:** Shiyu Kan, Zhixuan Wang, Yuxiang Cai

These three cases extend our [first six tests](../README.md). They cover keyboard focus and the order of overlapping cart operations.

| Case | Expected | Observed | Reproduced |
| --- | --- | --- | --- |
| [T09-07: Keyboard search](07-keyboard-search.md) | A focused suggestion remains usable with Enter | The suggestion disappears and focus is lost | 3/3 |
| [T09-08: Two quick increments](08-cart-quick-increments.md) | Quantity 1 → 3 | Quantity stops at 2, including after reload | 3/3 |
| [T09-09: Late cart response](09-cart-stale-response.md) | A deleted row stays absent | An older response displays the deleted row again | 3/3 |

## Run

Follow the [application and dependency setup](../README.md#run-the-application). In `applications/prestashop/test/team-09`, install the test dependencies and browser if needed:

```sh
npm ci --workspaces=false
npx playwright install chromium
npm test -- --config additional/playwright.config.ts --repeat-each=3
```

The default app address is `http://127.0.0.1:4709`. Set `BASE_URL` if the application uses a different port. Each test uses a fresh browser context and the supplied catalog. No customer account or database reset is needed.

T09-07 uses a 350 ms pause between Tab and Enter. T09-08 adds 600 ms latency to cart PATCH requests. T09-09 holds one real GET response until a newer one has arrived. These are test-side timing controls: request contents and server responses are unchanged, and all business state is created through UI actions.

The assertions check the required behavior and **fail on the supplied implementation**. A setup error is not a reproduced fault. Traces, JSON results and screenshots from reruns are written to `additional/.artifacts/` and excluded from Git.

## Validation

Recorded on November 26, 2026, against application revision `024c2bcef427351918168a0eb414cf907822b4ac`: three repetitions per case, one worker, no retries. Each execution reached its intended assertion. The mouse and spaced-click controls succeeded; the stale-response case also confirmed that the server-side deletion persisted.

The local run used Node.js 25.2.1, Playwright 1.65.1 and Chromium 156.0.8078.4:

```sh
BASE_URL=http://127.0.0.1:4719 \
CHROMIUM_EXECUTABLE=/home/forks/.cache/ms-playwright/chromium-1248/chrome-linux64/chrome \
npm test -- --config additional/playwright.config.ts --repeat-each=3
```

Omit `CHROMIUM_EXECUTABLE` to use the Chromium installed on your machine. [Validation JSON](evidence/validation.json) contains the per-run observations. Screenshots are unedited browser captures.

Expected behavior comes from the course requirements and the successful control operations. We did not run an independent reference deployment. Coverage differences are explained in each case; the [duplication check](evidence/duplication-check.md) records the baseline and public PRs reviewed.
