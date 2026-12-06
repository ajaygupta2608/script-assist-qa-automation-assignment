# Reliability report

Command: `npx playwright test --repeat-each=5 --workers=4`

## Result

- Total runs: <number>
- Passed: <number>
- Failed or flaky: <number, or "none">

## What failed or was flaky

<Test name, error message, how often. Write "Nothing failed" if that is true.>

## Root cause

<What you found, or "n/a".>

## What I changed

<The fix, or "no change needed".>

## Risks designed against

- No `waitForTimeout`: waits are web-first assertions that retry until a condition is true.
- Every API test creates its own booking and cleans up in `finally`, so repeated and parallel runs cannot collide.
- Each worker logs in once per role and writes its own `storageState` file, so workers never overwrite each other.
- UI tests are independent: no shared state and no required order.
- The slow-user test uses `test.slow()` on one test, not a global timeout increase.
- Retries are 0 locally so flakiness stays visible, and 2 on CI.
