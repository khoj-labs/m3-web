// Cuts a release from the current branch: picks the bump from the branch type, moves
// each component's [Unreleased] changelog entries under the new version, writes the
// version and commits "Release x.y.z" (one component) or "Release backend 0.1.1, frontend 1.3.0".
// Never tags and never pushes: CI tags main after the PR merges.
//
//   node scripts/release.mjs [patch|minor|major|x.y.z] [--dry-run]
//
// No argument: the branch type decides. fix/ = patch, feat/ = minor, major/ = major;
// chore/, docs/, refactor/, test/ = no release. An explicit argument overrides the branch.
// Every component whose [Unreleased] has entries gets the bump; the others are left alone.
// This file is identical in every Khoj Labs repo except for the CONFIG block.
import { execFileSync } from 'node:child_process'
import { readFileSync, writeFileSync } from 'node:fs'
import { posix } from 'node:path'

// ---- CONFIG: the only part that differs between repos ----
// One entry per independently released component. A single-repo project has one component
// with dir '.' and tagPrefix 'v'; a monorepo uses e.g. dir 'backend', tagPrefix 'backend/v'.
const CONFIG = {
  components: [
    {
      name: 'm3-web',
      dir: '.',
      versionFile: 'package.json', // relative to dir: 'package.json' (JSON "version") or a plain one-line file
      changelog: 'CHANGELOG.md', // relative to dir
      tagPrefix: 'v',
      extraFiles: ['package-lock.json'], // relative to dir; also staged in the release commit
      preCommit: ['npm', 'run', 'check:registry'], // run in dir after writing the version, before committing; null for none
    },
  ],
}
// ---- end CONFIG ----

const BASE = 'origin/main'
const BUMPS = { fix: 'patch', feat: 'minor', major: 'major' }
const NO_RELEASE = ['chore', 'docs', 'refactor', 'test']
const SINGLE = CONFIG.components.length === 1

const args = process.argv.slice(2)
const DRY = args.includes('--dry-run')
const explicit = args.find((a) => !a.startsWith('--'))
const run = (cmd, a, cwd) => execFileSync(cmd, a, { encoding: 'utf8', cwd, stdio: ['ignore', 'pipe', 'pipe'] }).trim()
const fail = (msg) => { console.error(`x release: ${msg}`); process.exit(1) }
const rel = (c, f) => posix.normalize(posix.join(c.dir, f)) // path from the repo root
const readVersion = (c, text) => (c.versionFile.endsWith('.json') ? JSON.parse(text).version : text.trim())
const isVer = (v) => /^\d+\.\d+\.\d+$/.test(v)

// 1. Which bump?
let bump = explicit
if (!bump) {
  let branch = ''
  try { branch = run('git', ['branch', '--show-current']) } catch { /* not a repo */ }
  const type = branch.split('/')[0]
  if (NO_RELEASE.includes(type) && branch.includes('/')) {
    console.log(`no release for ${type}/ branches`)
    process.exit(0)
  }
  bump = branch.includes('/') ? BUMPS[type] : undefined
  if (!bump) {
    fail(`cannot pick a bump from branch "${branch || '(detached HEAD)'}". Name branches <type>/<short-name>: fix/ (patch), feat/ (minor), major/ (major), or chore/, docs/, refactor/, test/ (no release). Or pass patch, minor, major or x.y.z.`)
  }
}

// 2. Preconditions
if (run('git', ['status', '--porcelain'])) fail('the working tree is not clean; commit your work first')
try { run('git', ['fetch', '--quiet', 'origin', 'main']) } catch { /* offline: use the local origin/main */ }

const mergeBase = run('git', ['merge-base', 'HEAD', BASE])
const subjects = run('git', ['log', '--format=%s', `${mergeBase}..HEAD`]).split('\n')
const existing = subjects.find((s) => /^Release (\d+\.\d+\.\d+|\w[\w-]* \d+\.\d+\.\d+(, \w[\w-]* \d+\.\d+\.\d+)*)$/.test(s))
if (existing) {
  fail(`this branch already has a release commit ("${existing}"). After a rebase, drop that commit and rerun.`)
}

