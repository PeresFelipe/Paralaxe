# Greywake para Android

Esta pasta contém somente o empacotamento Android do jogo web em `../jogo`.
Ela é um projeto npm independente e fica fora do workspace pnpm do monorepo.

## Gerar localmente

Na raiz do repositório:

```sh
pnpm install
pnpm verificar
pnpm compilar
cd aplicativos/greywake-android
npm install
npx cap add android
npx cap sync android
cd android
./gradlew assembleDebug
```

O APK debug será gerado em `android/app/build/outputs/apk/debug/app-debug.apk`.

A branch `develop` possui workflow próprio em
`.github/workflows/apk-android-develop.yml`, que publica o APK como artefato do GitHub Actions.
