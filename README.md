# Milan

Milan is a native desktop app for Venice.ai users working with AI agents. It is
built with Tauri 2 and React 19 and talks to the upstream Goose backend through
the ACP WebSocket served by a `goose serve` sidecar.

Venice.ai is Milan's only model provider. Connect with a Venice API key and
Milan discovers the available Venice models automatically.

Milan is a fork of [Berd](https://github.com/block/berd) by Block, licensed
under Apache-2.0.

## Getting started

```bash
just setup
just dev
```

`just setup` installs pnpm dependencies, builds the vendored `@aaif/goose-sdk`,
and prepares the Goose backend pinned by `goose-backend.lock.json` in your
platform cache directory. `just dev` reuses that stamped pinned binary and fails
if the lockfile commit no longer matches the cached build.

If you already have an upstream Goose binary you want to test, set
`GOOSE_BIN=/path/to/goose` before running `just dev`; that is an explicit local
override and bypasses the managed pinned checkout.

To bump the default Goose backend, update the lockfile in a PR:

```bash
scripts/update-goose-backend-lock.sh main # or a tag/branch/sha
just goose-sync                          # fetch/build the new pinned commit
```

## Bundling and distributions

Tauri bundles the Goose backend as an external sidecar. By default, `just bundle`
stages the pinned managed Goose binary from `goose-backend.lock.json` and then
runs `pnpm tauri build`:

```bash
just bundle
```

You can stage an explicit local binary with
`GOOSE_BIN=/path/to/goose just stage-sidecar`. Staging creates
`src-tauri/binaries/goosed-<rust-host-triple>`, matching the
`"externalBin": ["binaries/goosed"]` entry in `src-tauri/tauri.conf.json`.

The public build is self-contained and does not require private package
registries or enterprise credentials. Enterprise distributors may overlay
private agents, runtime configuration, optional companion tools, update
channels, and signing or publishing infrastructure in their own private build
orchestration.

## Optional companion CLI

Milan includes a distribution seam for bundling an optional companion CLI as an
app resource. The public app does not require a private CLI package; enterprise
distributors can provide and package their own implementation while retaining
the normal Milan build and validation flow.

## Public Agent Skills

Milan publishes portable Agent Skills under [`skills/`](skills/README.md). These
can be installed independently of the Milan app and are separate from the
contributor workflows under `.agents/skills/` and the starter skills bundled
under `distro/skills/`.

The first published skill, [`buzz-handoff`](skills/buzz-handoff/SKILL.md), brings
Buzz channel or thread context into a private agent conversation and can send an
explicitly approved reply through the public Buzz CLI.

## Adding an experiment

Experiments are user-local preferences for unstable UI or workflow behavior.
Untouched experiments follow the global auto-enable setting, which defaults on
in dev builds and off in production builds. Use
`.agents/skills/experimental-features/SKILL.md` for the current workflow,
registry contract, storage rules, Tauri guardrails, and test coverage.

## Verifying releases

Milan releases are signed with PGP (Ed25519 key fingerprint
`7DD6E6D90F3F1DBA6C441F35437B1F2EBD0DE191`). The public key is committed at
[`KEYS.asc`](KEYS.asc). Each release includes `SHA256SUMS` and a detached
signature `SHA256SUMS.asc`:

```bash
gpg --import KEYS.asc
gpg --verify SHA256SUMS.asc SHA256SUMS
shasum -a 256 --ignore-missing -c SHA256SUMS
```

## Participating

Milan is an open-source fork maintained by [modl21](https://github.com/modl21).
Issues and pull requests are welcome on GitHub.

Please also review the [Code of Conduct](CODE_OF_CONDUCT.md) and
[Security Policy](SECURITY.md). Never report a security vulnerability as a
public issue.

## Useful commands

- `just check` — Biome, design-system, i18n, contract, and type checks
- `just test` — unit and component tests
- `just tauri-check` — Rust type check with sidecars disabled
- `just clippy` — Rust lint with warnings denied
- `just bundle` — stage the pinned Goose backend and run `pnpm tauri build`
