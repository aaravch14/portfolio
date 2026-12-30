# Web development workflow

Use GitHub for version control and Vercel for web deployments. Explain important decisions in plain language so I can learn from each change.

## Start a task

1. Read the README and relevant project instructions. Inspect the current branch, working tree and recent changes. Preserve unrelated edits.
2. Confirm which repository, Vercel project, root directory and production branch belong together. Keep separate projects in separate repositories. For a new project, set up its GitHub repository and connect the correct Vercel project when deployment is requested.
3. Follow the existing framework, package manager and lockfile. Check available scripts before choosing commands. For a new feature, identify what a visitor should be able to do when it works.

## Protect credentials and personal data

- Keep API tokens, private keys and database credentials on the server. Use ignored local environment files for development and Vercel environment variables for deployments. Scope secrets separately for Preview and Production.
- Before staging, check that Git ignores local environment files, private key files, dependency folders and local Vercel configuration. Check tracked files too. Ignore rules do not protect files already tracked.
- Document required variable names with empty examples. Never include real values in browser code, public environment variables, Git history, screenshots, logs, AI traces or chat.
- If a secret is exposed, stop publishing the affected change, report the location without the value, and arrange revocation or rotation. Deleting the line alone leaves the credential usable.

## Implement and test

- Keep changes focused. Validate server inputs and handle slow or unavailable services. Use mock data for tests that would send email, write to production or incur charges.
- Run relevant tests and the existing build and lint scripts when available. Check changed pages on mobile and desktop, including keyboard navigation, readable contrast and error states.
- Review the diff. Stage only intended paths. Run `git diff --cached --check` and inspect the staged changes for accidental credentials before committing.

## Publish and verify

- Use descriptive commits and follow the repository's branch and review conventions. When publishing is requested, push the tested commit to the intended GitHub branch. Avoid force pushes.
- Check the Vercel deployment associated with that commit. Test a preview before production when available. After an environment change, redeploy the affected environment.
- Confirm the intended live URL serves the change and test the affected feature. If a release fails, inspect sanitized logs, identify the failed step and preserve the last working release.
- Report what changed, which checks passed, what remains unverified and the relevant GitHub and deployment links. Distinguish local tests, successful deployment and verified live behavior.

## Portfolio specifics

- Repository: https://github.com/aaravch14/portfolio
- Production: https://portfolio-iota-pied-79.vercel.app/
- Vercel deploys the repository root from `main`. GitHub Pages serves the static version. Verify server functions on Vercel.
- Use Node.js 22 or newer. Run `npm ci` on a fresh checkout and `node --test` for the test suite. There is no separate frontend build script.
- Keep the portrait, themes, contact form and compact About Me cards functional. Test the contact form with mocks unless a live submission is explicitly requested.
- For chat changes, check `api/chat.js`, `lib/retrieve.js` and `lib/projects.js`. Preserve read-only public GitHub access and LangSmith input/output redaction.
- Smoke-test Aarav AI with “Where does Aarav study?” and “Show GitHub projects”. Check the education source and repository links. Verify trace delivery separately in LangSmith under `portfolio-chatbox-longsmith` → Local → Aarav AI.
