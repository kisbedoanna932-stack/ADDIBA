# Matrice de tests et de mise en production ADDIBA

Cette matrice sert à vérifier les fonctionnalités avant de les déclarer disponibles. Un contrôle statique ou une réponse HTTP 200 ne remplace pas un test de bout en bout dans le navigateur.

## 1. Tests de navigation et d'affichage

| Parcours | Test attendu | Preuve |
|---|---|---|
| Accueil | chargement sans erreur | capture + console |
| Menu mobile | ouverture, fermeture, liens | vidéo/capture |
| Pages principales | aucun lien cassé | rapport de liens |
| ZAAMARKET | pages catalogue et commandes | parcours test |
| ALTEVA | demandes et historique | parcours test |
| TURINEX | demandes, menu et espace client | parcours test |
| PWA | installation et mise à jour | test Android |

## 2. Authentification et autorisations

| Profil | Accès attendu | Test négatif |
|---|---|---|
| Visiteur | pages publiques | accès refusé aux espaces privés |
| Particulier | ses propres données | lecture des données d'autrui refusée |
| Entreprise externe en attente | statut et suivi autorisés | aucun accès avant approbation |
| Entreprise approuvée | espace de son organisation | aucune lecture d'une autre entreprise |
| Opérateur | fonctions explicitement autorisées | administration refusée |
| Administrateur | gestion déléguée | pas d'accès hors périmètre |
| Fondateur | contrôle central | actions sensibles confirmées et journalisées |

Tester également : session expirée, déconnexion, compte désactivé, rôle modifié, accès direct à une URL privée, appels API sans JWT et jeton invalide.

## 3. Assistants IA

- ADDIBA appelle uniquement la fonction prévue pour ADDIBA.
- ADDIBA FINANCE appelle uniquement la fonction prévue pour FINANCE.
- Une personne non authentifiée reçoit un refus lorsque la fonction exige une session.
- Un utilisateur ne peut pas obtenir les données d'un autre compte.
- Les messages d'erreur ne révèlent aucun secret ni détail interne sensible.
- Les limites de débit et de coût sont définies.
- Les réponses précisent les incertitudes et ne prétendent pas exécuter un paiement.
- Une action financière ou administrative reste soumise à confirmation autorisée.
- Le système fonctionne avec une réponse de secours si le fournisseur IA est indisponible.

## 4. Finance et paiements

Avant toute activation réelle :
- vérifier le statut juridique et les autorisations applicables ;
- signer un contrat avec le prestataire habilité ;
- obtenir les identifiants sandbox puis production par canal sécurisé ;
- tester succès, refus, délai dépassé, callback répété, remboursement et litige ;
- garantir l'idempotence et prévenir le double débit ;
- vérifier le ledger en partie double et le rapprochement ;
- contrôler frais, change, limites, KYC/AML et conservation des preuves ;
- effectuer un pilote limité approuvé ;
- publier la disponibilité exacte par pays et moyen de paiement.

Un paiement n'est confirmé que par la preuve de confirmation du prestataire, jamais par le seul clic du client.

## 5. Sécurité des données

- RLS active sur les tables exposées.
- Policies vérifiées pour chaque rôle et opération.
- Fonctions SECURITY DEFINER limitées et examinées.
- Privilèges EXECUTE minimaux.
- Vues protégées contre le contournement de RLS.
- Stockage privé avec autorisations et liens temporaires appropriés.
- Aucune clé secrète dans le dépôt ou le navigateur.
- Logs sans mots de passe, jetons, clés ou données financières inutiles.
- Sauvegarde et restauration testées.

## 6. Qualité et publication

Avant une fusion :
1. vérifier le diff et la branche source ;
2. lancer les tests automatiques ;
3. examiner les dépendances et vulnérabilités ;
4. tester les parcours critiques sur Android et navigateur de bureau ;
5. vérifier les politiques et migrations ;
6. documenter les risques connus ;
7. obtenir l'approbation de la fondatrice.

Après fusion approuvée :
1. déployer ;
2. vérifier l'URL publiée et le commit déployé ;
3. exécuter un test de fumée sans mouvement financier réel ;
4. vérifier les journaux ;
5. prévoir retour arrière.

## 7. Statuts autorisés dans les rapports

- **Vérifié** : test effectué et preuve consultable.
- **Présent dans le code** : code trouvé, fonctionnement réel non confirmé.
- **Partiellement vérifié** : test incomplet ou couverture limitée.
- **Non testé** : aucune preuve de fonctionnement.
- **Bloqué** : dépendance, autorisation ou information manquante.
- **Non disponible** : fonctionnalité explicitement inactive.

Ne pas employer « opérationnel », « sécurisé » ou « disponible mondialement » sans preuve correspondant au périmètre annoncé.
