# 70 — Build & Release

## Objectif
Documenter les commandes de build, les prérequis, et les processus de release pour desktop et mobile.

## Prérequis

### Tous
- Node.js ≥ 18
- pnpm ≥ 8
- Rust (rustup, stable)
- Tauri CLI v2 : `cargo install tauri-cli --version "^2"`

### Desktop (Linux)
```bash
sudo apt install libwebkit2gtk-4.1-dev build-essential curl wget file \
  libxdo-dev libssl-dev libayatana-appindicator3-dev librsvg2-dev
```

### Desktop (macOS)
- Xcode Command Line Tools

### Desktop (Windows)
- Visual Studio Build Tools (C++ workload)
- WebView2 (Windows 10+)

### Android
- Android Studio
- Android SDK (API 24+)
- NDK
- Variables d'environnement :
  ```bash
  export ANDROID_HOME=$HOME/Android/Sdk
  export NDK_HOME=$ANDROID_HOME/ndk/<version>
  ```
- Tauri Android init : `cargo tauri android init`

### iOS (optionnel)
- macOS + Xcode
- `cargo tauri ios init`

## Commandes de développement

```bash
# Installation des dépendances
pnpm install

# Desktop dev (hot reload frontend + backend)
pnpm tauri dev

# Android dev
pnpm tauri android dev

# iOS dev
pnpm tauri ios dev
```

## Commandes de build

```bash
# Desktop release
pnpm tauri build

# Android release (APK/AAB)
pnpm tauri android build

# iOS release
pnpm tauri ios build
```

## Structure du projet

```
FreshDrinkTimer/
├── docs/specs/          # Spécifications
├── src/                 # Frontend (Svelte + TS)
│   ├── lib/
│   │   ├── components/  # Composants Svelte
│   │   ├── stores/      # Stores Svelte
│   │   ├── types/       # Types TypeScript
│   │   └── utils/       # Utilitaires
│   ├── App.svelte       # Composant racine
│   └── main.ts          # Point d'entrée
├── src-tauri/           # Backend Rust
│   ├── src/
│   │   ├── lib.rs       # Commandes Tauri
│   │   ├── thermo.rs    # Modèle thermodynamique
│   │   ├── profiles.rs  # Tables de profils
│   │   └── main.rs      # Point d'entrée
│   ├── Cargo.toml
│   └── tauri.conf.json
├── package.json
├── vite.config.ts
├── tsconfig.json
├── README.md
├── CHANGELOG.md
└── LICENSE
```

## CI (bonus)

### GitHub Actions
```yaml
# .github/workflows/ci.yml
name: CI
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: dtolnay/rust-toolchain@stable
      - uses: pnpm/action-setup@v2
      - run: pnpm install
      - run: cd src-tauri && cargo test
      - run: cd src-tauri && cargo clippy -- -D warnings
      - run: pnpm lint
```

## Critères d'acceptation
- [ ] `pnpm install && pnpm tauri dev` fonctionne sur un poste propre
- [ ] `pnpm tauri build` produit un binaire desktop fonctionnel
- [ ] Le README contient toutes les commandes nécessaires
- [ ] Les prérequis sont documentés

## Risques
- Versions NDK/SDK Android incompatibles → fixer les versions dans le README
- Signing Android → non couvert en MVP (debug build)
- Cross-compilation mobile en CI → complexe, pas en MVP