const changed = run('git', ['diff', '--name-only', `${mergeBase}..HEAD`]).split('\n').filter(Boolean)
const today = new Date().toLocaleDateString('en-CA') // local date, YYYY-MM-DD

// 3. Per component: its Unreleased notes and its base version (from origin/main, not the working tree).
const releases = []
for (const c of CONFIG.components) {
  const log = readFileSync(rel(c, c.changelog), 'utf8')
  const unreleased = /## \[Unreleased\]\n([\s\S]*?)(?=\n## \[|$)/.exec(log)
  if (!unreleased) fail(`${rel(c, c.changelog)} has no "## [Unreleased]" section`)
  const notes = unreleased[1].trim()
  if (!notes) {
    if (!SINGLE && changed.some((f) => f.startsWith(`${c.dir}/`))) {
      console.warn(`! release: this branch changes ${c.dir}/ but ${rel(c, c.changelog)} has nothing under ## [Unreleased]; add an entry if it is user-visible. Skipping ${c.name}.`)
    }
    continue
  }

  let baseText
  try { baseText = run('git', ['show', `${BASE}:${rel(c, c.versionFile)}`]) } catch {
    // The version file is not on origin/main yet (the PR that introduces it): use the working tree.
    baseText = readFileSync(rel(c, c.versionFile), 'utf8')
  }
  const current = readVersion(c, baseText)
  if (!isVer(current)) fail(`${BASE}:${rel(c, c.versionFile)} has version "${current}", not x.y.z`)
  const [maj, min, pat] = current.split('.').map(Number)
  const next = { major: `${maj + 1}.0.0`, minor: `${maj}.${min + 1}.0`, patch: `${maj}.${min}.${pat + 1}` }[bump] ?? bump
  if (!isVer(next)) fail(`"${bump}" is not patch, minor, major or x.y.z`)
  const cmp = next.split('.').map(Number).reduce((d, n, i) => d || n - [maj, min, pat][i], 0)
  if (cmp <= 0) fail(`${c.name}: ${next} is not newer than ${current} on ${BASE}`)
  if (run('git', ['tag', '-l', `${c.tagPrefix}${next}`])) fail(`tag ${c.tagPrefix}${next} already exists`)
  releases.push({ c, log, unreleased, notes, current, next })
}
if (!releases.length) fail('no component has entries under ## [Unreleased]; describe the change in a CHANGELOG.md first')

for (const { c, current, next, notes } of releases) {
  console.log(`${c.name}: ${current} -> ${next} (${explicit ? `argument ${explicit}` : `from branch, ${bump}`})${DRY ? ' [dry run]' : ''}\n${notes}\n`)
}
if (DRY) process.exit(0)

// 4. Write, check, commit. No tag: CI tags main after the merge.
const toStage = []
for (const { c, log, unreleased, notes, next } of releases) {
  writeFileSync(rel(c, c.changelog), log.replace(unreleased[0], `## [Unreleased]\n\n## [${next}] - ${today}\n${notes}\n`))
  if (c.versionFile === 'package.json') run('npm', ['version', next, '--no-git-tag-version', '--allow-same-version'], c.dir)
  else writeFileSync(rel(c, c.versionFile), `${next}\n`)
  if (c.preCommit) run(c.preCommit[0], c.preCommit.slice(1), c.dir)
  toStage.push(rel(c, c.changelog), rel(c, c.versionFile), ...c.extraFiles.map((f) => rel(c, f)))
}
const message = SINGLE ? `Release ${releases[0].next}` : `Release ${releases.map((r) => `${r.c.name} ${r.next}`).join(', ')}`
run('git', ['add', ...toStage])
run('git', ['commit', '-m', message])
console.log(`${message.toLowerCase()}. Push the branch and open the PR; CI tags ${releases.map((r) => r.c.tagPrefix + r.next).join(', ')} when it merges (do not tag locally).`)
