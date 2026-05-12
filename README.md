# FreshDrinkTimer 🍺❄️

**Un minuteur qui te dit quand ta boisson est froide.** App Tauri v2 cross-platform
(desktop + mobile) : un assistant en 4 étapes, un modèle thermodynamique (loi de
refroidissement de Newton), des notifications même app fermée, et une UX volontairement
simple — grosses cibles tactiles, peu de texte, dark mode.

[![App](https://img.shields.io/badge/Tauri%20v2-Rust%20%2B%20TypeScript-24C8DB)]()
[![Platforms](https://img.shields.io/badge/platforms-desktop%20%C2%B7%20Android-informational)]()
[![Model](https://img.shields.io/badge/model-Newton's%20law%20of%20cooling-blue)]()
[![License](https://img.shields.io/badge/license-MIT-green)](LICENSE)

<!-- TODO: capture / GIF du wizard + du minuteur -->
<!-- ![wizard](docs/img/wizard.png) -->

```mermaid
flowchart LR
    subgraph Wizard["Assistant — 4 étapes"]
        S1["lieu<br/>(→ météo Open-Meteo + géoloc)"] --> S2["contenant<br/>(verre / canette / bouteille…)"]
        S2 --> S3["T° de départ"] --> S4["T° cible"]
    end
    Wizard --> GUARD["validation<br/>paramètres cohérents + alerte verre+congélateur"]
    GUARD --> MODEL["modèle thermo (Rust)<br/>lumped capacitance — loi de Newton<br/>→ durée estimée"]
    MODEL --> TIMER["minuteur persistant<br/>survit à la fermeture de l'app"]
    TIMER --> NOTIF["notification 'c'est prêt'<br/>même app fermée"]
```

## Fonctionnalités

- **Wizard en 4 étapes** : lieu → contenant → T° départ → T° cible
- **Modèle thermodynamique** : calcul basé sur la loi de Newton (lumped capacitance)
- **Minuteur avec notifications** : notification quand c'est prêt, même si l'app est fermée
- **Reprise d'état** : le timer survit à la fermeture de l'app
- **Anti-bêtises** : impossible de configurer des paramètres incohérents
- **Avertissements sécurité** : alerte verre + congélateur
- **Météo** : température extérieure via Open-Meteo + géolocalisation
- **UX "drunk-friendly"** : grosses cibles tactiles, peu de texte, dark mode

## Prérequis

- [Node.js](https://nodejs.org/) ≥ 18
- [pnpm](https://pnpm.io/) ≥ 8
- [Rust](https://rustup.rs/) (stable)
- Tauri CLI v2 : `cargo install tauri-cli --version "^2"`

### Linux
```bash
sudo apt install libwebkit2gtk-4.1-dev build-essential curl wget file \
  libxdo-dev libssl-dev libayatana-appindicator3-dev librsvg2-dev
```

### Android (optionnel)
- Android Studio + SDK (API 24+) + NDK
- `export ANDROID_HOME=$HOME/Android/Sdk`
- `cargo tauri android init`

## Installation & Développement

```bash
# Installer les dépendances
pnpm install

# Lancer en mode développement (desktop)
pnpm tauri dev

# Lancer en mode développement (Android)
pnpm tauri android dev

# Build release (desktop)
pnpm tauri build
```

## Tests

```bash
# Tests Rust (modèle thermodynamique + profils)
cd src-tauri && cargo test

# Lint Rust
cd src-tauri && cargo clippy

# Type-check frontend
pnpm check
```

## Architecture

```
FreshDrinkTimer/
├── docs/specs/          # Spécifications détaillées
├── src/                 # Frontend (Svelte 5 + TypeScript)
│   ├── lib/
│   │   ├── components/  # Composants UI (Wizard, Timer, etc.)
│   │   ├── stores/      # État global + persistance
│   │   ├── types/       # Types partagés
│   │   └── utils/       # Utilitaires (format, météo, notifs)
│   ├── App.svelte       # Composant racine
│   └── main.ts          # Point d'entrée
├── src-tauri/           # Backend Rust
│   ├── src/
│   │   ├── thermo.rs    # Modèle thermodynamique
│   │   ├── profiles.rs  # Tables de profils (contenants, environnements)
│   │   ├── lib.rs       # Commandes Tauri
│   │   └── main.rs      # Point d'entrée
│   └── tauri.conf.json  # Configuration Tauri
└── package.json
```

## Pile technique

| Couche | Technologie |
|--------|-------------|
| Shell | Tauri v2 |
| Frontend | Vite + Svelte 5 + TypeScript |
| Backend | Rust |
| Persistance | @tauri-apps/plugin-store |
| Notifications | @tauri-apps/plugin-notification |
| HTTP | @tauri-apps/plugin-http |
| Géolocalisation | @tauri-apps/plugin-geolocation |

## Licence

MIT
