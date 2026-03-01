# 20 — Domain: Thermodynamic Model

## Objectif
Implémenter un module Rust `thermo` qui calcule le temps de refroidissement d'une boisson en utilisant le modèle de Newton ("lumped capacitance"). Ce module est le cœur du calcul de l'application.

## User Stories

| ID | En tant que… | Je veux… | Afin de… |
|----|-------------|----------|----------|
| T-01 | App | Calculer le temps pour atteindre T_target | Afficher le résultat à l'utilisateur |
| T-02 | App | Obtenir des warnings (gel, verre) | Prévenir l'utilisateur des risques |
| T-03 | App | Valider les entrées (T_target vs T_env) | Rejeter les cas impossibles |
| T-04 | Utilisateur avancé | Ajuster k_user | Calibrer le modèle selon son frigo |

## Formules

### Modèle de Newton (refroidissement)
```
T(t) = T_env + (T_start - T_env) × exp(-t / τ)
```

### Constante de temps τ
```
τ = C_total / (h_eff × A)
```
où :
- `C_total = m_liquid × cp_liquid + m_container × cp_container`
- `h_eff = h × k_user`
- `A` = surface d'échange du contenant

### Temps pour atteindre T_target
```
t = -τ × ln((T_target - T_env) / (T_start - T_env))
```

### Cas limites
- `(T_target - T_env) / (T_start - T_env) <= 0` → **invalide** (cible hors intervalle)
- `T_target <= T_env` → **impossible** (asymptote, jamais atteinte)  
- `T_target >= T_start` → **déjà atteint** (temps = 0)

## Paramètres physiques

### Boisson
| Paramètre | Valeur | Unité |
|-----------|--------|-------|
| Densité ρ | 1.01 | kg/L |
| Capacité thermique cp | 4000 | J/(kg·K) |

### Matériaux contenants
| Matériau | cp | Unité |
|----------|-----|-------|
| Aluminium | 900 | J/(kg·K) |
| Verre | 840 | J/(kg·K) |
| Plastique (PET) | 1200 | J/(kg·K) |

### Profils de contenants

| Profil | Volume (L) | Matériau défaut | Masse contenant (kg) | Surface A (m²) |
|--------|-----------|-----------------|----------------------|-----------------|
| Canette 33cl | 0.33 | Aluminium | 0.014 | 0.031 |
| Canette 50cl | 0.50 | Aluminium | 0.018 | 0.042 |
| Bouteille 25cl | 0.25 | Verre | 0.150 | 0.040 |
| Bouteille 33cl | 0.33 | Verre | 0.180 | 0.045 |
| Bouteille 75cl | 0.75 | Verre | 0.500 | 0.080 |
| Bouteille 1.0L | 1.00 | Verre | 0.650 | 0.095 |
| Bouteille 1.25L | 1.25 | Verre | 0.800 | 0.110 |
| Bouteille 1.5L | 1.50 | PET | 0.050 | 0.125 |

### Environnements

| Mode | T_env (°C) | h (W/(m²·K)) |
|------|-----------|---------------|
| Frigo | +4 | 12 |
| Freezer | -12 | 18 |
| Congélateur | -18 | 18 |
| Bain de glace | 0 | 200 |

### Calibration
```
h_effective = h × k_user
k_user ∈ [0.7, 1.4]
```
Presets affichés en UI : Lent (0.8) / Normal (1.0) / Rapide (1.2)

## Sécurité : risque de gel

- T_freeze bière standard = **-2°C**
- T_freeze_safe = T_freeze + 0.5 = **-1.5°C**
- Si `T_env < T_freeze_safe < T_start` :
  - Calculer `t_freeze_safe` avec la même formule
  - Warning : "Ne pas dépasser ≈ {t_freeze_safe} minutes"
- Si matériau = verre AND mode ∈ {freezer, congélateur} :
  - Warning fort : "Risque de casse/explosion"

## Contrats de données (Rust)

```rust
#[derive(Debug, Clone, Serialize, Deserialize)]
pub enum CoolingMode {
    Fridge,
    Freezer,
    DeepFreezer,
    IceBath,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub enum ContainerType {
    Can,
    Bottle,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub enum Material {
    Aluminum,
    Glass,
    Plastic,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct CoolingRequest {
    pub mode: CoolingMode,
    pub container_type: ContainerType,
    pub volume_liters: f64,
    pub material: Material,
    pub t_start_c: f64,
    pub t_target_c: f64,
    pub k_user: f64,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct CoolingResult {
    pub seconds_to_target: f64,
    pub warnings: Vec<Warning>,
    pub debug_info: Option<DebugInfo>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Warning {
    pub level: WarningLevel,
    pub message: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub enum WarningLevel {
    Info,
    Caution,
    Danger,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct DebugInfo {
    pub tau_seconds: f64,
    pub c_total: f64,
    pub h_a: f64,
    pub t_freeze_safe_seconds: Option<f64>,
}
```

## Stratégie de tests

### Unit tests (Rust)
1. **Monotonicité** : h plus grand → temps plus court (à paramètres identiques sinon)
2. **Invariant asymptotique** : T_target → T_env ⇒ temps → ∞ (retourne erreur/impossible)
3. **Cas "déjà froid"** : T_target ≥ T_start → temps = 0
4. **Cas impossible** : T_target ≤ T_env → erreur
5. **Vérification tables** : chaque profil a A > 0, masse > 0
6. **Regression** : canette 33cl, frigo, 22°C→5°C ≈ valeur connue (± 10%)
7. **k_user** : k_user=1.4 donne un temps plus court que k_user=0.7
8. **Warnings** : verre + congélateur → warning danger retourné

## Critères d'acceptation
- [ ] `compute_cooling_time()` retourne un résultat cohérent pour tous les profils
- [ ] Les cas limites sont gérés proprement (pas de panic, pas de NaN)
- [ ] Les warnings sont correctement générés
- [ ] La calibration k_user affecte le résultat de manière proportionnelle
- [ ] Tous les tests unitaires passent
- [ ] Le module est exposé comme commande Tauri

## Risques / Edge Cases
- Valeurs très proches (T_target ≈ T_env) → ln(petit nombre) → grand temps → cap à un max raisonnable (ex: 48h)
- k_user = 0 → division par zéro → borner k_user ∈ [0.5, 2.0] côté Rust
- Volume non standard → le Rust doit accepter tout volume > 0 (le frontend propose des presets)
