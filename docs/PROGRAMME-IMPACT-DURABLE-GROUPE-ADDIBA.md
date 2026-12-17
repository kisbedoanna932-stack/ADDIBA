# Programme d'impact durable — GROUPE ADDIBA

**Version :** 1.0 — 17 décembre 2026  
**Périmètre :** ADDIBA et ADDIBA FINANCE, deux plateformes complémentaires sous GROUPE ADDIBA.  
**Principe :** construire des solutions vérifiables aux problèmes réels, puis les améliorer continuellement. Aucune promesse de résolution « pour toujours » ne remplace la mesure, la maintenance et l'adaptation.

## 1. Mission

Identifier les problèmes rencontrés par les particuliers, les entreprises et les organisations; vérifier leurs causes avec les personnes concernées; concevoir des solutions accessibles; mesurer leurs effets; corriger ce qui ne fonctionne pas; anticiper les nouveaux besoins.

## 2. Architecture commune

- **ADDIBA :** services aux particuliers et aux entreprises, espaces professionnels, projets, marques, information et accompagnement.
- **ADDIBA FINANCE :** architecture de services financiers, comptes et portefeuilles prévus, comptabilité, rapprochement, paiements et interopérabilité à développer avec des partenaires habilités.
- **Fondations partagées :** identité et authentification communes, assistance IA, sécurité, gouvernance des données, API, accessibilité et supervision.
- Les deux plateformes gardent leurs périmètres, permissions et données sensibles séparés. Un compte commun ne doit jamais donner automatiquement accès aux données financières d'une personne ou d'une entreprise.

## 3. Problèmes à résoudre et résultats attendus

| Domaine | Problème concret | Réponse à construire | Mesure de résultat |
|---|---|---|---|
| Accès numérique | Réseau instable, appareils modestes, coût de données | Pages publiques essentielles consultables après mise en cache; synchronisation prudente au retour du réseau | Pages essentielles accessibles, taux d'échec, consommation de données |
| Paiements | Réseaux et prestataires fragmentés, erreurs et échecs | Connecteurs bancaires et Mobile Money autorisés, statuts fiables, rapprochement et gestion des litiges | Taux de réussite, délais, écarts de rapprochement, doublons |
| Entreprises | Outils dispersés et gestion manuelle | Espaces, rôles, demandes, documents, facturation et suivi | Temps gagné, erreurs évitées, activité réelle des espaces |
| Sécurité | Fraude, usurpation, accès abusifs | Moindre privilège, RLS testée, journalisation, alertes et réponse aux incidents | Incidents, temps de détection et de résolution, résultats des tests négatifs |
| Accompagnement | Difficulté à trouver une réponse fiable | IA avec sources contrôlées, limites explicites et transfert vers une personne | Réponses vérifiées, résolution au premier contact, erreurs de l'IA |
| International | Barrières de pays, devises et conformité | Déploiement pays par pays, catalogues de disponibilité, partenaires et conformité locale | Pays réellement couverts, services autorisés, coûts et délais publiés |
| Compétences et opportunités | Manque d'information et d'accompagnement | Ressources, orientation, apprentissage et mise en relation | Parcours achevés, opportunités obtenues, satisfaction |
| Nouveaux risques | Besoins et menaces qui évoluent | Veille, retours utilisateurs, audits et feuille de route révisée | Délai entre signalement, décision et amélioration |

## 4. Principes non négociables

1. Ne jamais annoncer une fonction comme disponible sans test réel et preuve.
2. Ne jamais confirmer un paiement sur la seule base d'un clic ou d'une réponse du navigateur.
3. Ne jamais exécuter de transaction réelle hors ligne.
4. Ne jamais exposer de clé secrète, mot de passe, code PIN, OTP ou donnée financière dans les journaux.
5. Séparer strictement les données et autorisations de chaque personne et entreprise.
6. Exiger une confirmation humaine et une trace d'audit pour les actions sensibles.
7. Concevoir pour les connexions lentes, les petits écrans, l'accessibilité et les coûts limités.
8. Prévoir sauvegardes, restauration, mises à jour, surveillance et procédure d'incident.
9. Éviter la dépendance à un fournisseur unique lorsque c'est techniquement et économiquement raisonnable.
10. Publier les limites et la disponibilité pays par pays, sans prétendre à une couverture mondiale non vérifiée.

## 5. Feuille de route priorisée

### P0 — Fiabilité et protection
- Refaire les tests des parcours d'inscription, connexion, expiration de session et déconnexion.
- Tester les accès positifs et négatifs pour visiteur, particulier, entreprise en attente, entreprise approuvée, opérateur, administrateur et fondatrice.
- Examiner les six fonctions SECURITY DEFINER signalées par Supabase, leurs droits EXECUTE, leurs appels et leurs contrôles internes avant toute modification.
- Décider d'une politique sûre pour la fonction `addiba_entreprise_approuvee`, actuellement exécutable par les utilisateurs authentifiés et utilisée par la politique de visibilité de l'annuaire.
- Examiner la table `addiba_internal.addiba_founder_vault_owner`, dont RLS est activée sans policy : l'accès est fermé, mais le parcours fondateur peut être indisponible.
- Traiter la protection contre les mots de passe compromis, actuellement désactivée sur le projet Supabase.
- Vérifier Storage, les journaux, les sauvegardes et la restauration.

