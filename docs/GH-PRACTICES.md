# GitHub practices

How agents work with git and GitHub across Khoj Labs repos.

## Branches

- Never commit to `main`. Branch first, off `origin/main`. Every change to `main` goes through a PR, including one-line fixes, docs and releases, even if your account can bypass branch protection.
- Work in a git worktree, not in a shared checkout that other sessions use.
- Copy `.env.local` from the main checkout into the new worktree.
- In the worktree's `.env.local`, add an offset to every port number, so its servers don't collide with the main checkout's or another worktree's. Use 1 for the first worktree, 2 for the next, and so on (`3000` becomes `3001`).
- Never use a bare `git stash` or `git stash pop`. The stash stack is shared across worktrees. Set work aside with a WIP commit instead.
- Name branches `<type>/<short-name>`, for example `fix/gallery-router`.

## Commits

- Each commit solves one problem.
- Each commit is easy to review: either mechanical (e.g. a rename or a file move), or under 300 changed lines.
- A mechanical commit says in its message that it changes no behaviour, and the real change goes in the next commit.

## Pull requests

- One concern per PR. When getting work into main, cut one branch per concern off `origin/main` (cherry-pick the relevant commits), e.g. rename, then API, then site. An integration branch is fine for testing, but never open it as the PR.
- Before opening a PR, check its size. Over 1000 lines of new code is too big to review. Mechanical changes (renames, file moves), lockfiles, generated files (such as registry output or OpenAPI docs) and whitespace-only changes (`git diff -w`) don't count toward that limit.
- The PR description says how to review it: which commits are mechanical, where to start reading, and what to skip (lockfile bumps, generated files). It explains any large diff before the reviewer has to ask.
- If a PR is too big, split it into stacked PRs, regrouping commits so each PR is under the limit. Order and describe them for the reviewer's ease, not yours.
- A stacked PR says its base in the body ("merge #9 first"). When the base merges, GitHub moves the stacked PR onto `main`.
- A PR that changes an API, or a frontend PR that adds or changes an API call (a new request, or new handling of a response), shows it in the body as real JSON, not prose. For each endpoint, give the request (method, path, query, body) and the responses, both 2xx and 4xx. An API PR gives a before and after for each changed endpoint. A frontend PR gives the call and the responses it handles.
- Push and open PRs only when asked.

## Releases

For libraries and anything else published with a version.

- Use semver: patch for fixes, minor for backwards-compatible additions, major for breaking changes. A major bump needs a migration note in the changelog.
- A release goes through a PR like any other change. On a release branch, bump the version, update the changelog, commit `Release x.y.z` and tag it `vx.y.z` locally.
- Merge the release PR with a merge commit, not a squash, so the tagged commit stays in `main`'s history.
- After the merge, push the tag: `git push origin vx.y.z`.
