# Flaky test triage

Spec reviewed: the junior engineer's PR ("add item and verify cart" and "checkout shows correct price").

## Problems, ranked by impact

| #   | Problem                                                                       | Why it causes flakiness or a misleading result                                                                                                                                                  | Severity |
| --- | ----------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- |
| 1   | Test 2 depends on test 1 (`serial` mode plus the shared `cartCount` variable) | Every test gets a fresh browser context. Test 2 opens `/cart.html` logged out with an empty cart, so it cannot pass reliably. If test 1 fails, test 2 is skipped. It also blocks parallel runs. | Blocker  |
| 2   | `expect(cartCount).toBe(1)` at the end of test 2                              | It checks a variable from test 1, not the page. It passes even if checkout is broken, so it is misleading.                                                                                      | Blocker  |
| 3   | `.count()` on the cart badge                                                  | `count()` returns how many badge elements exist (0 or 1), not the number shown. Five items would still give 1. It also does not wait.                                                           | Blocker  |
| 4   | `waitForTimeout(3000)`                                                        | A fixed sleep is too slow when the page is fast and too short when CI is slow. It waits for time, not for a condition.                                                                          | High     |
| 5   | `{ force: true }` on the checkout click                                       | It skips actionability checks, so it clicks even when the button is covered or disabled. Real UI bugs are hidden.                                                                               | High     |
| 6   | Unscoped price locator, `textContent()` and a hard-coded `$29.99`             | The locator matches every price on the page and breaks in strict mode with several items. `textContent()` does not retry. The value is tied to one product.                                     | High     |
| 7   | XPath `//div[@class="inventory_list"]/div[1]//button`                         | It depends on DOM order and exact class names, so any layout change breaks it.                                                                                                                  | Medium   |
| 8   | Hard-coded URLs and credentials                                               | They cannot change per environment, and credentials sit in the code.                                                                                                                            | Medium   |
| 9   | Legacy `page.click` and `page.fill` with CSS ids, no page object              | Less readable and less stable than role or test-id locators.                                                                                                                                    | Low      |
| 10  | Manual UI login in every test                                                 | It is slow and repeated. The role fixture removes it.                                                                                                                                           | Low      |

## Root cause

The tests share state (a variable and serial mode) while Playwright isolates every
test. Most other problems are timing-based or weak assertions.

## What changed in the fix

See `tests/triage/cart.spec.ts`. Each test builds its own cart, uses the `standard`
role fixture (no UI login), page objects, and web-first assertions. Nothing is shared
and nothing sleeps.

## PR review comments

**[blocker] `serial` mode and the shared `cartCount`**
Nice start on covering this flow! One thing to watch: each test runs in a fresh browser,
so the second test starts logged out with an empty cart. Sharing a variable also means one
failure hides the other. Could each test set up its own cart? Then they can run in any
order and in parallel.

**[blocker] `expect(cartCount).toBe(1)` in the checkout test**
This line checks the variable from the other test, so it would pass even if checkout were
broken. An assertion should look at the page, for example the URL or heading of the checkout step.

**[blocker] `locator('.shopping_cart_badge').count()`**
Easy to miss. `count()` says how many badge elements exist, so it returns 1 for one item or
five. `await expect(badge).toHaveText('1')` reads the number and also waits until it is right.

**[suggestion] `waitForTimeout(3000)`**
Fixed waits are slow when the page is fast and flaky when it is slow. Playwright already waits
before clicking, and `expect(page).toHaveURL(/inventory/)` waits for the navigation. We can
delete the sleep.

**[suggestion] `{ force: true }`**
`force` turns off the checks that protect us, so a covered or disabled button would still
"pass". If the click fails without it, that is a real finding. Let's remove it.

**[suggestion] Hard-coded `$29.99` and unscoped price locator**
The locator matches every price on the page. Scope it to the item and compare against the price
read from the same product, so the test survives data changes.

**[suggestion] XPath for the first product button**
It breaks when the layout changes. A role locator inside an item filtered by name is sturdier
and reads like the user's action.

**[suggestion] Hard-coded URL and credentials**
Let's read these from our `env` config so the test runs on other environments and no
credentials live in the code.

**[nit] `page.click` and `page.fill` with ids**
They work, but `getByPlaceholder` and `getByRole` are easier to read, and a page object will make
the next test shorter.

**[nit] Test names**
"checkout shows correct price" does not say what is checked. "cart shows the price of the added
item" would help the next reader.
