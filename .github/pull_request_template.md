## What and why
<!-- The card this closes and the change in one or two sentences. -->

Spec: `docs/specs/<card-id>.md`
Preview: https://todo-pr-<n>.sm2k4.dev

## Acceptance criteria
<!-- Every AC-n from the spec: met / not met, with the evidence (test name, screenshot, command). -->
- AC-1: met - `test_ac1_...`

## How it was tested
<!-- Commands run and their result (`just lint`, `just test`, manual checks in the preview). -->

## Checklist
- [ ] Spec copied unchanged to `docs/specs/<card-id>.md`; `PRODUCT.md` updated if scope changed
- [ ] `just lint` and `just test` pass locally
- [ ] Migration added (`just migration "..."`) if models changed, and it is reversible
- [ ] `just gen-client` run if the API changed
- [ ] The change works in the PR's preview
- [ ] No secrets, `.env` files or real customer data committed
