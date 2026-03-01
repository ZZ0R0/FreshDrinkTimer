# Changelog

## [0.1.0] - 2026-03-01

### Added
- Wizard en 4 étapes (lieu, contenant, température départ, température cible)
- Modèle thermodynamique Newton (lumped capacitance) en Rust avec 20 tests
- Profils de contenants : canettes 33/50cl, bouteilles 25cl à 1.5L
- Environnements : frigo, freezer, congélateur, bain de glace
- Minuteur avec compte à rebours en temps réel
- Notifications (permission + envoi)
- Persistance du timer actif (reprise après fermeture)
- Sauvegarde des préférences utilisateur
- Calibration via k_user (Lent / Normal / Rapide)
- Avertissements : verre au congélateur, risque de gel
- Validations : cible impossible, déjà froid
- Température extérieure via Open-Meteo + géolocalisation
- UX "drunk-friendly" : dark mode, grosses cibles tactiles, 1 question par écran
- Bouton snooze +2 min
- 8 documents de spécifications dans docs/specs/
