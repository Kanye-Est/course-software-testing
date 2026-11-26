# PrestaShop — Team 09 fault-revealing tests

**Team:** 09 / CIRNO (assignment leader: `koishi510`)

**Members:** Shiyu Kan, Zhixuan Wang, Yuxiang Cai

We test sequences that cross existing feature boundaries. Each sequence first establishes a valid state through the UI, performs another supported operation, and checks that the resulting business state still satisfies the requirements.

## Test cases

| Case | Additional coverage | Observed fault | Design technique | Reproduction |
| --- | --- | --- | --- | --- |
| [T09-01](01-repeat-cart-add.md) | Add the same product twice in one cart | Quantity remains 1; subtotal remains $25 | State transitions; existing-item branch | 3/3 |
| [T09-02](02-repeat-purchase.md) | Finish a purchase, then complete a second identical purchase | Both purchases return the same order reference | White-box path selection | 3/3 |
| [T09-03](03-invoice-selection.md) | Edit shipping details while a different invoice address is selected | Invoice selection changes from Office to Home | Interaction/state-transition testing | 3/3 |
| [T09-04](04-register-cart.md) | Register a customer with a nonempty guest cart | The signed-in cart becomes empty | State transitions; cross-feature consistency | 3/3 |
| [T09-05](05-variant-navigation.md) | Follow the product link from a nondefault-variant cart row | L/Black/$36 becomes M/White/$24 | Round-trip state consistency | 3/3 |
| [T09-06](06-login-stock-boundary.md) | Merge two valid carts at the published stock limit | A stock-2 variant becomes a quantity-4 cart row | White-box branches and boundary values | 3/3 |

Three [additional cases](additional/README.md) cover keyboard search, overlapping quantity updates, and late cart responses. They have a separate configuration and run command. The two cart cases control network timing without changing request or response contents.

The techniques describe how inputs and sequences are selected. Source inspection is also included in each document to explain the observed failure. The scripts create business state through the UI and do not change application source or write the database directly. The additional cart cases only control the timing of existing requests. Baseline files are unchanged.

## Requirements and reference basis

The expected behavior is grounded in the existing [requirements](../../requirements/requirements.yaml). Coverage was compared with the supplied [baseline tests](../baseline/). On November 26, 2026, the requirement file and all 56 test/helper files were checked against `code-philia/arc-bench` and matched byte-for-byte. Requirement blob SHA: `61c7474f3728ccd3294b122344268fcd73e89f8f`.

ARC-Bench provides requirements, visual references and tests, but no independently runnable PrestaShop reference implementation. **No independent reference deployment was executed.** The evidence below records the supplied implementation's behavior; the requirement citations explain the proposed oracle. The cross-flow interpretations are explicit in the individual cases so the TA can assess their scope.

## Run the application

From the repository root, prepare and start the supplied application in one terminal:

```sh
cd applications/prestashop
npm ci --include=dev --include=optional
node start.cjs --host 127.0.0.1 --port 4709
```

Keep it running. If 4709 is occupied, choose another free port and set `BASE_URL` accordingly below. Node.js 24.x is the repository's classroom recommendation. The recorded run used Node.js 25.2.1 on Linux and successfully built the unmodified application.

## Run the new tests

In another terminal, enter `applications/prestashop/test/team-09`:

```sh
npm ci --workspaces=false
npx playwright install chromium
npm test
```

The default target is `http://127.0.0.1:4709`. For another URL:

```sh
BASE_URL=http://127.0.0.1:4710 npm test
```

In PowerShell, set `$env:BASE_URL = "http://127.0.0.1:4710"` before `npm test`.

Run one case or reproduce the three-repeat experiment:

```sh
npm test -- --grep T09-03
npm test -- --repeat-each=3
```

**These are ordinary assertions of expected behavior. They intentionally fail on the supplied faulty implementation.** A nonzero exit code is expected when the documented faults are reproduced. They are not marked `test.fail()` and assertion failures are not swallowed. Inspect the actual error: a setup failure or an unrelated timeout is not evidence of a reproduced fault.

Playwright creates a new browser context per case. Cases requiring a customer create a fresh, unused account through the UI, so an existing database need not be deleted. A manual rerun likewise needs a new private browser session and, where relevant, a fresh account. Tests leave only ordinary UI-created records in the local application database.

## Evidence and validation

- Target source snapshot: `024c2bcef427351918168a0eb414cf907822b4ac`.
- Recorded run: **2026-11-26**, 18 executions, one worker, no retries, three repetitions per case.
- All 18 executions reached and failed at their intended business assertion; no setup failure was counted as a reproduction.
- [Machine-readable observations](evidence/validation.json) contain each repetition's values, assertion and environment.
- Each test document links before/after screenshots from repetition 0. Screenshots are unedited browser captures.
- On rerun, JSON results, screenshots and traces are written to `.artifacts/`, which is excluded from Git. Open a trace with `npx playwright show-trace <path-to-trace.zip>`.

The recorded environment used Playwright 1.65.1 with an existing Chromium 156.0.8078.4 binary. Its exact command was:

```sh
BASE_URL=http://127.0.0.1:4709 \
CHROMIUM_EXECUTABLE=/home/forks/.cache/ms-playwright/chromium-1248/chrome-linux64/chrome \
npm test -- --repeat-each=3
```

`CHROMIUM_EXECUTABLE` is optional. Omit it to use the browser installed by `npx playwright install chromium` on your own machine.

## Common manual account and address data

For a new account, use **Mr.**, First name **New**, Last name **Customer**, an unused `team09-<case>-<unique-suffix>@example.com`, Password **ShopPass123!**, Birthdate **1995-08-21**, and check **Receive offers**, **Newsletter**, and **Terms**. These follow the registration fields in REQ-6.2.

For an address, use First name **New**, Last name **Customer**, Postal code **200000**, City **Shanghai**, Country **China**, Phone **13800000020**. Use the alias and street specified by the case. Create it through **My account → Addresses → Create new address → Save**.
