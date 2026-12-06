# Playwright + TypeScript QA Automation Framework

UI tests (Sauce Demo), API tests (Restful-Booker), config-driven multi-app design and CI.

## Setup (under 5 minutes)

```bash
git clone https://github.com/ajaygupta2608/script-assist-qa-automation-assignment.git
cd script-assist-qa-automation-assignment
npm ci
npx playwright install chromium
cp .env.example .env
```

On Windows PowerShell use `Copy-Item .env.example .env`.

Then open `.env` and fill in the values:

| Variable       | Value                                  |
| -------------- | -------------------------------------- |
| `UI_BASE_URL`  | `https://www.saucedemo.com`            |
| `API_BASE_URL` | `https://restful-booker.herokuapp.com` |
| `APP_USERNAME` | `standard_user`                        |
| `APP_PASSWORD` | `secret_sauce`                         |
| `API_USERNAME` | `admin`                                |
| `API_PASSWORD` | `password123`                          |

## Run tests

```bash
npm test                 # everything
npm run test:ui          # UI project only
npm run test:api         # API project only
npm run test:smoke       # only @smoke tests
npx playwright test --grep @regression   # only @regression tests
npm run report           # open the HTML report
```

## Code quality

```bash
npm run lint
npm run format:check
npm run typecheck
```

## Restful-Booker quirks

Restful-Booker does not follow standard REST conventions. I probed each
endpoint with `curl` before writing assertions, and the tests assert the
observed behaviour. The expected statuses live in `src/api/quirks.ts`.

| Endpoint                          | Standard behaviour | Observed behaviour                        | How the framework handles it                                                                |
| --------------------------------- | ------------------ | ----------------------------------------- | ------------------------------------------------------------------------------------------- |
| `POST /auth` (wrong credentials)  | 401                | `200` with `{"reason":"Bad credentials"}` | Response is validated with a Zod schema, so a missing `token` fails fast with a clear error |
| `DELETE /booking/:id`             | 200 or 204         | `201`                                     | Test asserts `201`, then confirms a follow-up GET returns `404`                             |
| `POST /booking` (invalid payload) | 400                | `500`                                     | Negative test asserts `500` and documents it                                                |
| `GET /ping`                       | 200                | `201`                                     | Health check asserts `201`                                                                  |

## Problem user defects (Sauce Demo)

`tests/ui/problem-user.spec.ts` documents known bugs with `test.fail()`.
These are kept separate from the regular test count.

1. All products show the same image.
2. Sorting by price does not reorder products.

## Run by app, project, tag and role

```bash
npm run test:saucedemo                    # one app (same as APP=saucedemo)
npm run test:todomvc                      # one app
npm run test:api                          # API project only
npx playwright test --grep @smoke         # by tag
npx playwright test --grep @regression    # by tag
```

Cross-platform app selection is done with `cross-env`, for example
`cross-env APP=todomvc playwright test`.

Roles (Sauce Demo only) are chosen per test or per file:

```ts
test.use({ role: 'standard' }); // 'standard' | 'problem' | 'performance_glitch'
```

With no role set, a test starts logged out. The role fixture logs in once per
role per worker and reuses the saved `storageState`.

## How to onboard a third app

Example: adding an app called `shop`. No change to `playwright.config.ts` is needed,
because projects are generated from `src/config/apps.ts`.

1. **Register the app** in `src/config/apps.ts`:
   - add `'shop'` to the `AppName` type
   - add an entry to the `apps` object with `baseUrl`, `testDir: './tests/shop'`,
     `tags` and `roles`
2. **Add config values** to `.env.example` (for example `SHOP_BASE_URL`) and read
   them in the app entry. Put any credentials in `.env` and in GitHub Secrets.
   Never commit them.
3. **Create page objects** in `src/pages/shop/`, using role, label or test-id
   locators and web-first assertions.
4. **Create a fixture** in `src/fixtures/shop.ts` that builds the page objects
   (copy `src/fixtures/todomvc.ts` as a starting point).
5. **Write tests** in `tests/shop/`. Tag each one `@smoke` or `@regression`.
6. **Add an npm script** in `package.json`:
   `"test:shop": "cross-env APP=shop playwright test"`.
7. **Verify** the app is picked up and isolated:
   `APP=shop npx playwright test --list` should show only `[shop]` and `[api]`.
8. **Add it to CI** if it needs secrets or its own schedule (see the workflow file).

If the app has a different test-id attribute, set it in the test file with
`test.use({ testIdAttribute: '...' })`. If it has login roles, copy the pattern
in `src/config/roles.ts` and `src/fixtures/index.ts`.

![Tests](https://github.com/ajaygupta2608/script-assist-qa-automation-assignment/actions/workflows/tests.yml/badge.svg)

## CI

- Pull requests run `@smoke` tests. The nightly schedule (02:00 UTC) and manual runs run everything.
- Successful full run: https://github.com/ajaygupta2608/script-assist-qa-automation-assignment/actions/runs/47643378075
- Screenshot: ![CI green](docs/ci-green.png)
- The HTML report is published as the `playwright-report` artifact. Traces and screenshots are uploaded as `test-results` on failure.
- The yellow "Test has no assertions" annotations are a false positive: assertions live in page-object methods.

## Main design decisions

- **Page objects with stable locators.** Role, label, placeholder and test-id locators only, no XPath. Assertions live inside page-object methods (for example `expectLoggedIn`), so specs read as user flows. That is also why CI shows "Test has no assertions" annotations: they are false positives.
- **Role fixture with `storageState`.** The first test that needs a role logs in, and the session is saved per role per worker (`playwright/.auth/<role>-worker<N>.json`). Later tests reuse it. Workers never share a file, so parallel runs are safe. With no role set, a test starts logged out.
- **Config-driven apps.** `src/config/apps.ts` describes each app, and `playwright.config.ts` generates one project per app. `APP=<name>` selects one. Adding an app needs no copy-paste.
- **Config from the environment.** `src/config/env.ts` fails fast with a clear message when a variable is missing. Nothing secret is committed. CI uses GitHub Secrets and Variables.
- **API layer.** A reusable `BookingClient`, a worker-scoped token fixture, Zod schemas on every response, and a `booking` fixture that cleans up in `finally`, even when a test fails.
- **No hard waits and no global timeout increases.** Web-first assertions only. The slow user test uses `test.slow()` on that single test.
- **Retries only on CI** (2). Locally 0, so flakiness stays visible.
- **Problem user.** `tests/ui/problem-user.spec.ts` uses `test.fail()` with a reason per defect, so the suite stays green while bugs stay visible. It is a bug log, kept separate from the regular test count.
- **`tests/triage/`** holds the corrected version of the flaky PR spec from Part 6. It is a review exercise and is not counted in the 8 to 10 UI tests.

## Docs

- [Flaky test triage and PR review](docs/TRIAGE.md)
- [Reliability report](docs/RELIABILITY.md)
- [AI usage](docs/AI_USAGE.md)

## What I would do with more time

- Move `testIdAttribute` into each app's config, so apps with different attributes need no per-file override.
- Make the role fixture generic per app, since it is currently written for Sauce Demo.
- Enable sharding in CI, and add Firefox and WebKit projects.
- Add visual checks for the problem-user image defect.
- Add more API negative cases (missing fields one at a time, boundary values) and contract tests.
- Publish the HTML report to GitHub Pages and add a Slack or email alert on failed nightly runs.

## What I left out

Nothing from the seven parts was skipped. Not covered in depth: cross-browser runs, accessibility checks, and sharding.
