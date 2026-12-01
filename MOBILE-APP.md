# ADDIBA — préparation de l'application mobile

ADDIBA conserve son site web GitHub Pages et prépare une application Android/iOS avec Capacitor 9.

## Architecture

- Application web existante : HTML, CSS et JavaScript.
- Compilation mobile : `npm run build:mobile` copie les pages, styles, modules, images et icônes dans `www/`.
- Conteneur natif : Capacitor 9.
- Données et authentification : projet Supabase existant.
- Identifiant d'application prévu : `bf.addiba.mobile` (à conserver une fois la première version publiée).

## Prérequis

- Node.js 24 ou supérieur.
- Android : Android Studio 2026.1.4 ou supérieur et Android SDK.
- iOS : un Mac compatible avec Xcode 27 ou supérieur. La compilation iOS nécessite macOS/Xcode.

## Installation et préparation Android

```bash
npm install
npm run build:mobile
npx cap add android
npx cap sync android
npx cap open android
```

Dans Android Studio, tester l'application sur plusieurs appareils et construire un Android App Bundle (.aab) signé pour Google Play.

## Préparation iOS (sur Mac)

```bash
npm install
npm run build:mobile
npx cap add ios
npx cap sync ios
npx cap open ios
```

Dans Xcode, configurer la signature Apple, tester sur simulateur et appareil, puis archiver l'application pour App Store Connect.

## Avant toute publication

- Vérifier tous les parcours, les comptes, les permissions et les règles RLS Supabase.
- Tester les demandes, commandes, paiements et notifications dans un environnement de test.
- Ajouter les écrans et liens de confidentialité, les mentions légales et les coordonnées d'assistance.
- Préparer les fiches de confidentialité Google Play et App Store, les captures d'écran et les icônes finales.
- Tester les versions signées sur appareils réels.
- Ne jamais embarquer de clé Supabase `service_role` ou de secret serveur dans l'application.
- Ne pas considérer une demande de trajet, de livraison ou de location comme une prestation confirmée tant qu'un opérateur ne l'a pas acceptée.

## Important

Cette configuration prépare le projet Capacitor, mais ne constitue pas encore un fichier APK/AAB/IPA publiable. Les projets natifs doivent être générés et compilés avec les outils Android/iOS requis, puis testés et signés.
