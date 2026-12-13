# Greywake para Android

Camada Android isolada do aplicativo web principal. O jogo continua em `aplicativos/jogo`; esta pasta contém apenas a configuração e as dependências do invólucro nativo Capacitor.

## Gerar localmente

Requisitos: Node.js 22+, pnpm, Android SDK e JDK 21.

Na raiz do repositório:

```bash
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

O APK de depuração é gerado em:

`android/app/build/outputs/apk/debug/app-debug.apk`

## Automação

O workflow independente `.github/workflows/apk-android.yml` executa validação, compilação web, sincronização Capacitor, build Gradle e publica o APK como artefato `greywake-android-apk`.

O projeto Android é gerado durante o workflow, evitando misturar arquivos nativos gerados ao código web e aos pacotes de domínio. Para alterações nativas persistentes, elas devem ser versionadas nesta pasta em um marco separado.
