# Instructions.md — Cahier des charges (Copilot) — App Tauri “bière froide” (MVP + mobile)

## 0) Règle de travail (obligatoire)
1. Ton premier objectif est de **générer un cahier des charges individuel par partie** (documents séparés) dans `docs/specs/` (voir §1).
2. Ensuite seulement, tu implémentes le code en suivant ces specs (avec commits logiques).
3. Chaque partie doit avoir :
   - Objectif / périmètre
   - User stories
   - UX (écrans, validations, parcours)
   - Contrats de données (types, JSON si besoin)
   - Stratégie de tests (unit + integration)
   - Critères d’acceptation
   - Risques / edge cases
4. Priorité : **stabilité, robustesse, anti-erreur utilisateur**, plutôt que “faire vite”.
5. L’app doit rester utilisable “en état d’ébriété” : grosses cibles tactiles, peu de texte, ordre logique, erreurs impossibles.

---

## 1) Livrables attendus
### 1.1 Dossiers / fichiers
- `docs/specs/` (à générer en premier) :
  - `00_overview.md`
  - `10_ux_wizard.md`
  - `20_domain_thermo_model.md`
  - `30_timer_notifications.md`
  - `40_weather_geolocation.md`
  - `50_persistence_resume.md`
  - `60_testing_quality.md`
  - `70_build_release.md`
  - `80_naming_branding.md`

- Code :
  - `src-tauri/` (Rust)
  - `src/` (frontend, TypeScript)
  - `README.md` (build + run desktop + run android)
  - `CHANGELOG.md`
  - `LICENSE`

### 1.2 MVP fonctionnel (minimum)
- Assistant en 4 étapes (wizard) :
  1) Où tu la mets ? (Frigo / Freezer / Congélateur / option “bain glace”)
  2) Contenant (Canette 33/50 ; Bouteille tailles + matériau)
  3) Température de départ (préréglages + avancé)
  4) “Tu la veux comment ?” (Frais / Très frais / Glacé + avancé)
- Calcul du temps -> écran minuterie + **notification planifiée** à l’échéance.
- Reprise après fermeture/relaunch : si une minuterie est en cours, l’app reprend l’état.
- Guard rails : impossible de mettre une cible incohérente (ex: -10°C en frigo).
- Avertissements sécurité (congélateur + bouteille verre).

### 1.3 “Nice-to-have” (après MVP, si temps)
- Température extérieure via météo (Open-Meteo) + géolocalisation.
- Actions sur notification (mobile) : “Stop” / “Snooze 2 min”.
- Calibration : retour utilisateur “trop long / trop court” -> ajuste un facteur.

---

## 2) Choix techniques (imposés)
- Tauri v2.
- Frontend : Vite + Svelte (TypeScript) OU Vite + React (TypeScript).
  - Choisir Svelte si tu veux aller vite sur UI simple.
- Back-end : Rust (logique thermo + validation).
- Plugins Tauri v2 :
  - `notification` (minuteur fiable via notif planifiée)
  - `store` (persistance)
  - `http-client` (météo) + configuration allowlist
  - `geolocation` (optionnel, mais prévu)
  - `haptics` (optionnel, vibration à la fin)

---

## 3) UX/Produit : “presque infantile” + anti-erreurs
### 3.1 Principes UI
- 1 écran = 1 question.
- 2 à 4 gros boutons max par écran.
- Jamais demander un nombre si un preset suffit.
- “Avancé” derrière un bouton discret (icône engrenage).
- Contrastes élevés + typo très lisible.
- Retour immédiat : dès qu’un choix est fait, bouton “Suivant” se déverrouille.

