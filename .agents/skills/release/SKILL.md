---
name: release
description: >-
  Use when creating a new release tag, updating CHANGELOG.md for a version,
  or deploying the tarot application to production (tarot-prod).
---

# Tarot Release & Deploy

Release a new SemVer version (`vX.Y.Z`), tag it in git, push to `origin`, and deploy to `tarot-prod`.

## 1. Pre-flight Checks

1. Verify branch and working tree:
   ```bash
   git fetch origin --tags && git status -sb
   ```
   - Must be on `main`, synced with `origin/main`, with no unintended uncommitted changes.
2. Run local CI if not already verified on `HEAD`:
   ```bash
   make ci
   ```
   - Stop if `lint` or `test` fails.

## 2. Determine Version & Update Changelog

1. Inspect recent tags and commits since the last tag:
   ```bash
   git tag --sort=-v:refname | head -n 5
   git log $(git describe --tags --abbrev=0)..HEAD --oneline
   ```
2. Check `CHANGELOG.md` under `## [Unreleased]`:
   - Ensure all notable changes since the last tag are documented (in French, matching Keep a Changelog format).
   - Pick the next SemVer version `X.Y.Z` (ask the user if the bump level is unclear).
3. In `CHANGELOG.md`, keep `## [Unreleased]` at the top and insert `## [X.Y.Z] - YYYY-MM-DD` directly below it, wrapping the released entries.

## 3. Commit, Tag & Push

1. Commit `CHANGELOG.md` via `/commit` with subject `chore(release): vX.Y.Z`.
2. Tag the release commit:
   ```bash
   git tag vX.Y.Z
   ```
3. Push `main` and the tag:
   ```bash
   git push origin main && git push origin vX.Y.Z
   ```

## 4. Deploy to Production & Verify

1. Run the deployment over SSH:
   ```bash
   ssh tarot-prod "cd /var/www/tarot/ && git pull && make prod"
   ```
2. Verify the build and deployment succeeded:
   - Command exits with code `0`.
   - Output confirms completion of every `make prod` target:
     - `composer install --no-dev --optimize-autoloader`
     - `npm ci`
     - `composer dump-env prod`
     - `npm run build` (`tsc && vite build --mode prod` — no TypeScript or Vite errors, bundle emitted)
     - `doctrine:migrations:migrate -n`
     - `cache:clear`
   - Confirm the server is on the expected tag:
     ```bash
     ssh tarot-prod "cd /var/www/tarot/ && git describe --tags --exact-match"
     ```
3. If `git pull` or any `make prod` step fails, stop immediately and report the failing step and full error output.
