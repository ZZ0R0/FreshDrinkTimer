# 60 — Testing & Quality

## Objectif
Définir la stratégie de tests et de qualité pour garantir la fiabilité de l'application. Priorité à la robustesse plutôt qu'à la couverture exhaustive.

## Niveaux de test

### 1. Tests unitaires Rust (critique)

#### Module `thermo`
| Test | Description | Assertion |
|------|-------------|-----------|
| `test_basic_cooling` | Canette 33cl, frigo, 22→5°C | Résultat entre 30min et 120min |
| `test_monotonicity_h` | h plus grand → temps plus court | t(h=18) < t(h=12) |
| `test_monotonicity_k` | k_user plus grand → temps plus court | t(k=1.4) < t(k=0.7) |
| `test_already_cold` | T_target ≥ T_start | Erreur ou temps = 0 |
| `test_impossible_target` | T_target ≤ T_env | Erreur "impossible" |
| `test_near_env` | T_target = T_env + 0.1 | Erreur ou grand temps capé |
| `test_ice_bath_fast` | Bain de glace vs frigo | Bain de glace beaucoup plus rapide |
| `test_large_volume_slower` | 1.5L vs 33cl | 1.5L prend plus de temps |

#### Module `profiles`
| Test | Description |
|------|-------------|
| `test_all_profiles_valid` | Tous les profils ont A > 0, masse > 0, cp > 0 |
| `test_all_environments_valid` | Tous les modes ont T_env et h > 0 |

#### Module `validation`
| Test | Description |
|------|-------------|
| `test_k_user_clamped` | k_user < 0.5 → clampé à 0.5 |
| `test_volume_positive` | volume ≤ 0 → erreur |
| `test_glass_freezer_warning` | verre + congélateur → warning danger |

### 2. Tests frontend (TypeScript)

#### Wizard state
| Test | Description |
|------|-------------|
| `test_wizard_initial_state` | État initial correct |
| `test_wizard_step_progression` | Les étapes se suivent dans l'ordre |
| `test_wizard_back_navigation` | Le retour arrière conserve les choix |
| `test_validation_target_too_low` | T_target ≤ T_env → message erreur |
| `test_validation_already_cold` | T_target ≥ T_start → message adapté |

#### Timer
| Test | Description |
|------|-------------|
| `test_countdown_display` | Formatage correct mm:ss et hh:mm:ss |
| `test_timer_completion` | Timer à 0 → état "terminé" |

### 3. Tests d'intégration (optionnel MVP)
- Flux complet wizard → calcul → timer (vérifier les appels Tauri)
- Persistance : écrire → relire → état correct

## Outils

| Outil | Usage |
|-------|-------|
| `cargo test` | Tests Rust |
| `vitest` | Tests TypeScript |
| `eslint` | Lint TypeScript |
| `clippy` | Lint Rust |
| `prettier` | Formatage TS/Svelte |

## Qualité code

### Rust
- `#[deny(clippy::all)]` dans les modules critiques
- Pas de `unwrap()` dans le code de production (sauf `const` contexts)
- Tous les cas d'erreur retournent un `Result` ou un `CoolingResult` avec warnings

### TypeScript
- Mode strict activé
- Pas de `any` explicite
- Types partagés avec Rust via contrats définis dans les specs

## Critères d'acceptation
- [ ] Tous les tests Rust passent (`cargo test`)
- [ ] Lint Rust propre (`cargo clippy`)
- [ ] Tests TS passent (si implémentés)
- [ ] Pas de panic possible dans le code Rust exposé
- [ ] Les cas limites sont tous couverts par au moins un test

## Commandes

```bash
# Rust
cd src-tauri && cargo test
cd src-tauri && cargo clippy -- -D warnings

# Frontend
pnpm test        # vitest
pnpm lint        # eslint
pnpm format      # prettier
```
