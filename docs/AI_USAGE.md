# AI usage

## Tools used

I used Claude (chat) for planning the framework, explaining the assignment, drafting
page objects, fixtures, the CI workflow and the docs. I reviewed, ran and edited
everything before committing, and I can explain every line.

## Where the AI output was wrong or weak

The first Playwright config the AI gave me did not account for the template that
`npm init playwright` had already generated. The leftover `chromium` project kept
running my tests without a `baseURL`, so 4 tests failed with confusing errors. I caught
it because `npm run test` showed `[chromium]` labels I had never configured. I read the
config, deleted the template project and re-ran to confirm the labels were gone.
A second example: the AI suggested `APP=todomvc npx playwright test`, which fails in
PowerShell. I switched to `cross-env` and checked it on my machine.

## Where it saved real time

Writing the role fixture (log in once per role per worker with `storageState`) and the Zod
schemas would have taken me much longer to design from scratch. I verified the result by
running the suite with `--repeat-each=5 --workers=4` (135 runs, all passed), by checking that
`playwright/.auth` held one session file per role per worker, and by confirming that tests
reuse the session without touching the login form.
