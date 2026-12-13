# hst-42: The malformed-cache guarantee went beyond what the code did (Codex's T6)

**Severity**: LOW (as raised by the reviewer). It needs cache corruption or an outside edit; alone it does not expose a tool.

**Status**: Fixed (not re-reviewed)

**Branch**: `master` (one finding per commit)

**Commit**: the `fix:` commit that adds this record

## Evidence

hst-34 normalised any JSON object with an object-valued `signed_payload`. A cache that lost its signature,
or whose times became invalid, kept the same fingerprint, although 0.165.0 rejects such a cache
(`cloud-config/src/cache.rs`: `CloudConfigBundleCacheFile` requires `signature`, and `DateTime<Utc>`
times). The record nonetheless said malformed data was compared byte for byte. The fixture used
synthetic times and a simplified bundle, and its only malformed case was invalid JSON.

## Approach

Before normalising, the cache is checked against the shape 0.165.0 requires:
- a string `signature`;
- an integer `version`;
- RFC 3339 `cached_at` and `expires_at`;
- string-or-null identity fields;
- a `bundle` with `config_toml` and `requirements_toml`, each holding `enterprise_managed` fragments
  with string `id`, `name` and `contents`.

Anything else is compared byte for byte. The tests now use a cache shaped as the CLI writes it
(`cloudCache`: RFC 3339 times with microseconds, a base64 signature, fragments). A change to a lost
signature, or to an invalid time, during a call is `CONFIG_CHANGED`.

## Files changed

- `codex-provider.js`: `isCloudCacheShape` and `cloudBundleDigest`.
- `test-codex-provider.mjs`: the hst-34 cases rewritten on `cloudCache`, plus the lost-signature and
  invalid-time cases.

## Guard proof

With the structure check reduced to "an object-valued `signed_payload`", the test fails: "Missing
expected rejection: A cache that lost its signature during the call is a change". Restored, the suite
passes.

## Reviewer comments

Reviewer: codex / gpt-6.3-astra / max: `codereview` fifth confirmation, read-only, over `bb74e2a..6e15952`, 2026-12-13, dispatched by the orchestrating session at the owner's request for a review on that model; citations pinned to `rust-v0.165.0`. It ran neither the suite nor `codex`. Its remedy was adopted, with realistic fixture fields.
