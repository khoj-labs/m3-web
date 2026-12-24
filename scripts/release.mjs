// Cuts a release: bumps the version, moves [Unreleased] in CHANGELOG.md under it, commits and tags. Never pushes.
//
//   npm run release -- patch            # or minor, major, or an exact version such as 2.3.0
//   npm run release -- patch --dry-run  # print what would happen; write nothing
//
// The pre-push hook (.githooks/pre-push) refuses a push whose package.json version has no tag; this makes both.
import { execFileSync } from 'node:child_process'
import { readFileSync, writeFileSync } from 'node:fs'

const [bump, ...flags] = process.argv.slice(2)
const DRY = flags.includes('--dry-run')
const run = (cmd, args) => execFileSync(cmd, args, { encoding: 'utf8' }).trim()
const fail = (msg) => { console.error(`✗ release: ${msg}`); process.exit(1) }

if (!bump) fail('usage: npm run release -- <patch|minor|major|x.y.z> [--dry-run]')
if (!DRY && run('git', ['status', '--porcelain'])) fail('the working tree is not clean; commit or stash first')

const current = JSON.parse(readFileSync('package.json', 'utf8')).version
const [maj, min, pat] = current.split('.').map(Number)
const next = { major: `${maj + 1}.0.0`, minor: `${maj}.${min + 1}.0`, patch: `${maj}.${min}.${pat + 1}` }[bump] ?? bump
if (!/^\d+\.\d+\.\d+$/.test(next)) fail(`"${bump}" is not patch, minor, major or x.y.z`)
if (run('git', ['tag', '-l', `v${next}`])) fail(`tag v${next} already exists`)

// CHANGELOG: [Unreleased] becomes the new release; an empty [Unreleased] with no [next] section is an error.
const log = readFileSync('CHANGELOG.md', 'utf8')
const unreleased = /## \[Unreleased\]\n([\s\S]*?)(?=\n## \[|$)/.exec(log)
if (!unreleased) fail('CHANGELOG.md has no "## [Unreleased]" section')
const notes = unreleased[1].trim()
if (!notes && !log.includes(`## [${next}]`)) fail(`CHANGELOG.md has no entries for ${next}; add them under [Unreleased]`)
const today = new Date().toLocaleDateString('en-CA') // local date as YYYY-MM-DD
const updated = notes
  ? log.replace(unreleased[0], `## [Unreleased]\n\n## [${next}] - ${today}\n${notes}\n`)
  : log

console.log(`${current} -> ${next}${DRY ? ' (dry run)' : ''}\n${notes || '(CHANGELOG already has the section)'}`)
if (DRY) process.exit(0)

writeFileSync('CHANGELOG.md', updated)
run('npm', ['version', next, '--no-git-tag-version'])
run('npm', ['run', 'check:registry'])
run('git', ['add', 'CHANGELOG.md', 'package.json', 'package-lock.json'])
run('git', ['commit', '-m', `Release ${next}`])
run('git', ['tag', '-a', `v${next}`, '-m', `m3-web ${next}`])
console.log(`✓ released v${next}. Next:
  1. git push -u origin HEAD, then open a PR for the release commit (gh pr create)
  2. merge it with a merge commit, not a squash, so the tagged commit stays in main
  3. after the merge: git push origin v${next}`)
