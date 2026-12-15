# One task at a time

The issue owns scope. The pull request owns evidence. Keep one task in build and one in review. A new agent session should only need the issue, the base revision, and the affected paths.

## Builder

1. Use a clean worktree from the latest main for each issue. Check the base SHA and local changes. Leave other worktrees untouched.
2. Reproduce the problem, add a failing example, then make the smallest change that meets acceptance. Keep teaching content and UI text separate.
3. Use Node 24. Run `npm ci` then `npm run verify`. Check the resulting diff, including the tracked benzene bundle. Run `npm run qa:setup` once and `npm run qa:browser` for browser evidence. On a fresh runner setup is required after cleanup of .tmp.
4. Include evidence for the changed flow. The standard browser check covers the hub and Organic Paths only. For memorisation also run `node scripts/test-memorisation-active-blank-browser.mjs` with desktop and MEMORISATION_MOBILE_CHECK=1. Keep screenshots synthetic. Never include private links, personal data or secrets in public output.
5. Only publish with authorization. Keep the PR in draft until reviewed. Report failures and actual skips. Do not infer academic accuracy from a successful build.

## Reviewer

In a fresh read-only session inspect the linked issue and base-to-head diff. Reproduce one negative case the builder did not supply. Verify scope, student experience and tests. Report blocking defects with path, evidence and expected behavior. Distinguish unverified risks from defects. Recheck after changes.

## Owner

Check the exact revision on the phone when interaction changes. Verify touch, keyboard, scrolling and Back. CI screenshots are emulation. Record the decision on the PR. Only the owner merges. Keep one short lesson from the change.

## Private preview

Use `npm run preview:local` from the intended worktree. It serves the site files on loopback port 4173 only. A phone needs a separate trusted network path to that port. Stop the server before switching tasks. Never expose the repository root or include credentials in the preview.
