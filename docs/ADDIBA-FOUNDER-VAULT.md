# ADDIBA FOUNDER VAULT — spécification de conception

> Statut : conception uniquement. Ce document ne constitue ni un compte de paiement, ni un portefeuille actif, ni une autorisation de recevoir ou de conserver des fonds.

## 1. Objectif

Créer dans ADDIBA FINANCE un espace privé permettant à la fondatrice de suivre les sommes qui lui sont personnellement dues et les paiements qui lui sont légalement destinés, avec une séparation stricte des fonds personnels, des fonds de GROUPE ADDIBA et des fonds des entreprises clientes.

Nom fonctionnel : **ADDIBA FOUNDER VAULT**.

## 2. Principes non négociables

- Accès accordé uniquement à une identité de fondatrice vérifiée, via une autorisation contrôlée côté serveur.
- Aucun autre utilisateur, entreprise membre, opérateur ou administrateur ne peut consulter, initier un retrait ou modifier le bénéficiaire de ce compartiment.
- Les rôles techniques ne peuvent pas s'auto-attribuer le rôle de fondatrice.
- Authentification forte et réauthentification pour changement de bénéficiaire, ajout de compte de retrait, retrait et changement de paramètres critiques.
- Journal d'audit append-only : acteur, action, date, appareil/session, résultat et identifiant de transaction du prestataire.
- Aucun PIN, mot de passe, OTP, clé API ou donnée de carte stocké en clair.
- Pas de faux solde : les soldes affichés doivent provenir de relevés/événements confirmés et rapprochés du prestataire ou du registre autorisé.
- Aucune collecte de données privées d'autres entreprises ou personnes sans base légale et autorisation.
- Pas de mélange des fonds personnels avec ceux du Groupe, des clients, des entreprises membres ou des partenaires.

## 3. Périmètre des fonds

Le compartiment peut suivre uniquement les montants dont la fondatrice est bénéficiaire légitime et dont la nature est documentée, par exemple :
- rémunération ou honoraires dus personnellement ;
- remboursement de frais personnels justifiés ;
- dividendes ou distributions légalement décidés et payables ;
- commissions contractuelles dues à titre personnel ;
- dons ou transferts personnels licites ;
- autres paiements dont le bénéficiaire final est explicitement la fondatrice.

Les revenus de vente, abonnements, dépôts de clients, fonds de règlement marchand, capital, subventions affectées et revenus appartenant à GROUPE ADDIBA ou à une entreprise restent sur les comptes correspondants. Ils ne sont pas redirigés vers le coffre personnel par défaut. Toute rémunération ou distribution doit être correctement autorisée, documentée, comptabilisée et traitée fiscalement.

## 4. Expérience fonctionnelle cible

### Vue d'ensemble
- montant disponible confirmé, montants en attente et montants bloqués ;
- ventilation par devise et par prestataire ;
- frais, taux de change, date de valeur et montant net ;
- statut de vérification de chaque compte de réception ;
- alertes de paiement, rejet, remboursement, litige ou activité inhabituelle.

### Réception
- coordonnées de réception propres à chaque prestataire et pays ;
- liens de paiement et QR uniquement lorsqu'un prestataire autorisé les fournit ;
- référence unique et motif du paiement ;
- statut explicite : créé, en attente, confirmé, échoué, remboursé, contesté ;
- rapprochement entre notification prestataire et écriture comptable ;
- aucun crédit sur la seule base d'une capture d'écran ou d'une notification client non vérifiée.

### Sorties
- retraits uniquement vers des comptes préalablement vérifiés au nom de la bénéficiaire ;
- plafonds, délais de sécurité, contrôles anti-fraude et réauthentification ;
- double contrôle ou délai de sécurité pour opérations exceptionnelles si exigé par le partenaire ;
- historique des demandes et reçus.

### Rapports
- relevé exportable ;
- justificatifs et pièces attachées ;
- ventilation personnel / Groupe / entreprises ;
- suivi des commissions, rémunérations et distributions ;
- piste d'audit consultable par la fondatrice et les personnes légalement habilitées selon leurs droits.

## 5. Connectivité mondiale — architecture, pas promesse de disponibilité

Concevoir un routeur multi-prestataires avec adaptateurs séparés, activés pays par pays après vérification des contrats, API, frais, devises, licences et règles locales.

