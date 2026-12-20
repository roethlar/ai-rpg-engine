# hst-43: The timeout test expects process-group signals that the runner never sends on Windows

**Severity**: MEDIUM. `node test.js`, the repository's verification entry point, fails on every Windows
machine, though the provider is sound. The README says the app runs on Windows.

**Status**: Fixed (not reviewed)

**Branch**: `master` (one finding per commit)

**Commit**: the `fix:` commit that adds this record

## Evidence

`runCodexProcess` (`codex-provider.js`) uses a process group only off Windows (`useGroup =
process.platform !== 'win32'`). On Windows it signals the child alone and has no group to wait for.
`testProcessGroup` is skipped on Windows for that reason. `testGroupWait`, beside it, was not. It
asserted `kill -4242 SIGTERM`, `kill -4242 SIGKILL` and `group gone`, and then that a group which never
exits ends the call with `PROCESS_GROUP_ALIVE`.

## Observed failure

On Windows (Node 26.12.1) the suite stopped at `testGroupWait` with "A timeout signals the group,
escalates, and settles only after the group is gone". The actual events were `child.kill SIGTERM`,
`child.kill SIGKILL`, `settled TIMEOUT`. The thirteen Codex tests after it did not run.

## Approach

On Windows the test now asserts what the runner does there: the child is signalled, then killed, and
the call settles as a transient `TIMEOUT`. The half about a group that never exits is not run on
Windows, because without a group the case cannot arise. A skip was not taken, so the runner's Windows
branch keeps a test. The assertions POSIX runs are unchanged.

## Files changed

- `test-codex-provider.mjs`: `testGroupWait`.

## Guard proof

- Without the change the suite fails on Windows at `testGroupWait`, as above.
- With the runner's escalation to `SIGKILL` removed, the Windows assertion fails: "On Windows a timeout
  signals the child alone, escalates, and settles". Restored afterwards; `codex-provider.js` is
  unchanged.

## Known gaps

- Not run on Linux or macOS in this session (none available here). The lines POSIX runs are the same
  as before.
- After this commit the suite still fails on Windows, at hst-44, which the next commit fixes.

## Reviewer comments

No reviewer. Found on 2026-12-20 by running `node test.js` on Windows before master was published to
the public mirror. hst-1's record notes that the hosting work's suite had not been run on Windows.
