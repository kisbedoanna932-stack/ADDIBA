# ADDIBA — préparation de l'application mobile

ADDIBA conserve son site web GitHub Pages et prépare une application Android/iOS avec Capacitor 9.

## Architecture

- Application web existante : HTML, CSS et JavaScript.
- Compilation mobile : `npm run build:mobile` copie les pages, styles, modules, images et icônes dans `www/`.
- Conteneur natif : Capacitor 9.
- Données et authentification : projet Supabase existant.
- Identifiant d'application prévu : `bf.addiba.mobile`. Il doit rester stable après publication ; le confirmer avant la première mise en ligne sur un store.

## Générer un APK Android de test depuis GitHub

Un workflow GitHub Actions construit automatiquement un APK Android de débogage :

1. Ouvrir l'onglet **Actions** du dépôt ADDIBA.
2. Choisir **ADDIBA Android APK**.
3. Cliquer sur **Run workflow** si aucune compilation ne vient de démarrer automatiquement.
4. Attendre que toutes les étapes soient terminées avec succès.
5. Ouvrir l'exécution terminée et télécharger l'artefact **ADDIBA-Android-debug**.
6. Extraire le fichier ZIP puis installer `app-debug.apk` sur un téléphone Android en autorisant temporairement l'installation depuis cette source.

Lien direct : https://github.com/kisbedoanna932-stack/ADDIBA/actions/workflows/android-apk.yml

Cet APK est une version de test signée en mode debug. Il n'est pas destiné à Google Play. Il faudra générer un AAB de production signé avec une clé de signature conservée en sécurité, puis tester cette version avant publication.

## Installation et préparation Android sur ordinateur

Prérequis : Node.js 24 ou supérieur, Android Studio 2026.1.4 ou supérieur et Android SDK.

```bash
npm install
npm run build:mobile
npx cap add android
npx cap sync android
npx cap open android
```

Dans Android Studio, tester l'application sur plusieurs appareils et construire un Android App Bundle (.aab) signé pour Google Play.

## Préparation iOS (sur Mac)

Prérequis : macOS et Xcode 27 ou supérieur.

```bash
npm install
npm run build:mobile
npx cap add ios
npx cap sync ios
npx cap open ios
```

Dans Xcode, configurer la signature Apple, tester sur simulateur et appareil, puis archiver l'application pour App Store Connect. La compilation iOS physique et la publication nécessitent une signature et un compte Apple Developer.

## Avant toute publication

- Vérifier tous les parcours, les comptes, les permissions et les règles RLS Supabase.
- Tester les demandes, commandes, paiements et notifications dans un environnement de test.
- Ajouter les écrans et liens de confidentialité, les mentions légales et les coordonnées d'assistance.
- Préparer les fiches de confidentialité Google Play et App Store, les captures d'écran et les icônes finales.
- Tester les versions signées sur appareils réels.
- Ne jamais embarquer de clé Supabase `service_role` ou de secret serveur dans l'application.
- Ne pas considérer une demande de trajet, de livraison ou de location comme une prestation confirmée tant qu'un opérateur ne l'a pas acceptée.

## Important

Le workflow automatise la génération d'un APK Android de test. Il ne crée pas à lui seul un AAB de production signé ni un IPA publiable. Les projets natifs doivent être testés, configurés, signés et validés avant leur publication.
