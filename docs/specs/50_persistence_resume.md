# 50 — Persistence & Resume

## Objectif
Assurer la persistance de l'état de l'application (timer actif, paramètres utilisateur) et la reprise correcte après fermeture/relancement, crash, ou reboot du device.

## User Stories

| ID | En tant que… | Je veux… | Afin de… |
|----|-------------|----------|----------|
| P-01 | Utilisateur | Fermer l'app et retrouver mon timer | Ne pas perdre le suivi |
| P-02 | Utilisateur | Que mes préférences soient sauvegardées | Ne pas tout reconfigurer |
| P-03 | Développeur | Que les données persistées soient versionnées | Éviter les crashes après mise à jour |

## Plugin Store (Tauri v2)

### Clés utilisées

| Clé | Type | Description |
|-----|------|-------------|
| `active_timer` | `ActiveTimer \| null` | Timer en cours |
| `user_settings` | `UserSettings` | Préférences utilisateur |
| `schema_version` | `number` | Version du schéma de données |
| `next_notification_id` | `number` | Compteur de notification IDs |

### Schéma de données

```typescript
interface ActiveTimer {
  id: string;
  notificationId: number;
  tFinishUnixMs: number;
  request: CoolingRequest;
  secondsToTarget: number;
  warnings: Warning[];
  createdAt: number;
}

interface UserSettings {
  kUser: number;           // facteur calibration [0.7, 1.4]
  lastMode: CoolingMode | null;
  lastContainerType: ContainerType | null;
  lastVolume: number | null;
  lastMaterial: Material | null;
  preferredTarget: 'fresh' | 'very_fresh' | 'icy';
}

// Valeurs par défaut
const DEFAULT_USER_SETTINGS: UserSettings = {
  kUser: 1.0,
  lastMode: null,
  lastContainerType: null,
  lastVolume: null,
  lastMaterial: null,
  preferredTarget: 'very_fresh',
};
```

### Versionnement

```typescript
const CURRENT_SCHEMA_VERSION = 1;

async function migrateIfNeeded(store: Store) {
  const version = await store.get<number>('schema_version') ?? 0;
  
  if (version < 1) {
    // Migration v0 → v1 : initialisation
    await store.set('user_settings', DEFAULT_USER_SETTINGS);
    await store.set('schema_version', 1);
  }
  
  // Futures migrations ici (if version < 2, etc.)
  
  await store.save();
}
```

## Logique de reprise au lancement

```
1. Ouvrir le store
2. Migrer si nécessaire (schema_version)
3. Charger active_timer
4. Si active_timer existe :
   a. Si now < tFinishUnixMs :
      → Naviguer vers écran Minuteur
      → Re-planifier notification (sécurité)
   b. Si now >= tFinishUnixMs :
      → Naviguer vers écran "C'est prêt !"
5. Sinon :
   → Écran d'accueil
6. Charger user_settings pour pré-remplir le wizard
```

## Cycle de vie des données

### ActiveTimer
- **Créé** : quand l'utilisateur clique "Démarrer"
- **Modifié** : quand l'utilisateur clique "+2 min"
- **Supprimé** : quand l'utilisateur clique "STOP" ou acquitte "C'est prêt"

### UserSettings
- **Créé** : au premier lancement (migration)
- **Modifié** : à chaque démarrage de timer (sauvegarde les derniers choix) et dans les paramètres avancés (k_user)
- **Jamais supprimé** (sauf reset usine)

## Stratégie de tests

### Unit tests
- Sérialisation/désérialisation de `ActiveTimer` et `UserSettings`
- Migration v0→v1 : vérifier que les valeurs par défaut sont créées
- Reprise : timer non expiré → état correct
- Reprise : timer expiré → état "terminé"
- Timer absent → état accueil

### Integration tests
- Créer un timer, simuler fermeture, vérifier reprise
- Modifier user_settings, recharger, vérifier persistance

## Critères d'acceptation
- [ ] Le timer actif survit à la fermeture et la réouverture de l'app
- [ ] Les préférences utilisateur sont restaurées au lancement
- [ ] La migration s'exécute sans erreur sur un store vide
- [ ] Un store corrompu ne crash pas l'app (fallback aux valeurs par défaut)
- [ ] Le schema_version est incrémenté à chaque changement de structure

## Risques / Edge Cases
- Store corrompu → catch error, réinitialiser aux défauts, log
- Mise à jour de l'app avec structure ActiveTimer modifiée → migration
- Horloge système reculée → tFinishUnixMs dans le futur lointain → UI affiche le temps restant normalement
- Deux app instances (improbable) → pas de gestion concurrence (MVP)
