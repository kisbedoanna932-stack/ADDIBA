# État technique vérifié — GROUPE ADDIBA
**Date de l'audit : 17 décembre 2026**  
**Dépôt de référence examiné :** `kisbedoanna932-stack/ADDIBA`  
**Branche examinée :** `main`  
**Commit de référence au début de cet audit :** `d321004718a97ef2528b88507053017436894167`

Ce document distingue les éléments présents dans le code, ceux contrôlés par les outils et ceux qui restent à tester. Il ne constitue ni une certification de sécurité, ni une homologation financière, ni une preuve que tous les parcours fonctionnent sur chaque téléphone.

## 1. Ressources de référence
- ADDIBA : https://kisbedoanna932-stack.github.io/ADDIBA/
- ADDIBA FINANCE : https://kisbedoanna932-stack.github.io/ADDIBA/finance/
- Dépôt : https://github.com/kisbedoanna932-stack/ADDIBA
- Supabase principal ADDIBA : projet `anvbmvrsvulcikkewzrz`.
- Projet Supabase Finance distinct : `rmowhbhemspyrgyonwag`.

Les noms ADDIBA et ADDIBA FINANCE désignent les deux plateformes du GROUPE ADDIBA. Le code Finance actuellement examiné se trouve dans le sous-dossier `finance/` du dépôt de référence ci-dessus.

## 2. Authentification et identité commune
**Présent dans le code :**
- Le client de l'interface Finance importe la configuration Supabase centrale d'ADDIBA.
- La page de connexion Finance utilise `signInWithPassword` via ce client central.
- Les appels de l'assistant Finance sont effectués via le client central.
- Les pages Finance consultées lisent les tables Finance via ce même client.

**Conséquence :** le parcours web examiné est conçu pour réutiliser l'authentification Supabase centrale d'ADDIBA. Cela ne prouve pas à lui seul que chaque compte et chaque scénario de connexion fonctionnent correctement sur le site publié.

**À tester avant déclaration de disponibilité :**
- même compte et même mot de passe sur les deux plateformes ;
- session conservée après actualisation et navigation entre les plateformes ;
- déconnexion propagée et session expirée ;
- utilisateur non connecté, compte désactivé et rôle modifié ;
- cloisonnement des données entre entreprises et utilisateurs.

Le projet Supabase Finance distinct possède aussi son propre système Auth et des tables liées à ses propres utilisateurs. Il ne faut pas basculer le frontend vers ce projet ni remplacer les identifiants utilisateurs sans une migration d'identité conçue et testée.

## 3. Assistants IA
**Éléments vérifiés dans le projet Supabase principal :**
- fonctions Edge `addiba-ai-assistant` et `addiba-finance-ai-assistant` présentes et actives lors de l'audit ;
- vérification JWT activée dans les métadonnées consultées ;
- clé fournisseur utilisée côté serveur, non destinée au navigateur ;
- appels au service OpenAI via Responses API ;
- limites de longueur des messages et de contexte ;
- stockage des réponses désactivé dans les requêtes examinées (`store: false`).

**Point à corriger avant montée en charge :**
- pas de quota persistant vérifié par utilisateur ;
- pas de budget journalier/mensuel persistant vérifié ;
- pas de limitation atomique commune empêchant plusieurs requêtes concurrentes de dépasser un plafond.

**Exigence de mise en œuvre :** concevoir les quotas côté serveur avec réservation atomique, décompte d'usage réel, idempotence, gestion des erreurs, limites par utilisateur et règles de budget. Ajouter des tests de concurrence, de répétition de requête, de session invalide et de dépassement de quota avant tout déploiement.

Ne jamais mettre la clé OpenAI ou une clé Supabase privilégiée dans le navigateur, le dépôt ou une capture d'écran.

## 4. Projet Supabase Finance distinct
- Une fonction `finance-api` vérifie les jetons auprès de l'Auth du projet Finance distinct ; ce mécanisme n'est pas interchangeable avec la session centrale ADDIBA.
- Son origine CORS codée en dur correspond à un ancien domaine GitHub Pages et doit être revue si cette API est un jour appelée depuis le site actuel.
- Aucun appel à cette fonction n'a été repéré dans le parcours frontend examiné.
- `finance-connect-api` utilise une clé API dédiée, vérifiée par empreinte, avec état actif, portées et limite de requêtes ; elle ne doit pas être rendue publique.
- Des tables avec RLS activée et sans policy ont été repérées dans des schémas internes. Les privilèges directs examinés ne donnaient pas accès à ces tables aux rôles navigateur. Ne pas ouvrir ces tables en ajoutant des policies permissives sans besoin fonctionnel démontré.

## 5. Sécurité SQL et base de données
Les alertes Supabase sont des points de revue, pas une preuve automatique d'exploitation :
- fonctions `SECURITY DEFINER` à examiner individuellement ;
- groupes de policies RLS multiples et alertes de performance ;
- clés étrangères sans index ;
- index signalés comme inutilisés ;
- table de test `public.test_addiba` vide et sans clé primaire au moment de l'audit.

