# Paralaxe para Android

Este projeto empacota o jogo web em `../jogo` como aplicativo Android.
A folha `fonte/android-mobile.css` melhora a navegação inferior, o painel de
atividade, áreas roláveis, campos e alvos de toque em celulares.

O empacotamento é independente do workspace pnpm e usa Capacitor 8.

## Gerar localmente

Na raiz do repositório:

```sh
pnpm install
pnpm compilar
cd aplicativos/paralaxe-android
npm install
npx cap add android
npx cap sync android
cd android
./gradlew assembleDebug
```

O APK de depuração sai em
`android/app/build/outputs/apk/debug/app-debug.apk`.

A branch `android/experiencia-mobile` usa o workflow
`.github/workflows/apk-android-mobile.yml`. O artefato é publicado no GitHub Actions.
