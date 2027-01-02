<div align="center">

<img src="src-tauri/icons/128x128@2x.png" alt="Milan app icon" width="128" height="128" />

# Milan

**A native desktop workshop for [Venice.ai](https://venice.ai).**

*Private intelligence from Venice. Crafted for your desktop.*

[![License: Apache-2.0](https://img.shields.io/badge/License-Apache_2.0-blue.svg)](LICENSE)
[![Platform: macOS Apple Silicon](https://img.shields.io/badge/macOS-Apple_Silicon-black?logo=apple)](https://github.com/modl21/milan/releases)
[![Provider: Venice.ai](https://img.shields.io/badge/Provider-Venice.ai-0E1217)](https://venice.ai)
[![Releases: PGP Signed](https://img.shields.io/badge/Releases-PGP_Signed-2e7d32)](KEYS.asc)

</div>

---

Venice gave us private, uncensored AI. **Milan** is the native desktop home built around it — fast, local-first, and Venice-first.

No custom endpoint gymnastics. Open Milan, paste your Venice API key, and get to work with full agentic capabilities right on your machine. If you already use external agent subscriptions like Claude Code or Codex, you can optionally connect those harnesses too.

## Highlights

- **Venice.ai, first-class and front-and-center:** One API key field on first launch. Milan connects directly to Venice as its primary model provider and discovers available models automatically.
- **Optional agent harnesses:** Keep using existing subscriptions or CLI harnesses (Claude Code, Codex, Copilot, Cursor Agent, Amp, Pi) alongside Venice from **Settings → AI Providers**.
- **Native speed:** Built with **Tauri 2** and **React 19** — lightweight native macOS shell, not a bloated browser tab.
- **Real local agents:** Backed by the upstream [Goose](https://github.com/aaif-goose/goose) agent runtime over ACP (`goose serve` sidecar) — work with files, projects, tools, and skills directly on your machine.
- **Open & verifiable:** 100% open source (Apache-2.0), with PGP-signed release manifests so you can verify every binary yourself.

## Install (macOS Apple Silicon)

1. Download the latest `.dmg` from [**Releases**](https://github.com/modl21/milan/releases).
2. Open the DMG and drag **Milan.app** into `/Applications`.
3. Because Milan is independent and not notarized through Apple's Developer Program, clear the quarantine attribute on first launch:

```bash
xattr -cr /Applications/Milan.app
```

*(Alternatively, open **System Settings → Privacy & Security** and click **Open Anyway**.)*

4. Launch Milan and paste your **Venice API key**. Don't have an account yet? Grab one at [venice.ai](https://venice.ai).

> **Roadmap:** Starting with native **macOS (Apple Silicon)** to keep scope tight. **Linux** and **Windows** builds are planned next.

## Verify Releases (PGP)

Every release ships with `SHA256SUMS` and a detached PGP signature `SHA256SUMS.asc`, signed locally with the Milan Releases Ed25519 key:

- **Fingerprint:** `7DD6E6D90F3F1DBA6C441F35437B1F2EBD0DE191`
- **Public key:** [`KEYS.asc`](KEYS.asc)

```bash
curl -fsSL https://raw.githubusercontent.com/modl21/milan/main/KEYS.asc | gpg --import
gpg --verify SHA256SUMS.asc SHA256SUMS
shasum -a 256 --ignore-missing -c SHA256SUMS
```

## Build from Source

Milan uses [Hermit](https://cashapp.github.io/hermit/) and [`just`](https://github.com/casey/just) to manage its pinned Node, pnpm, Rust, and Goose toolchain.

```bash
git clone https://github.com/modl21/milan.git
cd milan
just setup
just dev
```

To build a release bundle with the pinned Goose sidecar:

```bash
just bundle
```

If you want to point at a local Goose binary instead of the pinned checkout, set `GOOSE_BIN=/path/to/goose` before running `just dev` or `just stage-sidecar`.

### Useful Commands

| Command | Description |
| --- | --- |
| `just setup` | Install pnpm deps, build the vendored SDK, and prepare the pinned Goose backend |
| `just dev` | Run Milan in native Tauri dev mode |
| `just check` | Run Biome, design-system, i18n, contract, and TypeScript checks |
| `just test` | Run the frontend unit and component test suite |
| `just tauri-check` | Type-check the Rust/Tauri shell |
| `just clippy` | Run Rust Clippy with warnings denied |
| `just bundle` | Stage the Goose sidecar and run `pnpm tauri build` |

## Contributing

Milan is maintained in the open by [modl21](https://github.com/modl21). Issues and pull requests are welcome.

For security vulnerabilities, see [SECURITY.md](SECURITY.md) — never report a security issue publicly.

## Attribution & License

Milan is a fork of [Berd](https://github.com/block/berd) by Block, licensed under the [Apache License 2.0](LICENSE).
