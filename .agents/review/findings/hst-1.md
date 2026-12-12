# hst-1: The entry-point test's directory symlinks fail on an unprivileged Windows account

**Severity**: MEDIUM — `node test.js`, the repository's verification entry point, fails for every
change on a Windows account without the symbolic-link privilege, though the server code is sound.

**Status**: Verified (verified by Fable's review of A5, over `9b11bf8..e8a8ad0`: closed as far as Linux can show)

**Branch**: `master` (one finding per commit)

**Commit**: the `fix:` commit that adds this record

## Evidence

At reviewed SHA `9b11bf816515fb81dc2fc7435edb2bcb17a19762`, `testEntryPointGuard` creates both of
its links with `fs.symlinkSync(<dir>, <link>, 'dir')` (now `test.js:7324` and `:7344`). The README
says the app runs on Windows, macOS and Linux. On Windows a symbolic link needs
SeCreateSymbolicLinkPrivilege (elevation or Developer Mode); a directory junction does not.

## Predicted observable failure

On such an account `symlinkSync` throws EPERM at the first link, `testEntryPointGuard` rejects, and
the suite fails.

Reproduced on Linux by emulation: a preload made `fs.symlinkSync` throw EPERM for every type but
`'junction'`, as an unprivileged Windows account does. The suite then failed with
"EPERM: operation not permitted, symlink …" at `test.js:7324`.

## What

The test relied on a privilege that ordinary Windows accounts lack, for a case (a path through a
linked folder) that a junction exercises just as well.

## Approach

Both links are created as `'junction'`. POSIX ignores the type and creates the same symbolic link
as before. On Windows a junction needs no privilege, and `fs.realpathSync`, which `isEntryPoint`
uses, resolves through it. A comment at the first link says why.

## Files changed

- `test.js` — `testEntryPointGuard`: both `symlinkSync` calls use `'junction'`, with a comment.

## Guard proof

- Under the EPERM emulation: before the fix the suite fails at `test.js:7324`; after it the suite
  passes. Reverting the fix brings the failure back.
- The test still guards A0: with the old `path.resolve(argv1) === fileURLToPath(moduleUrl)`
  comparison restored inside `isEntryPoint`, it fails ("A path through a symlinked folder names the
  module"). Restored afterwards; `server.js` was left unchanged.
- Without the emulation the suite passes on Linux.

## Known gaps

Not run on Windows (none available here). In particular, the child process started through the
junction (`node <tmp>/repo-link/server.js`) has not been observed on Windows.

## Reviewer comments

Reviewer: claude / claude-fable-5-2 / effort not stated / not stated — `codereview` generation
half, read-only, over `f19013c..9b11bf8`, reviewed SHA `9b11bf816515fb81dc2fc7435edb2bcb17a19762`,
2026-12-12, dispatched by the orchestrating session; the suite was not run by the reviewer. Verdict:
acceptable with changes. Suggested `'junction'` or a skip on EPERM; `'junction'` was taken because
it keeps the case covered on Windows.
