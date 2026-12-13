# Greywake para Android

Esta pasta contém somente o empacotamento Android do jogo web em `../jogo`. É um projeto npm independente e fica fora do workspace pnpm do monorepo; o jogo e seus pacotes continuam organizados na raiz do projeto.

## Gerar localmente

Requisitos: Node.js 22+, pnpm, Android SDK e JDK 21.

Na raiz do repositório:

```sh
pnpm install --no-frozen-lockfile
pnpm verificar
pnpm compilar
cd aplicativos/greywake-android
npm install
npx cap add android
npx cap sync android
cd android
./gradlew assembleDebug
```

O APK de depuração é gerado em `android/app/build/outputs/apk/debug/app-debug.apk`.

## Automação

O workflow `.github/workflows/apk-android.yml` gera o APK para a `main`. A branch `develop` possui o workflow independente `.github/workflows/apk-android-develop.yml`. Ambos publicam o APK como artefato do GitHub Actions.

O projeto Android é gerado durante os workflows, evitando misturar arquivos nativos gerados ao código web e aos pacotes de domínio. Alterações nativas persistentes devem ser versionadas nesta pasta em um marco separado.
