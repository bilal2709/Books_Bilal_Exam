# Books_Bilal_exam

Ce dépôt contient une application React Native (Expo) pour gérer une bibliothèque de livres. Le client consomme une API REST locale (backend) — assurez-vous d'avoir l'API démarrée et accessible avant de lancer l'app.

IMPORTANT : le client doit connaître l'URL de l'API. Selon votre configuration, mettez à jour l'URL dans `service/api.ts` pour pointer vers votre backend (par défaut le code attend `http://localhost:3000`).

Ci-dessous les étapes complètes pour démarrer le projet après clonage, en web et sur mobile (iOS/Android).

## Prérequis
- Node.js (version 18+ recommandée)
- npm ou yarn
- macOS si vous voulez lancer un simulateur iOS
- Xcode (pour simulateur iOS) ou Android Studio (pour simulateur Android) si vous utilisez des émulateurs locaux
- Expo CLI (optionnel mais pratique) :
   - npm install -g expo-cli   (ou utiliser `npx expo` sans installation globale)

## 1) Cloner le repo

```bash
git clone <URL_DU_REPO>
cd Books_Bilal_exam
```

## 2) Installer les dépendances

```bash
npm install
# ou
yarn install
```

## 3) Préparer et lancer l'API (backend)

L'application cliente dépend d'une API REST. Vous devez avoir cette API démarrée localement (par exemple sur le port 3000). Le backend n'est pas inclus dans ce dépôt — lancez-le depuis son propre dossier. Exemples génériques :

```bash
# depuis le dossier du backend
npm install
npm run dev   # ou npm start selon le projet backend
# le backend doit écouter sur http://localhost:3000 (par défaut attendu)
```

Si vous exécutez le backend sur une autre machine ou un appareil physique, récupérez l'IP locale de votre machine (ex: 192.168.1.42) et utilisez `http://192.168.1.42:3000` pour les appareils physiques.

## 4) Mettre à jour l'URL de l'API côté client

Ouvrez le fichier qui contient la configuration de l'URL API et modifiez la valeur si nécessaire :

- `service/api.ts` — cherchez une constante `BASE_URL` ou l'URL utilisée pour fetch/axios et remplacez-la par l'URL de votre backend (ex : `http://localhost:3000` ou `http://192.168.1.42:3000`).
- Si le projet contient aussi `lib/api.ts`, vérifiez-le aussi et adaptez l'URL si besoin.

Conseil pour appareils physiques :
- Si vous ouvrez l'app sur un téléphone physique, remplacez `localhost` par l'adresse IP locale de votre machine (ex: `http://192.168.1.42:3000`).
- Démarrez Expo en mode LAN (ou Tunnel si vous avez des problèmes réseau). Dans Expo DevTools, vous pouvez choisir `LAN` ou `Tunnel`.

## 5) Lancer l'application (Expo)

Scripts disponibles (depuis la racine du projet) :

```bash
# démarrer le serveur de développement Expo
npm start ou npx expo start
# ouvrir directement sur un simulateur iOS
npm run ios
# ouvrir directement sur un simulateur Android
npm run android
# lancer en mode web
npm run web
```

Après `npm start` (ou `npx expo start`) :
- appuyez sur `w` pour ouvrir la version Web dans le navigateur
- appuyez sur `i` pour ouvrir l'application dans le simulateur iOS (macOS + Xcode requis)
- appuyez sur `a` pour ouvrir l'application dans le simulateur/emulateur Android (Android Studio requis)

Pour un téléphone réel :
- Assurez-vous que le téléphone et l'ordinateur sont sur le même réseau Wi‑Fi.
- Ouvrez `npm start` puis scannez le QR code avec l'app Expo Go (iOS/Android). Si le backend n'est pas accessible depuis le téléphone, utilisez l'IP locale dans l'URL de l'API comme indiqué plus haut.

## Notes réseau & debug
- Si vous avez des erreurs CORS en web, vérifiez la configuration du backend.
- Si la webview ou l'image de couverture ne s'affiche pas correctement sur Web, vérifiez que `expo-image` et `expo-image-picker` sont bien configurés.

## Dépendances natives supplémentaires
- Le projet peut demander des modules natifs (ex: `@react-native-async-storage/async-storage`). Si vous ajoutez une dépendance native, exécutez `npx expo prebuild` (ou utilisez EAS) ou utilisez l'app Expo Go si la dépendance est compatible.

## Nettoyage / Résolution de problèmes courants
- Supprimer node_modules et réinstaller :

```bash
rm -rf node_modules package-lock.json
npm install
```

- Si l'API n'est pas trouvée depuis un appareil physique, vérifiez l'URL et le firewall.

## Tests rapides après démarrage
- Vérifiez que la page d'accueil charge la liste des livres.
- Ouvrez un détail de livre et assurez-vous que les notes / favoris fonctionnent.

---

Si vous avez besoin, je peux :
- Ajouter des exemples concrets de commandes pour votre backend (si vous me donnez le repo ou le package.json du backend). 
- Préparer un fichier `.env.example` et modifier le code pour lire l'URL depuis une variable d'environnement (plus pratique pour les appareils physiques).

Bon développement !
# Welcome to your Expo app 👋

This is an [Expo](https://expo.dev) project created with [`create-expo-app`](https://www.npmjs.com/package/create-expo-app).

## Get started

1. Install dependencies

   ```bash
   npm install
   ```

2. Start the app

   ```bash
   npx expo start
   ```

In the output, you'll find options to open the app in a

- [development build](https://docs.expo.dev/develop/development-builds/introduction/)
- [Android emulator](https://docs.expo.dev/workflow/android-studio-emulator/)
- [iOS simulator](https://docs.expo.dev/workflow/ios-simulator/)
- [Expo Go](https://expo.dev/go), a limited sandbox for trying out app development with Expo

You can start developing by editing the files inside the **app** directory. This project uses [file-based routing](https://docs.expo.dev/router/introduction).

## Get a fresh project

When you're ready, run:

```bash
npm run reset-project
```

This command will move the starter code to the **app-example** directory and create a blank **app** directory where you can start developing.

## Learn more

To learn more about developing your project with Expo, look at the following resources:

- [Expo documentation](https://docs.expo.dev/): Learn fundamentals, or go into advanced topics with our [guides](https://docs.expo.dev/guides).
- [Learn Expo tutorial](https://docs.expo.dev/tutorial/introduction/): Follow a step-by-step tutorial where you'll create a project that runs on Android, iOS, and the web.

## Join the community

Join our community of developers creating universal apps.

- [Expo on GitHub](https://github.com/expo/expo): View our open source platform and contribute.
- [Discord community](https://chat.expo.dev): Chat with Expo users and ask questions.
