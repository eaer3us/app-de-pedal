# App de Pedal — projeto para gerar o APK

Rastreador de pedal com GPS, distância, tempo, velocidade média/atual, resumo da semana e histórico — **sem Strava, sem servidor**. Os pedais ficam salvos só no celular (localStorage).

Feito para o Everton: trajeto casa ↔ trabalho de 13 km por trecho (26 km/dia, 156 km/semana de segunda a sábado) + um pedal diferente no fim de semana.

## O que tem aqui

| Arquivo/pasta | O que é |
|---|---|
| `www/index.html` | O app inteiro em um arquivo só (pt-BR, tema escuro, mobile-first) |
| `www/manifest.webmanifest` + `www/sw.js` | PWA simples, abre offline |
| `capacitor.config.ts` | Config do Capacitor: `com.everton.appdepedal`, `webDir: www` |
| `package.json` | Dependências (Capacitor 7 + plugin de GPS em segundo plano) |
| `android/` | **Esqueleto de referência** do projeto Android, com o `AndroidManifest.xml` já com as permissões de localização |
| `scripts/patch-android.js` | Aplica as permissões de localização no manifest gerado pela Action |
| `.github/workflows/build-apk.yml` | GitHub Action que gera o APK debug |

## Como o GPS em segundo plano funciona

O app usa o plugin **`@capacitor-community/background-geolocation` v1.3.2** (gratuito, licença MIT, mantido pela comunidade Capacitor — verificado no npm em 05/12/2026, última versão 1.3.2).

- Com o plugin e a permissão de localização **"Sempre" / "o tempo todo"**, o Android mantém um serviço em primeiro plano com uma notificação persistente ("Pedal em andamento") e o GPS continua gravando com a tela bloqueada ou o app em segundo plano.
- Sem o plugin (por exemplo, abrindo o `index.html` no navegador), o app usa o GPS normal do navegador: só grava com o app aberto e a tela acesa, e usa o Wake Lock quando disponível.
- No `capacitor.config.ts` está `android.useLegacyBridge: true`, que o README do plugin exige — sem isso as atualizações de localização param depois de ~5 minutos em segundo plano.

## Passo a passo — do zero até o APK no celular

### 1. Criar o repositório no GitHub

1. No GitHub, crie um repositório novo (pode ser privado), por exemplo `app-de-pedal`.
2. Suba **todos os arquivos desta pasta** para o repositório (pela interface web: *Add file > Upload files* — ou por git, se souber).
   - Não esqueça do `package-lock.json` (ele é gerado junto; o `npm ci` da Action precisa dele).
   - A pasta `android/` vai junto como referência; a Action recria o projeto nativo na hora do build.

### 2. Rodar a Action e baixar o APK

1. No repositório, vá em **Actions** > **Build APK** > **Run workflow** (ou faça qualquer push na branch `main` — ela roda sozinha).
2. Aguarde terminar (o primeiro build demora alguns minutos — ele baixa o Android SDK e o Gradle).
3. Na página da rodada, baixe o artefato **`app-de-pedal-debug`** e descompacte: dentro está o `app-debug.apk`.

### 3. Instalar no Android

1. Copie o `app-debug.apk` para o celular (ou baixe direto por ele).
2. Toque no APK para instalar. O Android vai pedir para **permitir instalar de fontes desconhecidas** — libere só para essa instalação.
3. Abra o **App de Pedal**.

### 4. Dar as permissões certas (esse é o passo que faz o segundo plano funcionar)

1. Na primeira vez que tocar em **INICIAR PEDAL**, permita a localização.
2. Depois vá em **Ajustes do Android > Apps > App de Pedal > Permissão > Localização** e escolha **"Permitir o tempo todo"** (ou "Sempre").
   - Se ficar só "Durante o uso do app", o GPS para quando bloquear a tela.
3. No Android 13 ou mais novo, permita também as **notificações** (é a notificação persistente que mantém o rastreio vivo).
4. Se o celular for Samsung/Xiaomi e o rastreio parar sozinho: **Ajustes > Bateria > App de Pedal > Sem restrições** (desativa a otimização de bateria para o app).

### 5. Testar um pedal curto

1. Escolha o tipo (Ida trabalho / Volta trabalho / Fim de semana / Outro).
2. Toque em **INICIAR PEDAL**, pedale uns 5 minutos, bloqueie a tela no meio.
3. Desbloqueie: a distância tem que ter continuado a subir e a notificação "Pedal em andamento" tem que estar lá.
4. Toque em **Terminar**, confira o resumo e toque em **Salvar**.
5. Pedalou sem gravar? Use o **Lançamento manual** — o trajeto do trabalho já vem com 13 km preenchido.

## Limitações honestas — leia antes

- **É um APK debug, não é Play Store.** Serve para uso próprio. Para publicar na Play Store ou distribuir para outras pessoas, precisa gerar um APK/AAB **assinado (release)** com keystore — a Action atual não faz isso.
- **Segundo plano depende de permissão + plugin + bateria.** Mesmo com tudo certo, alguns celulares (principalmente Xiaomi/Samsung com economia agressiva) podem pausar o serviço. Se isso acontecer, o app avisa na tela e o lançamento manual cobre o pedal.
- **Os pedais ficam só no aparelho.** Se desinstalar o app ou limpar os dados, o histórico some. Não há conta, nuvem nem sincronização com Strava.
- **O primeiro build pode falhar por versão.** Se a Action falhar no passo do Gradle, o motivo mais comum é a versão do Capacitor vs. o template Android. Como a Action recria o projeto com `npx cap add android` a cada build, ela já usa o template da versão instalada — nesse caso, copie a mensagem de erro e peça ajuda.
- **A pasta `android/` do repositório é um esqueleto.** Ela existe para referência e para abrir no Android Studio. A Action apaga e recria o projeto nativo (`rm -rf android && npx cap add android`) para garantir compatibilidade. Se quiser manter o esqueleto no build, remova o `rm -rf android` do workflow e troque o passo por `npx cap sync android`.

## Desenvolver localmente (opcional)

```bash
npm install
npx cap add android        # só na primeira vez (cria o projeto nativo)
node scripts/patch-android.js
npx cap sync android
# abrir android/ no Android Studio e rodar no celular, ou:
cd android && ./gradlew assembleDebug
```

Para testar só a interface, sem APK: abra `www/index.html` num navegador (o GPS do navegador funciona com o app aberto; o segundo plano só existe no APK).

## Versões fixadas (verificadas no npm)

- `@capacitor/core`, `@capacitor/cli`, `@capacitor/android`: `^7.6.11`
- `@capacitor/geolocation`: `^7.1.8`
- `@capacitor-community/background-geolocation`: `^1.3.2` (MIT, gratuito)
