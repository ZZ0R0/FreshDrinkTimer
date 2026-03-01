# 10 — UX Wizard

## Objectif
Définir le parcours utilisateur du wizard en 4 étapes, les écrans, les validations et les parcours alternatifs. L'UX doit être utilisable "en état d'ébriété" : grosses cibles, peu de texte, erreurs impossibles.

## User Stories

| ID | En tant que… | Je veux… | Afin de… |
|----|-------------|----------|----------|
| W-01 | Utilisateur | Choisir le lieu de refroidissement en un tap | Passer vite à l'étape suivante |
| W-02 | Utilisateur | Choisir le contenant parmi des presets visuels | Ne pas avoir à mesurer ma bouteille |
| W-03 | Utilisateur | Avoir un preset "température pièce" par défaut | Ne pas réfléchir à la T° de départ |
| W-04 | Utilisateur | Choisir "Très frais" et lancer le timer | Obtenir ma bière à bonne température |
| W-05 | Utilisateur | Voir un avertissement si je mets du verre au congélateur | Éviter un accident |
| W-06 | Utilisateur | Revenir en arrière dans le wizard | Corriger un choix |
| W-07 | Utilisateur | Accéder aux paramètres avancés si nécessaire | Affiner les valeurs |

## Écrans

### Écran 0 — Accueil / Reprise
- Si un timer actif existe → redirection automatique vers l'écran Minuteur
- Sinon → bouton unique "C'est parti !" → lance le wizard

### Écran 1 — Lieu de refroidissement
- Question : "Où tu la mets ?"
- 3-4 gros boutons :
  - 🧊 **Frigo** (≈ 4°C)
  - ❄️ **Freezer** (≈ -12°C)
  - 🥶 **Congélateur** (≈ -18°C)
  - 🧊 **Bain de glace** (≈ 0°C) — optionnel
- Sélection → surlignage immédiat + bouton "Suivant" activé
- Bouton retour : N/A (première étape)

### Écran 2 — Contenant
- Question : "C'est quoi ?"
- Section "Canettes" :
  - **33 cl** | **50 cl** (alu implicite)
- Section "Bouteilles" :
  - Taille : **25** / **33** / **75** / **100** / **125** / **150** cl
  - Matériau : **Verre** / **Alu** / **Plastique** (sélection secondaire, défaut = verre)
- ⚠️ Si matériau = verre ET mode = freezer ou congélateur → affichage immédiat d'un avertissement :
  > "Attention : risque de casse/explosion si la bouteille gèle !"
- Bouton retour vers étape 1

### Écran 3 — Température de départ
- Question : "Elle est à quelle température ?"
- Presets (gros boutons) :
  - **🏠 Pièce** (22°C)
  - **☀️ Dehors** (T° météo si dispo, sinon 15°C)
  - **❄️ Déjà au frigo** (8°C)
- Bouton discret ⚙️ "Avancé" → curseur -5°C à 40°C
- Bouton retour vers étape 2

### Écran 4 — Température cible
- Question : "Tu la veux comment ?"
- Presets :
  - **Frais** (8°C)
  - **Très frais** (5°C)
  - **Glacé** (2°C)
- Bouton discret ⚙️ "Avancé" → curseur contraint par le mode
- Validations (voir §3.3 des instructions) :
  - Si `T_target >= T_start - 0.2` → "Déjà assez froid !" + propose minuteur 0
  - Si `T_target <= T_env + 0.2` → "Impossible dans ce mode" + suggestion mode plus froid
- Bouton retour vers étape 3

### Écran 5 — Résultat
- Affichage du temps estimé (gros chiffre : "≈ 45 min")
- Warnings éventuels (gel, verre…)
- Bouton **"Démarrer !"** (très gros, vert)
- Bouton retour vers étape 4

### Écran 6 — Minuteur (voir spec 30)

## Validations UX

| Règle | Condition | Action |
|-------|-----------|--------|
| Cible impossible | `T_target <= T_env + 0.2` | Message + suggestion mode plus froid |
| Déjà froid | `T_target >= T_start - 0.2` | Message "Déjà assez froid" |
| Verre + gel | matériau=verre AND mode∈{freezer,congélateur} | Warning fort (non bloquant) |
| Cible frigo | mode=frigo | `T_target` entre `T_env+0.2` et 15°C en standard |
| Cible congélateur | mode∈{freezer,congélateur} | Jusqu'à -1°C en standard, au-delà en avancé |

## Contrats de données (Frontend)

```typescript
type WizardStep = 'mode' | 'container' | 'temperature' | 'target' | 'result';

interface WizardState {
  step: WizardStep;
  mode: CoolingMode | null;
  containerType: ContainerType | null;
  volume: number | null;          // en litres
  material: Material | null;
  tStartC: number | null;
  tTargetC: number | null;
  kUser: number;                  // défaut 1.0
}
```

## Navigation
- Linéaire : 1 → 2 → 3 → 4 → Résultat
- Retour arrière possible à chaque étape
- Pas de skip d'étape possible
- Les choix précédents sont conservés au retour

## Critères d'acceptation
- [ ] Chaque étape affiche exactement 1 question
- [ ] Maximum 4 boutons principaux par étape
- [ ] Le bouton "Suivant" est désactivé tant qu'aucun choix n'est fait
- [ ] Les validations affichent des messages clairs en français
- [ ] L'avertissement verre+congélateur est affiché dès la sélection
- [ ] Le curseur avancé est masqué par défaut
- [ ] Le bouton retour fonctionne à chaque étape (sauf la première)
- [ ] Les cibles tactiles font au minimum 48×48dp (mobile)

## Risques / Edge Cases
- Utilisateur change le mode au retour → la cible peut devenir invalide → revalider
- Météo indisponible → fallback 15°C silencieux
- Volume 1.5L + plastique seulement (pas de verre 1.5L usuel) → pas bloquant
