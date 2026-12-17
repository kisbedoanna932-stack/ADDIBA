# Plan d'audit et de corrections — 17 décembre 2026

## Périmètre
- Dépôt public de référence indiqué par la fondatrice : `kisbedoanna932-stack/ADDIBA`.
- Site annoncé : `https://kisbedoanna932-stack.github.io/ADDIBA/`.
- Projet Supabase ADDIBA : `anvbmvrsvulcikkewzrz`.
- Projet Supabase FINANCE séparé : `rmowhbhemspyrgyonwag`.
- Le code Finance actuellement publié est intégré au dépôt de référence `kisbedoanna932-stack/ADDIBA`, sous `finance/`. Un ancien dépôt séparé `kisbedoannagracia-ops/ADDIBA-FINANCE` a été mentionné dans l'historique, mais ne doit pas être considéré comme la source de vérité du site courant sans nouvelle vérification.

Les identifiants ci-dessus servent à distinguer les ressources. Ne pas fusionner les dépôts ou projets sur la seule base de leur nom.

## Règles de changement
- Cette branche est isolée de `main`.
- Ne jamais pousser directement sur `main`.
- Ne pas fusionner automatiquement la pull request.
- Ne pas déployer cette branche sur le site de production.
- Ne pas modifier les données, utilisateurs, clés, secrets, fonctions ou paramètres des projets Supabase de production dans le cadre de ce lot documentaire.
- Ne pas remplacer les contributions de Jules ni réécrire des fichiers existants sans comparaison et revue.
- Toute correction de code doit avoir un test reproductible, un périmètre limité et un retour arrière.
- Les migrations SQL doivent être relues, sauvegardées et testées dans un environnement non-production avant toute application.

## Constats confirmés lors de l'audit
1. Le dépôt ADDIBA indiqué possède une branche `main` et GitHub Pages est activé.
2. Les exécutions récentes de contrôle qualité et de publication Pages ont réussi. Cela ne prouve pas que chaque parcours fonctionne dans un navigateur réel.
3. Le code de connexion utilise Supabase Auth et prévoit des redirections différentes selon le rôle et l'état de l'entreprise.
4. Les journaux Supabase consultés contiennent des réponses réussies pour l'authentification et des requêtes adressées aux fonctions IA. Cela confirme des appels serveur réussis, pas la qualité de toutes les réponses ni l'intégralité de l'interface.
5. Les fonctions IA ADDIBA et FINANCE ont été recensées sur le projet principal, avec vérification JWT activée selon les métadonnées examinées.
6. Le projet Supabase FINANCE séparé contient six devises référencées, aucune active, et aucun portefeuille, compte prestataire, adaptateur ou ordre de paiement dans les tables consultées.
7. Les paiements réels, transferts et retraits ne doivent donc pas être présentés comme actifs sur la base de cet audit.
8. Des alertes Supabase ont signalé des politiques RLS redondantes/optimisables et des fonctions SECURITY DEFINER à revoir. Une alerte n'est pas une preuve de compromission ; chaque objet doit être inspecté individuellement.
9. La documentation et les dépôts connus comportent des références croisées qui doivent être clarifiées avant toute publication ou migration.

## Priorité P0 — préserver et identifier
- Vérifier les dépôts, propriétaires, branches, workflows et sources GitHub Pages.
- Vérifier le commit réellement publié et l'URL associée.
- Comparer les versions ADDIBA et ADDIBA FINANCE sans recopier de secrets.
- Exporter les schémas et métadonnées utiles ; confirmer la stratégie de sauvegarde.
- Identifier les pull requests déjà ouvertes pour éviter les doublons.

## Priorité P1 — parcours fonctionnels
- Page d'accueil et navigation mobile.
- Inscription, connexion, déconnexion et persistance de session.
- Compte unique ADDIBA / ADDIBA FINANCE.
- Rôles fondateur, propriétaire, administrateur, opérateur, consultation et utilisateur.
- Inscription d'entreprise, approbation, refus et attente.
- Espaces fondateur et entreprise.
- Formulaires et validations.
- Navigation des marques ZAAMARKET, ALTEVA et TURINEX.
- Chargement, erreurs réseau, états vides, affichage et accessibilité.
- PWA : installation, cache, mise à jour et navigation hors ligne.

## Priorité P1 — IA
- Vérifier que chaque page appelle la bonne fonction.
- Vérifier la session JWT et le contrôle d'accès côté serveur.
- Tester réponses normales, erreurs, absence de session, quotas et indisponibilité du fournisseur.
- Vérifier que les données personnelles et financières ne sont pas transmises sans nécessité.
- Prévoir limitation de débit, contrôle des coûts, journalisation sans secrets et réponse de secours.
- Vérifier que les actions sensibles restent confirmées par une personne autorisée.

## Priorité P1 — sécurité Supabase
- Examiner chaque politique RLS et chaque table exposée.
- Vérifier les autorisations SELECT, INSERT, UPDATE et DELETE par rôle.
- Examiner les fonctions SECURITY DEFINER : propriétaire, search_path, contrôles auth.uid(), privilèges EXECUTE et objets appelés.
- Examiner vues et fonctions exposées à l'API.
- Vérifier les règles de stockage privé et les URLs signées.
- Vérifier les clés publiques côté navigateur et l'absence de clés secrètes dans Git.
- Activer la protection des mots de passe compromis si le plan et les paramètres le permettent.
- Vérifier MFA/assurance des comptes administrateurs selon les capacités disponibles.
- Tester la révocation de session, les changements de rôle et la séparation des entreprises.
- Vérifier sauvegarde et restauration.

## Priorité P2 — architecture FINANCE
- Documenter quel projet Supabase est la source de vérité pour chaque domaine.
- Établir un schéma de flux entre ADDIBA, FINANCE, IA, prestataires et journaux.
- Définir un registre de devises, pays, prestataires, contrats, licences et états d'activation.
- Définir ledger en partie double, idempotence, rapprochement, remboursements et litiges.
- Aucun mouvement d'argent réel avant autorisation, partenaire, sandbox, tests et validation réglementaire.

## Priorité P2 — ambition mondiale
- Ajouter la stratégie WORLD BUSINESS INTELLIGENCE, ONECASE, MEMORY OF SOLUTIONS et GLOBAL PAYMENTS CONNECT décrite dans `STRATEGIE-MONDIALE-GROUPE-ADDIBA.md`.
- Commencer par des sources documentées et des intégrations pays par pays.
- Ne pas simuler une surveillance universelle ou une couverture mondiale de paiements.

## Conditions d'acceptation avant fusion
- Tous les tests automatisés réussissent.
- Les parcours critiques ont des tests reproductibles.
- Les changements SQL disposent d'une revue de sécurité.
- Aucun secret, donnée personnelle réelle ou identifiant sensible n'est ajouté.
- Le diff est limité, documenté et relu.
- La fondatrice peut consulter le diff et approuver la fusion.
- Aucun déploiement de production n'est déclenché avant accord distinct.
