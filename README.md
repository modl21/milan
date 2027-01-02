<div align="center">

<img src="src-tauri/icons/128x128@2x.png" alt="Milan app icon" width="128" height="128" />

# Milan

**A native desktop app for [Venice.ai](https://venice.ai).**

[![License: Apache 2.0](https://img.shields.io/badge/License-Apache_2.0-blue.svg)](LICENSE)
[![Platforms: macOS | Linux | Windows](https://img.shields.io/badge/Platforms-macOS_%7C_Linux_%7C_Windows-black)](https://github.com/modl21/milan/releases)
[![Provider: Venice.ai](https://img.shields.io/badge/Provider-Venice.ai-0E1217)](https://venice.ai)
[![Releases: PGP Signed](https://img.shields.io/badge/Releases-PGP_Signed-2e7d32)](KEYS.asc)

</div>

Milan is a native desktop app built around [Venice.ai](https://venice.ai) for macOS, Linux, and Windows. Paste your Venice API key on first launch and start chatting with 450+ Venice models right away, with full local agent tools powered by [Goose](https://github.com/aaif-goose/goose).

If you also use Claude Code, Codex, Copilot, Cursor Agent, Amp, or Pi, you can connect those in **Settings > AI Providers**.

## Screenshots

<p align="center">
  <img src="docs/screenshots/welcome.png" alt="Milan first launch welcome screen" width="85%" />
</p>

<p align="center">
  <img src="docs/screenshots/venice-gate.png" alt="Connect Venice.ai API key screen" width="48%" />
  &nbsp;
  <img src="docs/screenshots/providers.png" alt="AI Providers settings with Venice.ai connected" width="48%" />
</p>

## What you get

- **Venice.ai out of the box:** One API key field on first launch. Milan pulls your available Venice models automatically.
- **Native desktop app:** Built with Tauri 2 and React 19 for macOS (Apple Silicon), Linux, and Windows so it stays fast and light on your machine.
- **Local agents and tools:** Backed by the upstream Goose runtime (`goose serve`) so agents can work directly with your files, repos, and skills.
- **Private and verifiable:** Analytics are off by default, licensed under Apache 2.0, with PGP signed release checksums and built in updates from this repo.

## Install

Download the installer for your platform from [**Releases**](https://github.com/modl21/milan/releases):

### macOS (Apple Silicon)

1. Download `Milan_<version>_darwin-aarch64.dmg`, open it, and drag **Milan.app** into `/Applications`.
2. Milan is not notarized through Apple's Developer Program, so macOS Gatekeeper will block it until you clear quarantine:

```bash
xattr -cr /Applications/Milan.app
```

Or open **System Settings > Privacy & Security** and click **Open Anyway**.

### Linux (x86_64)

- **AppImage:** Download `Milan_<version>_linux-x86_64.AppImage`, make it executable (`chmod +x`), and run it.
- **Debian / Ubuntu:** Download `Milan_<version>_linux-x86_64.deb` and install with `sudo apt install ./Milan_<version>_linux-x86_64.deb`.

### Windows (x86_64)

Download and run `Milan_<version>_windows-x86_64-setup.exe`. Because the installer is unsigned, Windows SmartScreen may ask you to click **More info > Run anyway**.

Once installed, open Milan and paste your Venice API key. If you do not have one yet, you can create an account at [venice.ai](https://venice.ai).

## Verify releases (PGP)

Every release includes `SHA256SUMS` and a detached signature `SHA256SUMS.asc` signed with the Milan Releases Ed25519 key:

- **Fingerprint:** `7DD6E6D90F3F1DBA6C441F35437B1F2EBD0DE191`
- **Public key:** [`KEYS.asc`](KEYS.asc)

```bash
curl -fsSL https://raw.githubusercontent.com/modl21/milan/main/KEYS.asc | gpg --import
gpg --verify SHA256SUMS.asc SHA256SUMS
shasum -a 256 --ignore-missing -c SHA256SUMS
```

## Build from source

Milan uses [Hermit](https://cashapp.github.io/hermit/) and [`just`](https://github.com/casey/just) for the pinned Node, pnpm, Rust, and Goose toolchain.

```bash
git clone https://github.com/modl21/milan.git
cd milan
just setup
just dev
```

To package a release bundle with the Goose sidecar:

```bash
just bundle
```

To use a local Goose binary instead of the pinned checkout, set `GOOSE_BIN=/path/to/goose` before running `just dev` or `just stage-sidecar`.

### Commands

| Command | What it does |
| --- | --- |
| `just setup` | Install pnpm deps, build the vendored SDK, and prepare the Goose backend |
| `just dev` | Run Milan in Tauri dev mode |
| `just check` | Run Biome, design system, i18n, contract, and TypeScript checks |
| `just test` | Run the frontend test suite |
| `just tauri-check` | Typecheck the Rust and Tauri shell |
| `just clippy` | Run Rust Clippy |
| `just bundle` | Stage the Goose sidecar and run `pnpm tauri build` |

## Contributing

Maintained in the open by [modl21](https://github.com/modl21). Issues and PRs are welcome.

For security issues, see [SECURITY.md](SECURITY.md) instead of opening a public issue.

## Attribution and license

Milan is a fork of [Berd](https://github.com/block/berd) by Block, licensed under the [Apache License 2.0](LICENSE).
