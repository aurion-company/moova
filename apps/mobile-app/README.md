# MOOVA — App Nativo B2C (Expo / React Native)

App nativo do cliente final do ecossistema **MOOVA (moovatickets.com.br)** construído com **Expo SDK 52**, **Expo Router** e **TypeScript**, com identidade dark `#0A0A0C` + acentos `#7C3AED` e `#F59E0B`.

## Funcionalidades Principais
- **Explorar**: Agenda curada de Brasília-DF, busca rápida, filtros por categoria, **Line-up no Bolso** por palco/horário e compra em 3 toques.
- **Carteira Offline**: Modo Offline Pronto (funciona até sem sinal), **Saldo Cashless** com recarga rápida, **Ingresso Digital com QR Code Dinâmico TOTP (15s)**, transferência de ingresso e fila de revenda oficial.
- **Minha Galera & Match no Rolê**: Grupos por afinidade com votação em enquetes ao vivo e Match no Rolê (`Por Evento | Geral`) com ações **Passo**, **Like** e **SuperLike**.
- **Perfil & Moova Pass**: Cartão digital **Moova Pass (Club / Black)**, extrato de **Moovs**, atalho para sorteios e redirecionamento para o **MOOVA Pro PWA (Produtor / Portaria)**.

## Como rodar no celular (Expo Go)
```bash
cd apps/mobile-app
npm install
npx expo start
```
Escaneie o QR Code no terminal usando o app **Expo Go** (Android ou iOS).

## Como gerar `.apk` (Android) ou `.ipa` (iOS) com EAS Build
```bash
npm install -g eas-cli
eas login
cd apps/mobile-app
eas build:configure

# Android (.apk de preview ou .aab de produção)
eas build --platform android --profile preview

# iOS (.ipa)
eas build --platform ios --profile production
```