### 3.2 Parcours (diagramme)
```text
[Accueil]
  |
  v
(1) Lieu de refroidissement
  |-- Frigo (≈ +4°C)
  |-- Freezer (≈ -12°C)
  |-- Congélateur (≈ -18°C)
  |-- Bain glace (≈ 0°C) [optionnel]
  |
  v
(2) Contenant
  |-- Canette 33 cl
  |-- Canette 50 cl
  |-- Bouteille (taille)
        |-- 25 / 33 / 75 / 1.0 / 1.25 / 1.5 L
        |-- Matériau: verre / alu / plastique
  |
  v
(3) Température de départ
  |-- “Pièce” (22°C par défaut)
  |-- “Dehors” (météo si dispo)
  |-- “Déjà au frigo” (8°C)
  |-- Avancé: curseur -5..35
  |
  v
(4) Température cible
  |-- “Frais” (8°C)
  |-- “Très frais” (5°C)
  |-- “Glacé” (2°C)
  |-- Avancé: curseur (contraint par le mode)
  |
  v
[Résultat]
  - Temps estimé
  - Bouton “Démarrer”
  |
  v
[Minuteur]
  - gros compte à rebours
  - bouton STOP
  - bouton “+2 min” (snooze local)
  - notif planifiée à T_fin
````

### 3.3 Contraintes/validations UX (anti bêtises)

* On choisit d’abord le **mode** (frigo/freezer/etc.) pour fixer `T_env` et les limites.
* Règles :

  * Si `T_target <= T_env + 0.2°C` => “impossible dans ce mode” + suggestion (mode plus froid).
  * Si `T_target >= T_start - 0.2°C` => “déjà assez froid” + propose minuterie 0.
  * En frigo : `T_target` autorisée typiquement entre `T_env + 0.2` et `15°C` (UI).
  * En congélateur/freezer : autoriser jusqu’à `-1°C` en UI standard (éviter surgelé), le reste en “Avancé”.
* Avertissement fort :

  * Si matériau = verre ET mode = freezer/congélateur => écran warning “Risque casse/explosion si gel”.

---

## 4) Modèle thermodynamique (à implémenter tel quel)

Objectif : estimer un temps pour atteindre `T_target` en supposant un modèle “lumped” (Newton).

### 4.1 Hypothèses (MVP)

* Boisson parfaitement mélangée (température uniforme).
* Échange thermique dominé par convection externe, modélisé par un coefficient effectif `h`.
* Le récipient est inclus dans la capacité thermique totale `C_total`.
* Le modèle est une estimation : on ajoute un facteur de calibration utilisateur.

### 4.2 Formule principale (Newton)

Température au cours du temps :

* `T(t) = T_env + (T_start - T_env) * exp(-t / tau)`
* `tau = C_total / (h * A)`

Temps pour atteindre `T_target` (si `T_start > T_target > T_env`) :

* `t = -tau * ln( (T_target - T_env) / (T_start - T_env) )`

Cas limites :

* Si `(T_target - T_env) / (T_start - T_env) <= 0` => invalide (cible hors intervalle).
* Si `T_target <= T_env` => théoriquement jamais atteinte (asymptote), renvoyer “impossible”.

### 4.3 Paramètres physiques (valeurs par défaut)

#### Boisson (approximations robustes)

* Densité : `rho = 1.01 kg/L`
* Capacité thermique : `cp = 4000 J/(kg*K)` (bière/soda proche eau)

Masse boisson :

* `m_liquid = volume_liters * rho`

#### Récipient : masses & cp (approx)

* Aluminium : `cp_alu = 900 J/(kg*K)`
* Verre : `cp_glass = 840 J/(kg*K)`
* Plastique (PET) : `cp_pet = 1200 J/(kg*K)`

Masses par défaut (à stocker en table, modifiables en “Avancé”) :

* Canette 33 cl (alu) : `m_container = 0.014 kg`
* Canette 50 cl (alu) : `m_container = 0.018 kg`

Bouteilles (valeurs moyennes) :

* 25 cl (verre) : `0.150 kg`
* 33 cl (verre) : `0.180 kg`
* 75 cl (verre) : `0.500 kg`
* 1.0 L (verre) : `0.650 kg`
* 1.25 L (verre) : `0.800 kg`
* 1.5 L (PET) : `0.050 kg` (si plastique sélectionné)

Capacité thermique totale :

* `C_total = m_liquid * cp_liquid + m_container * cp_container`

#### Surface d’échange A (approximations par profil)

Stocker `A` dans la table profil (MVP, simple et stable) :

* Canette 33 cl : `A = 0.031 m^2`
* Canette 50 cl : `A = 0.042 m^2`
* Bouteille 25 cl : `A = 0.040 m^2`
* Bouteille 33 cl : `A = 0.045 m^2`
* Bouteille 75 cl : `A = 0.080 m^2`
* Bouteille 1.0 L : `A = 0.095 m^2`
* Bouteille 1.25 L : `A = 0.110 m^2`
* Bouteille 1.5 L : `A = 0.125 m^2`

#### Environnements : T_env et h effectif

Choisir des presets (avec option “air brassé”):

* Frigo : `T_env = +4°C`

  * `h = 12 W/(m^2*K)` (air froid + convection modérée)
* Freezer : `T_env = -12°C`

  * `h = 18 W/(m^2*K)`
* Congélateur : `T_env = -18°C`

  * `h = 18 W/(m^2*K)`
* Bain glace (option) : `T_env = 0°C`

  * `h = 200 W/(m^2*K)`

Calibration (très important pour la réalité) :

* `h_effective = h * k_user`
* où `k_user` est un facteur dans [0.7 .. 1.4] (UI simple : Lent / Normal / Rapide).

### 4.4 Sécurité : risque de gel

* Température de gel approximative bière standard : `T_freeze = -2°C` (valeur par défaut).
* Si mode = freezer/congélateur et matériau = verre :

  * Afficher warning fort.
* Calculer un “temps max avant gel” (marge) :

  * prendre `T_freeze_safe = T_freeze + 0.5°C`
  * si `T_env < T_freeze_safe < T_start`, calculer `t_freeze_safe` via la même formule
  * afficher : “ne pas dépasser environ t_freeze_safe”.

---

## 5) Spécification fonctionnelle — calcul / minuteur / notif

### 5.1 Contrats de données (exigés)

Définir (TS + Rust) des structures strictes :

* `CoolingMode` : `Fridge | Freezer | DeepFreezer | IceBath`
* `ContainerType` : `Can | Bottle`
* `Material` : `Aluminum | Glass | Plastic`
* `VolumePreset` : enum des volumes supportés
* `ThermoParams` : `{ rho, cp_liquid, cp_container, m_container, area, h, t_env, k_user }`
* `CoolingRequest` :

  * `mode, containerType, volume, material, t_start_c, t_target_c, k_user`
* `CoolingResult` :

  * `seconds_to_target`
  * `t_finish_unix_ms`
  * `warnings[]`
  * `debug` (optionnel en dev) : tau, C_total, hA

### 5.2 Logique d’exécution

* Le front appelle une commande Tauri (Rust) : `compute_cooling_time(request) -> result`.
* Au moment où l’utilisateur clique “Démarrer” :

  * enregistrer un `ActiveTimer` persisté :

    * `id`, `t_finish_unix_ms`, `request`, `created_at`
  * planifier une notification locale à `t_finish_unix_ms`
  * afficher l’écran minuteur (countdown)
* À l’ouverture de l’app :

  * si un `ActiveTimer` existe :

    * si `now < t_finish` => reprise minuteur
    * sinon => écran “terminé” + bouton “effacer”

---

## 6) Notifications (fiables) — exigences d’implémentation

* Utiliser le plugin Tauri Notifications.
* Exiger permission :

  * check -> request -> fallback UX si refus.
* Planification :

  * utiliser `Schedule.at(date, repeating=false, allowWhileIdle=true)` si disponible.
* Mettre un `channelId` stable “timers” (Android) et le créer au premier lancement.
* Action mobile (si implémentée) :

  * `Stop` : annule la notif + supprime `ActiveTimer`
  * `Snooze 2 min` : recalcule `t_finish` = now + 120s et replanifie

---

## 7) Température extérieure via météo (paramètre avancé)

### 7.1 Fonction “Dehors”

* Si géolocalisation accordée :

  * obtenir (lat, lon)
  * requêter Open-Meteo et extraire `current temperature`
  * proposer cette valeur comme `T_start`
* Si refus/indispo :

  * fallback “15°C” OU saisie manuelle rapide.

### 7.2 Contraintes sécurité (HTTP allowlist)

* Configurer le plugin HTTP Client avec une allowlist stricte :

  * autoriser uniquement les domaines Open-Meteo nécessaires.

---

## 8) Persistance & reprise

* Utiliser plugin Store :

  * clé `active_timer`
  * clé `user_settings` (k_user, derniers choix, mode préféré)
* Les données persistées doivent être versionnées (ex: `schema_version`) pour éviter les crashes à la mise à jour.

---

## 9) Tests & Qualité

### 9.1 Rust (unit tests)

* Tests math :

  * monotonicité : plus `h` grand => temps plus court
  * invariants : si `T_target` approche `T_env`, temps -> très grand (gérer “impossible”)
  * cas “déjà froid” => 0
* Tests de tables :

  * chaque profil a une `A>0`, masses>0, etc.

### 9.2 Frontend (tests)

* Tests composants :

  * ordre du wizard
  * validations (cible impossible)
* Tests end-to-end (optionnel MVP) :

  * simuler un timer court (10s) et vérifier l’état.

---

## 10) Build & exécution (dev)

### 10.1 Commandes attendues dans README

* Desktop dev :

```bash
pnpm install
pnpm tauri dev
```

* Android dev (si environnement configuré) :

```bash
pnpm tauri android dev
# ou
cargo tauri android dev
```

* iOS dev (optionnel) :

```bash
pnpm tauri ios dev
# ou
cargo tauri ios dev
```

### 10.2 CI (bonus)

* Lint TS, test Rust, build desktop.
* Mobile build en CI : optionnel (complexe, clés, signing).

---

## 11) Proposition de noms (dernière étape)

Tu dois proposer 20 noms, courts et mémorisables, en FR ou EN, et choisir 1 nom final.
Contraintes :

* FreshDrinkTimer

---

## 12) Plan d’implémentation (ordre imposé)

1. Générer `docs/specs/*.md` complets (tous) et vérifier cohérence.
2. Scaffold projet Tauri v2 + frontend TS.
3. Implémenter tables profils (contenants / environnements).
4. Implémenter module Rust `thermo` + tests.
5. Implémenter wizard UI + validations.
6. Implémenter timer + store + reprise.
7. Implémenter notifications planifiées + channel + permissions.
8. (Option) météo + géoloc.
9. Polissage UX “drunk-friendly”.
10. Nom final + assets minimal (icône + couleurs).

Critère final MVP :

* En 10 secondes, un utilisateur peut :

  * choisir mode + contenant + “je la veux très fraîche”
  * lancer
  * quitter l’app
  * recevoir une notification au bon moment
  * rouvrir l’app et voir l’historique/état.
