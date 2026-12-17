# Fonctions IA Supabase — ADDIBA

Ce dossier conserve dans GitHub les sources des deux fonctions Edge actives sur le projet Supabase ADDIBA (`anvbmvrsvulcikkewzrz`).

- `addiba-ai-assistant/index.ts` — assistant général ADDIBA.
- `addiba-finance-ai-assistant/index.ts` — assistant ADDIBA FINANCE.

## Configuration et sécurité

- Les deux fonctions exigent un JWT utilisateur (`verify_jwt = true`) et vérifient la session côté serveur.
- La clé `OPENAI_API_KEY` doit rester dans les secrets Supabase. Elle ne doit jamais être commitée ni exposée au navigateur.
- Les appels OpenAI sont faits côté serveur via Responses API.
- L'origine CORS autorisée dans cette branche est uniquement `https://kisbedoanna932-stack.github.io`, utilisée par ADDIBA et son dossier `/finance/` sur GitHub Pages.
- Les assistants ne déclenchent aucune transaction. ADDIBA FINANCE ne doit pas annoncer de paiements réels actifs sans autorisations et partenaires requis.
- Les données financières utilisées par l'analyse dans l'espace Finance restent séparées des messages envoyés au modèle.

## Déploiement

Les fichiers de cette branche sont une copie contrôlée des fonctions actuellement déployées, avec une liste CORS nettoyée. **Ils ne sont pas déployés automatiquement depuis GitHub.** Vérifier le diff, les secrets et les tests avant tout déploiement Supabase.
