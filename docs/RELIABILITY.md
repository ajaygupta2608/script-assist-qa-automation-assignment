# Reliability report

Command: `npx playwright test --repeat-each=5 --workers=4`

## Result

- Total runs: 135 (27 tests x 5 repeats, 4 workers, 5.9 minutes)
- Passed: 135
- Failed or flaky: none

The two `problem-user` tests are marked `test.fail()`, so they appear with a cross
in the list but count as passed, because they fail as expected.

## What failed or was flaky

Nothing failed and no test needed a retry. Retries are 0 locally, so a flaky test
would have shown up as a failure.

## Root cause

Not applicable. Since nothing failed, I list the risks I designed against below.

## What I changed

No change was needed after the run.

## Risks designed against

- No `waitForTimeout`: waits are web-first assertions that retry until a condition is true.
- Every API test creates its own booking and cleans up in `finally`, so repeated and
  parallel runs cannot collide, even though the service resets and sleeps.
- Each worker logs in once per role and writes its own `storageState` file
  (`<role>-worker<N>.json`), so workers never overwrite each other.
- UI tests are independent: no shared state and no required order.
- The slow-user test uses `test.slow()` on one test, not a global timeout increase.
- Unique test data (random names) means repeated runs never rely on data left by earlier runs.
- Retries are 0 locally so flakiness stays visible, and 2 on CI.

## Residual risks

- Restful-Booker and Sauce Demo are shared public services. They can be slow or asleep,
  so an occasional timeout is possible. CI retries (2) cover that.
- Running 4 workers against the public API is close to what the service handles well.
  If rate limits appear, lower `--workers` for the API project.
