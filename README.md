# FreshDrinkTimer 🍺❄️

Timer pour refroidir ta boisson à la bonne température. Une app Tauri v2 cross-platform (desktop + mobile).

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
