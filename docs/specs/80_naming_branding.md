# 80 — Naming & Branding

## Objectif
Définir le nom, l'identité visuelle minimale (couleurs, icône) et le branding de l'application.

## Nom final
**FreshDrinkTimer** (imposé par le cahier des charges)

## Identité visuelle

### Palette de couleurs
| Rôle | Couleur | Hex |
|------|---------|-----|
| Primaire (froid) | Bleu glacé | `#2196F3` |
| Primaire sombre | Bleu profond | `#1565C0` |
| Accent (action) | Orange chaud | `#FF9800` |
| Succès | Vert | `#4CAF50` |
| Danger | Rouge | `#F44336` |
| Fond | Gris très foncé | `#1a1a2e` |
| Fond carte | Gris foncé | `#16213e` |
| Texte principal | Blanc | `#FFFFFF` |
| Texte secondaire | Gris clair | `#B0BEC5` |

### Thème
- **Dark mode par défaut** (économie batterie OLED, lisibilité en soirée)
- Contrastes élevés (WCAG AA minimum)
- Pas de light mode en MVP

### Typographie
- Police système (sans-serif) pour la performance
- Tailles :
  - Titre d'étape : 24-28px, bold
  - Boutons principaux : 18-20px, semi-bold
  - Texte info : 14-16px
  - Timer : 64-80px, bold, monospace

### Icône app
- Concept : un thermomètre stylisé avec un flocon de neige / goutte froide
- Couleurs : bleu glacé sur fond sombre
- Format : PNG 512×512 (Android), 1024×1024 (iOS), ICO (Windows), PNG (Linux)
- SVG source pour redimensionnement

### Boutons
- Border-radius : 16px (arrondi "friendly")
- Taille minimum : 56×56px (cible tactile mobile)
- Padding : 16px
- Ombre légère pour le relief
- État hover/press : luminosité +10% ou scale 0.97

## Critères d'acceptation
- [ ] Nom affiché : "FreshDrinkTimer"
- [ ] Palette de couleurs cohérente appliquée
- [ ] Contraste suffisant pour lisibilité
- [ ] Cibles tactiles ≥ 48×48dp
- [ ] Icône présente pour desktop et mobile

## Assets à créer
1. Icône app (SVG → PNG multiples tailles)
2. Splash screen (optionnel mobile)
3. Favicon (web view)
