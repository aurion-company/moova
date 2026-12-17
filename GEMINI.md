# PROJETO: MOOVA (moovatickets.com.br)
Ecossistema completo de bilheteria, guia gastronômico/cultural, grupos por afinidade e clube de cashback.

## 1. IDENTIDADE VISUAL & UX (BENCHMARKS)
- **Adaptive Theme:**
  - **Dark Mode Nativo (`#0A0A0C`):** Padrão para Eventos, Shows, Festas e Baladas (estética Shotgun: tipografia forte, gradientes neon, micro-interações fluidas, preview de vídeo nos cards).
  - **Light/Editorial Mode:** Padrão para Guia Gastronômico, Restaurantes, Teatros e Listas Curadas (estética DeBoa / Dicas da Capital: cards limpos, tags visuais, fotos em alta resolução).
- **Animações:** Usar `framer-motion` na Web e `react-native-reanimated` no Mobile.

## 2. STACK TECNOLÓGICA OBRIGATÓRIA
- **Web (`apps/web-portal`):** Next.js (App Router), TypeScript, Tailwind CSS, Shadcn/UI, Framer Motion.
- **Mobile (`apps/mobile-app`):** React Native com Expo (Expo Router), NativeWind, Reanimated.
- **Backend & API:** Next.js Route Handlers / Server Actions (ou NestJS) + Prisma ORM.
- **Banco de Dados & Cache:** PostgreSQL (principal) + Redis (reserva temporária de ingressos no carrinho por 10 min).
- **Pagamentos & Split:** Abstração preparada para Pagar.me / Asaas (Pix + Cartão com Split automático).

## 3. OS 5 MÓDULOS DO SISTEMA
1. **B2C Usuário (Web + App):**
   - Home híbrida (Agenda + Gastronomia + Guias Editoriais).
   - Compra de ingressos em 3 cliques + Mapa de assentos interativo (SVG).
   - Carteira Digital (Wallet) com QR Code dinâmico (TOTP renovado a cada 15s) e transferência de ingresso.
   - Restaurantes com reservas e **Avaliações Verificadas** (apenas usuários com check-in/reserva concluída ganham selo verificado).
   - **Moova Squad:** Grupos por afinidade com enquetes de rolê e pagamento rateado entre amigos.
2. **Clube de Vantagens (Moova Pass) & Cashback (Moovs):**
   - **Moovs:** Cashback de 2% a 5% gerado na compra de ingressos, resgatável em novos ingressos ou como desconto em restaurantes parceiros.
   - **Moova Pass:** Assinatura VIP (isenção/desconto de taxa, pré-venda e benefícios em restaurantes).
3. **B2B Produtor / Restaurante (`/parceiro`):**
   - Criação de eventos, setores, lotes com virada automática (data ou estoque), cupons e links de promoters.
   - Gestão de reservas e ofertas para restaurantes.
4. **App Check-in Portaria (Modo B2B no Mobile):**
   - Leitura rápida de QR Code com suporte **Offline-First** (sincronização local via SQLite/AsyncStorage).
5. **Super Admin (`/admin`):**
   - Torre de controle: GMV, receita líquida de taxas, configuração de `%` de split por parceiro, aprovação de cadastros e CMS Editorial para publicar listas e banners patrocinados.

## 4. REGRAS DE NEGÓCIO CRÍTICAS
- **Concorrência de Estoque:** Nunca permitir overbooking. Usar transações atômicas no PostgreSQL (`SELECT FOR UPDATE`) ou bloqueio no Redis ao reservar ingressos no carrinho.
- **Split Financeiro:** Registrar separadamente `ticket_net_amount` (repasse ao produtor) e `platform_fee_amount` (receita líquida Moova).
