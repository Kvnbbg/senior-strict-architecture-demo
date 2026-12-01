# Senior Strict Architecture Demo

> Écraser le code jetable des « vibe coders » par une rigueur architecturale senior.

## Brique fonctionnelle isolée

`AsyncResource<T>` — composant React purement presentational qui consomme un modèle de données **étanche**.

### Choix architecturaux

1. **Unions discriminées** (`AsyncState<T>`) : les états invalides (data + error simultanés, retry sans erreur, etc.) sont **impossibles** à représenter.
2. **Factories typées** (`createSuccessState`, `createErrorState`…) qui verrouillent les invariants au moment de la construction.
3. **Type guards** exhaustifs — le compilateur force le handling de tous les cas.
4. **Aucune prop optionnelle ambiguë** — chaque état n’expose que ce qui a du sens.
5. **Render props** pour le chemin success → le composant reste réutilisable et sans logique métier.
6. **Tailwind** uniquement pour le styling d’état, jamais pour de la logique.

### Tests

```bash
npm test
```

Couverture : 100 % statements / functions / lines (branches ~95 %).

Tous les tests doivent passer avant tout commit.

## Structure

```
src/
  types/asyncState.ts      ← modèles étanches
  components/AsyncResource.tsx
  components/AsyncResource.test.tsx
```

## Objectif pédagogique

Montrer qu’un typage strict + des modèles étanches éliminent des classes entières de bugs avant même l’exécution, contrairement au « vibe coding » qui multiplie les `any`, les props optionnelles et les checks runtime dispersés.
