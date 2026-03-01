# 00 — Overview

## Objectif
Application Tauri v2 cross-platform (desktop + Android) permettant d'estimer le temps de refroidissement d'une boisson (bière, soda) et de notifier l'utilisateur lorsqu'elle a atteint la température souhaitée.

## Périmètre MVP
- Assistant (wizard) en 4 étapes : lieu → contenant → T° départ → T° cible
- Calcul thermodynamique (modèle de Newton "lumped")
- Minuteur avec notification planifiée fiable
- Persistance de l'état du minuteur (reprise après fermeture)
- Guard-rails : impossible de saisir des paramètres incohérents
- Avertissements sécurité (verre + congélateur)

## Périmètre "Nice-to-have"
- Température extérieure via Open-Meteo + géolocalisation
- Actions sur notification mobile (Stop / Snooze)
- Calibration par retour utilisateur

## Pile technique
| Couche | Choix |
|--------|-------|
| Shell | Tauri v2 |
| Frontend | Vite + Svelte 5 (TypeScript) |
| Backend | Rust (logique thermo + validation) |
| Persistance | `@tauri-apps/plugin-store` |
| Notifications | `@tauri-apps/plugin-notification` |
| HTTP | `@tauri-apps/plugin-http` (Open-Meteo) |
| Géoloc | `@tauri-apps/plugin-geolocation` |
| Haptics | `@tauri-apps/plugin-haptics` |

## Architecture haut niveau
```
┌──────────────────────────────────┐
│  Frontend (Svelte + TS)          │
│  Wizard ─ Timer ─ Settings       │
└──────────┬───────────────────────┘
           │ invoke() / events
┌──────────▼───────────────────────┐
│  Tauri Commands (Rust)           │
│  compute_cooling_time()          │
│  start_timer() / cancel_timer()  │
│  get_active_timer()              │
└──────────┬───────────────────────┘
           │
┌──────────▼───────────────────────┐
│  Modules Rust                    │
│  thermo:: ─ profiles:: ─ store:: │
└──────────────────────────────────┘
```

## Contraintes clé
- UX "drunk-friendly" : grosses cibles tactiles, minimum de texte, 1 question par écran
- Stabilité > vitesse de dev
- Notification doit arriver même si l'app est fermée
- Reprise d'état obligatoire au relancement

## Nom de l'application
**FreshDrinkTimer**
