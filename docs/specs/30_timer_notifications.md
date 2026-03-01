# 30 — Timer & Notifications

## Objectif
Gérer le minuteur (compte à rebours), les notifications planifiées, et les interactions utilisateur (stop, snooze). Le minuteur doit être fiable même si l'application est fermée.

## User Stories

| ID | En tant que… | Je veux… | Afin de… |
|----|-------------|----------|----------|
| N-01 | Utilisateur | Voir un compte à rebours en gros chiffres | Suivre le temps restant |
| N-02 | Utilisateur | Recevoir une notification quand c'est prêt | Ne pas oublier ma boisson |
| N-03 | Utilisateur | Pouvoir arrêter le timer | Annuler si je change d'avis |
| N-04 | Utilisateur | Ajouter 2 min (snooze) | Laisser refroidir un peu plus |
| N-05 | Utilisateur | Fermer l'app et être quand même notifié | Faire autre chose en attendant |

## Écran Minuteur

### Layout
```
┌────────────────────────┐
│     🍺 En cours…       │
│                        │
│       42:15            │ ← gros chiffres (mm:ss ou hh:mm:ss)
│                        │
│  ┌──────┐  ┌────────┐  │
│  │ STOP │  │ +2 min │  │
│  └──────┘  └────────┘  │
│                        │
│  Fin prévue : 14h32    │ ← petite ligne info
│  ⚠️ Ne pas dépasser …  │ ← warning gel si applicable
└────────────────────────┘
```

### Comportement
- Le countdown se met à jour chaque seconde (frontend JS `setInterval`)
- Le temps de fin (`t_finish_unix_ms`) est calculé côté Rust et persisté
- Le countdown = `max(0, t_finish - now)`
- Quand countdown = 0 → écran "C'est prêt !" avec animation/vibration

### Boutons
- **STOP** : annule le timer, supprime le `ActiveTimer`, annule la notification → retour accueil
- **+2 min** : ajoute 120s à `t_finish_unix_ms`, replanifie la notification, met à jour le store

## Notifications

### Permissions
1. Au lancement : `isPermissionGranted()` 
2. Si non → `requestPermission()`
3. Si refusé → afficher un bandeau : "Les notifications sont désactivées. Vous devrez garder l'app ouverte."

### Channel (Android)
- Créer au premier lancement :
  - `id: "timers"`
  - `name: "Minuteries"`
  - `importance: High`
  - `sound: default`
  - `vibration: true`

### Planification
```typescript
// À l'appui sur "Démarrer"
await schedule({
  title: "🍺 C'est prêt !",
  body: "Ta boisson est à la bonne température !",
  schedule: { at: new Date(t_finish_unix_ms), allowWhileIdle: true },
  channelId: "timers",
  id: notificationId,  // int stable pour annulation
  actionTypeId: "TIMER_ACTIONS",  // si actions configurées
});
```

### Actions notification (nice-to-have)
```typescript
registerActionTypes([{
  id: "TIMER_ACTIONS",
  actions: [
    { id: "stop", title: "C'est bon !" },
    { id: "snooze", title: "+2 min", foreground: false },
  ]
}]);
```

### Annulation
- Sur STOP : `cancel([notificationId])`
- Sur +2 min : `cancel` puis `schedule` avec nouveau timing

## Contrats de données

```typescript
interface ActiveTimer {
  id: string;                // UUID
  notificationId: number;    // int pour la notification
  tFinishUnixMs: number;     // timestamp fin
  request: CoolingRequest;   // les paramètres du calcul
  result: CoolingResult;     // résultat (pour afficher warnings)
  createdAt: number;         // timestamp création
}
```

```rust
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ActiveTimer {
    pub id: String,
    pub notification_id: i32,
    pub t_finish_unix_ms: u64,
    pub request: CoolingRequest,
    pub seconds_to_target: f64,
    pub warnings: Vec<Warning>,
    pub created_at: u64,
}
```

## Persistance (voir aussi spec 50)
- Clé store : `active_timer`
- Sauvegardé immédiatement à la création et à chaque modification (+2 min)
- Supprimé lors du STOP ou de l'acquittement "C'est prêt"

## Logique de reprise
```
Au lancement de l'app :
  timer = store.get("active_timer")
  if timer != null:
    if now < timer.t_finish_unix_ms:
      → afficher écran Minuteur (countdown = finish - now)
      → re-planifier notif si nécessaire (Android peut les perdre au reboot)
    else:
      → afficher écran "C'est prêt !"
      → bouton "OK" → supprime timer → accueil
  else:
    → accueil normal
```

## Stratégie de tests

### Unit tests
- Timer creation : vérifier que `t_finish = now + seconds_to_target * 1000`
- Snooze : vérifier que `t_finish` augmente de 120_000ms
- Stop : vérifier que l'`ActiveTimer` est supprimé

### Integration tests
- Créer un timer court (5s), vérifier que l'état passe à "terminé"
- Fermer / rouvrir : le timer est repris correctement

## Critères d'acceptation
- [ ] Le compte à rebours s'affiche en gros et se met à jour chaque seconde
- [ ] La notification est planifiée et arrive à ±2s du temps prévu
- [ ] STOP annule le timer et la notification
- [ ] +2 min étend le timer et replanifie la notification
- [ ] Après fermeture/relancement, le timer reprend correctement
- [ ] Si le timer est expiré au relancement, l'écran "C'est prêt" s'affiche
- [ ] Si les notifications sont refusées, l'app reste fonctionnelle avec un avertissement

## Risques / Edge Cases
- Reboot du téléphone → la notification planifiée peut être perdue → re-planifier au lancement
- Horloge système changée → le countdown peut être négatif → `max(0, …)`
- Plusieurs timers ? → MVP = 1 seul timer actif à la fois
- Notification ID collision → utiliser un compteur persisté
