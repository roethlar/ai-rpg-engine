# hst-34: A routine renewal of the cloud policy cache counted as a configuration change (Codex's P3)

**Severity**: MEDIUM (as raised by the reviewer). It needs a cloud-eligible account and a renewal during the call. The target has no cached bundle today.

**Status**: Fixed (not re-reviewed)

**Branch**: `master` (one finding per commit)

**Commit**: the `fix:` commit that adds this record

## Evidence

Since hst-27 the fingerprint hashed every byte of the cloud bundle cache. 0.165.0 writes its cache as
`{ signed_payload: { version, cached_at, expires_at, chatgpt_user_id, account_id, bundle }, signature }`
(`cloud-config/src/cache.rs`). On every successful refresh it writes fresh `cached_at`, `expires_at` and
`signature` values, even for an unchanged policy (`service.rs`). The cache lasts an hour. A renewal
during a probe could fail the host check, and one during a generation could discard a reply and spend
the game's retry.

## Approach

A well-formed cache is now compared by its policy and identity: the `signed_payload` without
`cached_at` and `expires_at`, as canonical JSON (keys sorted). The `signature` sits outside the payload,
so it never counts. A file that is not that shape is compared byte for byte. An unreadable file counts
as unreadable. Becoming malformed during a call is therefore a change, and staying malformed is not.
Checks are still never stored while a bundle is cached. The per-call probe and the local file hashes are
unchanged.

## Files changed

- `codex-provider.js`: `cloudBundleDigest`, `canonicalJson`, `codexConfigFingerprint`.
- `test-codex-provider.mjs`: three changes during a generation. A renewal of the times and signature only
  keeps the reply. A different policy is `CONFIG_CHANGED`. A cache turned malformed is `CONFIG_CHANGED`.

## Guard proof

With raw-byte hashing restored, the renewal case fails: the call throws `CONFIG_CHANGED` at "A renewal
that changes only its times and signature keeps the reply". Restored, the suite passes.

## Reviewer comments

Reviewer: codex / gpt-6.2-astra / xhigh / not stated: `codereview` fourth confirmation, read-only, over `c4ecc9f..bb74e2a`, 2026-12-13 00:39:28–00:50:09 UTC, dispatched by the orchestrating session; citations pinned to `rust-v0.165.0`. It ran neither the suite nor `codex`. Its remedy was adopted: compare the bundle's policy and account identity, with explicit handling for unreadable or malformed data, and test a metadata-only renewal and a real policy change.