Plusieurs fonctions sensibles examinées contrôlent déjà la session et/ou le rôle fondateur. Ne pas révoquer globalement les privilèges, supprimer des index, ajouter des policies ouvertes ou supprimer la table de test sans analyse de tous les usages et tests de non-régression.

## 6. Traçabilité des migrations — risque majeur
Les projets Supabase présentent un décalage important entre l'historique des migrations appliquées et les fichiers versionnés dans le dépôt. Les comptages observés lors de l'audit étaient :
- projet principal ADDIBA : 70 migrations appliquées ;
- projet Finance distinct : 23 migrations appliquées ;
- dépôt GitHub : seulement 3 fichiers dans `supabase/migrations/`.

Les comptages et les noms ont été revérifiés directement le 17 décembre 2026 : ADDIBA possède 70 migrations appliquées (première version `20261126191356`, dernière `20261217012628`) ; le projet Finance distinct possède 23 migrations appliquées (première version `20261209093505`, dernière `20261212225937`). Le dépôt contient exactement trois fichiers SQL de migration : `20261129013500_founder_only_project_publication.sql`, `20261129120000_restrict_private_helper_access.sql` et `20261217020000_addiba_founder_vault_owner_gate.sql`. **Aucun des trois numéros de version du dépôt ne correspond à une migration appliquée dans l'un ou l'autre projet.** Il s'agit donc d'une divergence plus importante qu'un simple historique incomplet : les fichiers SQL présents ne peuvent pas être supposés être la source des migrations actuellement appliquées. **Ne pas lancer `db push`, réinitialiser une base ou rejouer ces fichiers historiques à partir de cet état.**

Étapes nécessaires :
1. exporter les schémas des deux projets sans données ni secrets ;
2. récupérer les historiques de migration et leurs empreintes ;
3. comparer schémas, fonctions, triggers, policies, vues, extensions et permissions ;
4. établir une baseline documentée distincte pour chaque projet ;
5. restaurer les migrations manquantes dans le dépôt après revue ;
6. tester la reconstruction sur des projets de test avant toute opération sur la production.

## 7. Qualité automatisée et publication
Le workflow `.github/workflows/quality.yml` exécute actuellement :
- vérification des références HTML locales ;
- vérification que le script SQL d'audit demeure en lecture seule ;
- vérification de syntaxe JavaScript.

Ces contrôles statiques ne remplacent pas des tests d'intégration Supabase, des tests RLS multi-utilisateurs, des tests Edge Functions ni des essais manuels Android.

Les contrôles GitHub Actions et le déploiement Pages du commit de référence ont été signalés réussis dans l'audit. Un déploiement réussi prouve que le workflow de publication s'est terminé ; il ne prouve pas que chaque écran ou action fonctionne dans un navigateur réel.

## 8. Paiements et statut financier
Aucun élément consulté ne permet de déclarer que les transferts, retraits ou paiements mondiaux sont activés et autorisés en production. Les fonctions, tables ou interfaces présentes ne constituent pas à elles seules une connexion opérationnelle à un prestataire.

Avant tout mouvement réel : statut réglementaire applicable, partenaire agréé, contrats, environnement sandbox, clés sécurisées, callbacks signés, idempotence, ledger en partie double, rapprochement, remboursements, litiges, limites et pilote contrôlé.

Ne jamais annoncer une disponibilité mondiale des paiements tant que chaque pays et moyen de paiement n'a pas été vérifié et autorisé.

## 9. Plan de travail priorisé
| Priorité | Travail | Critère de sortie |
|---|---|---|
| P0 | Sauvegarde et inventaire des deux schémas Supabase | exports horodatés, sans secrets, comparaison vérifiable |
| P0 | Baseline et réconciliation des migrations | reconstruction réussie en environnement de test |
| P1 | Tests Auth et compte unique | scénarios positifs et négatifs réussis |
| P1 | Tests RLS par rôle et par entreprise | aucun accès croisé non autorisé |
| P1 | Tests d'intégration des deux assistants IA | session, erreurs, quotas et cloisonnement vérifiés |
| P1 | Quotas IA et budgets persistants | tests atomiques et concurrence réussis |
| P2 | Revue des fonctions SQL et alertes de performance | justification ou correction testée pour chaque objet |
| P2 | Tests Android/PWA et navigation réelle | preuves sur téléphone et navigateur |
| P2 | Paiements réels par pays | partenaire, autorisations, sandbox et pilote approuvés |

## 10. Ce qui n'a pas été fait pendant cet audit
- aucune modification de données, d'utilisateurs ou de tables en production ;
- aucune migration SQL appliquée ;
- aucune clé ou aucun secret modifié ;
- aucune fonction Edge déployée ;
- aucune activation de paiement ou de devise ;
- aucune fusion de cette documentation dans `main`.

Toute modification applicative ou base de données doit passer par une branche, une pull request, des tests reproductibles et une approbation avant fusion ou déploiement.
