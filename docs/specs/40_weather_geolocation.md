# 40 — Weather & Geolocation

## Objectif
Permettre à l'application de proposer la température extérieure réelle comme température de départ de la boisson, en utilisant la géolocalisation du device et l'API Open-Meteo.

## User Stories

| ID | En tant que… | Je veux… | Afin de… |
|----|-------------|----------|----------|
| G-01 | Utilisateur | Que l'app propose la T° extérieure actuelle | Ne pas avoir à la deviner |
| G-02 | Utilisateur | Que ça marche même sans GPS | Avoir un fallback raisonnable |
| G-03 | Utilisateur | Que mes données de localisation ne soient pas stockées | Respecter ma vie privée |

## Flux

```
Utilisateur clique "Dehors" (étape 3 du wizard)
  │
  ├─ Géoloc autorisée ?
  │   ├─ OUI → obtenir (lat, lon)
  │   │         │
  │   │         ├─ Requête Open-Meteo → T° actuelle
  │   │         │   ├─ Succès → afficher T° comme preset
  │   │         │   └─ Échec réseau → fallback 15°C + message
  │   │         │
  │   └─ NON → fallback 15°C + message discret
  │
  └─ Pas de géoloc dispo → fallback 15°C
```

## API Open-Meteo

### Endpoint
```
GET https://api.open-meteo.com/v1/forecast?latitude={lat}&longitude={lon}&current=temperature_2m
```

### Réponse (extrait)
```json
{
  "current": {
    "temperature_2m": 18.5
  }
}
```

### Configuration HTTP Allowlist (Tauri)
Dans `tauri.conf.json` :
```json
{
  "plugins": {
    "http": {
      "scope": [
        { "url": "https://api.open-meteo.com/**" }
      ]
    }
  }
}
```

## Géolocalisation

### Permissions
1. Vérifier `checkPermissions()`
2. Si non → `requestPermissions({ type: "coarseLocation" })` (précision fine non nécessaire)
3. Si refusé → fallback silencieux

### Appel
```typescript
const position = await getCurrentPosition();
const { latitude, longitude } = position.coords;
```

## Contrat de données

```typescript
interface WeatherResult {
  temperatureC: number;
  source: 'gps' | 'fallback';
  timestamp: number;
}
```

## Cache
- Mettre en cache la dernière T° météo pendant 15 minutes (éviter requêtes inutiles)
- Stocker dans le state frontend (pas persisté)

## Vie privée
- Les coordonnées GPS ne sont jamais persistées
- Elles ne sont envoyées qu'à Open-Meteo (API gratuite, sans clé)
- Aucune donnée personnelle n'est collectée

## Stratégie de tests

### Unit tests
- Parser la réponse Open-Meteo → extraire la température
- Fallback si réponse invalide → 15°C
- Fallback si erreur réseau → 15°C

### Integration tests (mocks)
- Mock géoloc + mock HTTP → vérifier le flux complet
- Géoloc refusée → vérifier fallback sans erreur

## Critères d'acceptation
- [ ] Le bouton "Dehors" déclenche la géolocalisation si autorisée
- [ ] La température affichée vient d'Open-Meteo avec une précision au degré
- [ ] En cas d'échec, le fallback 15°C est utilisé sans erreur visible
- [ ] L'allowlist HTTP n'autorise que les domaines Open-Meteo
- [ ] Aucune coordonnée GPS n'est persistée

## Risques / Edge Cases
- GPS très lent → timeout de 5s, puis fallback
- Open-Meteo en panne → fallback fiable
- Utilisateur en intérieur → la T° extérieure ne correspond pas à celle de la boisson → c'est un preset parmi d'autres, pas critique
- Valeur aberrante (ex: -40°C) → clamper entre -10 et 50°C