Familles à évaluer :
- Mobile Money et portefeuilles locaux ;
- virements bancaires domestiques et transfrontaliers ;
- cartes et acquéreurs de paiement ;
- portefeuilles électroniques et liens de paiement ;
- QR, paiements instantanés et rails nationaux ;
- paiements par agents ou espèces uniquement via partenaires autorisés.

Le routeur doit sélectionner uniquement un prestataire contracté et disponible pour le pays, la devise, le type de bénéficiaire et la transaction concernés. Prévoir idempotence, vérification de signature des webhooks, prévention du double crédit, rapprochement, gestion des remboursements et litiges. Ne jamais annoncer « tous les moyens de paiement du monde » comme disponibles avant preuve contractuelle et tests.

## 6. Burkina Faso / UEMOA — première étape d'étude

- Vérifier les textes et registres BCEAO à jour, le statut de chaque établissement et les conditions d'accès.
- Étudier PI-SPI et les établissements participants comme voie potentielle ; ADDIBA ne doit pas se présenter comme participant direct sans admission/contrat confirmé.
- Examiner les options Mobile Money et bancaires via des prestataires agréés et contrats adaptés.
- Faire valider le modèle juridique, la propriété des fonds, les obligations KYC/AML, fiscales, de protection des données et de conservation des fonds par des professionnels compétents.

## 7. Modèle d'autorisation minimal

Entités conceptuelles :
- `vault_owner` : identité vérifiée de la bénéficiaire et statut.
- `vault_accounts` : comptes externes du prestataire, propriétaire légal, pays, devise, statut de vérification.
- `vault_payment_intents` : intention de paiement et référence unique.
- `vault_transactions` : écritures confirmées, devise, montant brut, frais, net, statut, prestataire.
- `vault_payout_destinations` : destinations de retrait vérifiées.
- `vault_audit_events` : journal immuable des actions.
- `provider_webhook_events` : événements signés, dédupliqués et rapprochés.

Toutes les tables doivent avoir RLS activée et des politiques deny-by-default. L'identité fondatrice doit être déterminée côté serveur à partir d'une attribution vérifiée, jamais à partir d'un champ modifiable par le navigateur. Les secrets prestataires restent dans un gestionnaire de secrets côté serveur. Les fonctions de paiement doivent appliquer idempotence, limites, validation de signature et journalisation.

## 8. Sécurité et conformité avant toute activation

1. Confirmer l'identité et le bénéficiaire légal.
2. Déterminer si les fonds sont personnels, rémunération, dividendes ou fonds d'entreprise.
3. Obtenir l'avis juridique/comptable requis et identifier les autorisations/partenaires nécessaires.
4. Contracter avec chaque prestataire et confirmer les pays et devises supportés.
5. Concevoir puis auditer les politiques RLS, les fonctions serveur et la séparation des rôles.
6. Tester en sandbox : succès, échec, doublon, délai, remboursement, litige, webhook falsifié, compte bloqué et reprise.
7. Réaliser rapprochement indépendant et audit de sécurité.
8. Activer progressivement, avec plafonds bas et surveillance, après validation formelle.

## 9. Hors périmètre tant que les étapes précédentes ne sont pas achevées

- réception ou conservation effective d'argent ;
- émission de monnaie électronique ou tenue de comptes de paiement pour des tiers ;
- transfert, retrait, conversion ou encaissement réel ;
- affichage d'un solde prétendument disponible ;
- promesse de couverture universelle ou de disponibilité mondiale ;
- redirection des revenus du Groupe ou des clients vers un compte personnel.

## 10. Critères d'acceptation

- Une personne non fondatrice ne peut ni voir les données du coffre ni appeler ses opérations via API.
- Un administrateur technique ne peut pas changer le bénéficiaire sans procédure contrôlée et auditée.
- Les fonds du Groupe et des clients sont techniquement et comptablement séparés.
- Un webhook rejoué ou falsifié ne crée aucun crédit supplémentaire.
- Chaque montant affiché est traçable à une preuve prestataire et à une écriture rapprochée.
- Les frais, conversions, délais, pays non supportés et statuts sont transparents.
- Aucun moyen de paiement n'est marqué actif sans contrat, configuration, tests et validation réglementaire.
