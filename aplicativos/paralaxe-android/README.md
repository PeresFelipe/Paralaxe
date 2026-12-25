# Paralaxe para Android

Este projeto empacota o jogo web em `../jogo` como aplicativo Android.
A folha `fonte/android-mobile.css` complementa o shell responsivo com ajustes de
toque, rolagem, áreas seguras e leitura em telas pequenas.

O empacotamento é independente do workspace pnpm e usa Capacitor 9: exige Node.js 24 para gerar e Android 8 (API 26) ou mais novo para instalar.

## Gerar localmente

Na raiz do repositório:

```sh
pnpm install
pnpm compilar
cd aplicativos/paralaxe-android
npm ci
npx cap add android
npx cap sync android
cd android
./gradlew assembleDebug
```

O APK de depuração sai em
`android/app/build/outputs/apk/debug/app-debug.apk`.

## Automação

- `.github/workflows/apk-android.yml` gera o APK de `main` e `develop` a cada mudança. Em **Actions → Gerar APK Android → Run workflow**, gera o de qualquer branch. O arquivo sai como `paralaxe-<versão>-<branch>.apk` e fica disponível por 14 dias.
- `.github/workflows/apk-android-mobile.yml` mantém o build isolado da branch de experiência mobile.

Os projetos Android nativos são gerados durante os workflows. Alterações nativas
persistentes devem ser versionadas nesta pasta em um marco separado.