### P1 — Expérience essentielle
- Vérifier chaque lien et menu sur téléphone.
- Tester le mode hors connexion sur les pages réellement mises en cache, puis la mise à jour au retour du réseau.
- Garder les opérations privées, la synchronisation, l'IA et les paiements dépendants du réseau.
- Mesurer les erreurs et la performance sur une connexion lente.

### P2 — Services intelligents et entreprises
- Tester de bout en bout l'authentification commune ADDIBA / ADDIBA FINANCE.
- Tester les deux assistants IA avec un compte autorisé, une session expirée et un utilisateur non autorisé.
- Ajouter des limites de débit, un suivi des coûts, une gestion des erreurs et une politique de conservation minimale.
- Vérifier que l'IA n'affirme jamais avoir lu un compte ou effectué une action qu'elle n'a pas réellement effectuée.
- Tester l'inscription, l'approbation et l'isolation des espaces d'entreprise.

### P3 — Finance et interopérabilité
- Conserver les paiements réels désactivés jusqu'à obtention des autorisations et contrats requis.
- Sélectionner les partenaires agréés par pays et par service.
- Concevoir et tester ledger en partie double, idempotence, webhooks signés, rapprochement, remboursements, litiges, limites et contrôles KYC/AML avec un prestataire habilité.
- Lancer uniquement des pilotes contrôlés et autorisés.

### P4 — Expansion
- Déployer progressivement par pays, devise et service.
- Publier des API documentées avec permissions, quotas, journalisation et versions.
- Construire des partenariats institutionnels et techniques.
- Réviser chaque trimestre les problèmes prioritaires à partir des retours et des données de résultats.

## 6. État technique observé au 17 décembre 2026

Les statuts ci-dessous sont des constats techniques, pas une certification.

### Vérifié par les outils
- Projet Supabase ADDIBA `anvbmvrsvulcikkewzrz` : état `ACTIVE_HEALTHY`.
- Les tables du schéma public retournées par l'inventaire ont RLS activée.
- Supabase Advisor ne retourne aucun problème de sécurité de sévérité critique lors du contrôle effectué.
- Deux assistants Edge Functions sont actifs : `addiba-ai-assistant` version 8 et `addiba-finance-ai-assistant` version 5; JWT requis.
- Le modèle `gpt-6-luna` est un identifiant de modèle présent dans le catalogue API consulté; sa présence dans le code ne prouve pas que la clé API et les appels fonctionnent de bout en bout.
- Le workflow de génération Android ADDIBA a réussi et a produit un artefact `ADDIBA-Android-debug`. Il s'agit d'un APK de débogage, pas d'une version de production signée.
- Le déploiement GitHub Pages de renouvellement du cache s'est terminé avec succès.

### Points à corriger ou à valider
- Supabase signale la protection contre les mots de passe compromis désactivée.
- Supabase signale six fonctions SECURITY DEFINER exécutables par `authenticated`; elles doivent être revues individuellement, sans révocation aveugle qui casserait les parcours.
- Supabase signale vingt policies avec appels Auth susceptibles d'être réévalués par ligne; optimisation à faire après tests de non-régression.
- La table interne `addiba_founder_vault_owner` a RLS activée sans policy.
- Le fonctionnement réel des deux assistants IA, des sessions partagées et de chaque parcours utilisateur reste à tester dans le navigateur avec des comptes de test.
- Les pages publiques mises en cache ne constituent pas un mode hors connexion complet.
- Les paiements et transferts réels ne sont pas déclarés actifs.
- L'APK debug doit encore faire l'objet de tests sur appareils, puis d'une configuration de signature et d'une procédure de publication si une distribution Android est souhaitée.

## 7. Règle de publication

Chaque changement doit passer par une branche dédiée, une revue du diff, des tests automatisés, des tests de parcours, puis une vérification du déploiement. Les changements de base de données et de sécurité exigent des tests de non-régression avant mise en production. Le travail préexistant doit être préservé; aucune refonte globale ne doit être fusionnée sans comparaison explicite.

## 8. Tableau de pilotage

Pour chaque problème, conserver :
- population concernée et preuve du problème;
- gravité, fréquence et coût humain/économique;
- responsable et partenaire éventuel;
- solution, dépendances et risques;
- statut : idée, en conception, en développement, en test, vérifié, bloqué ou disponible;
- indicateur de départ, cible et résultat mesuré;
- date de la dernière vérification et prochaine revue.

**Engagement de long terme :** ne pas promettre que les problèmes disparaîtront pour toujours; construire une capacité durable à les détecter, les résoudre, vérifier les résultats et s'adapter à ceux qui apparaîtront demain.
