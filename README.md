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

## Still to add

- How to run by role and by app (Part 4)
- Steps to onboard a third app (Part 4)
- CI badge and link to a green run (Part 5)
- Design decisions and what I would do with more time (end)npm run format
