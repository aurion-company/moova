export interface HelpArticle {
  id: string;
  title: string;
  categoryId: string;
  featured?: boolean;
  directHref?: string;
  body: string[];
  actionLink?: { label: string; href: string };
}

export interface HelpCategory {
  id: string;
  title: string;
  description?: string;
}

export const HELP_CATEGORIES: HelpCategory[] = [
  {
    id: "termos",
    title: "Termos e Políticas",
    description: "Informações sobre LGPD, Termos de Uso, Cookies e Direitos do Consumidor.",
  },
  {
    id: "conta",
    title: "Conta e Cadastro",
    description: "Criação de conta (Brasileiro ou Estrangeiro), recuperação de senha e alteração de dados.",
  },
  {
    id: "compras",
    title: "Compras e Pagamentos",
    description: "Pix com confirmação instantânea, parcelamento e divisão em até 3 cartões.",
  },
  {
    id: "ingressos",
    title: "Ingressos & Carteira Cashless",
    description: "QR Code Dinâmico TOTP (15s), recarga cashless e acesso na portaria.",
  },
  {
    id: "cancelamentos",
    title: "Cancelamentos e Reembolsos",
    description: "Direito de arrependimento (CDC), prazos de estorno e eventos adiados.",
  },
  {
    id: "transferencia",
    title: "Transferência & Revenda Oficial",
    description: "Envio gratuito para amigos e Fila Oficial de Revenda com crédito em Pix ou Moovs.",
  },
  {
    id: "clube",
    title: "Moova Pass, Moovs & Sorteios",
    description: "Planos Club e Black, regras do cashback Moovs, sorteios e Minha Galera.",
  },
  {
    id: "seguranca",
    title: "Segurança & Antifraude",
    description: "Proteção contra golpes, links falsos, cambismo e validação do site oficial.",
  },
  {
    id: "fila-virtual",
    title: "Fila Virtual & Reserva de Estoque",
    description: "Como funciona a Sala de Espera e a trava de carrinho em grandes lançamentos.",
  },
  {
    id: "doacao-adiamentos",
    title: "Doação Voluntária & Eventos Adiados",
    description: "Ingresso solidário, doações parceiras e orientações para eventos remarcados.",
  },
];

export const HELP_ARTICLES: HelpArticle[] = [
  // 1. TERMOS E POLÍTICAS
  {
    id: "termos-de-uso",
    title: "Termos de Uso",
    categoryId: "termos",
    featured: true,
    body: [
      "A MOOVA (moovatickets.com.br) atua como plataforma intermediadora de ingressos, reservas gastronômicas, clube Moova Pass e programa de cashback Moovs.",
      "Todos os ingressos são nominais, protegidos por QR Code Dinâmico (TOTP) e operam com Split Financeiro transparente entre produtor e plataforma.",
    ],
    actionLink: { label: "Ler Termos de Uso completos", href: "/legal/termos" },
  },
  {
    id: "politica-privacidade",
    title: "Política de Privacidade (LGPD)",
    categoryId: "termos",
    featured: true,
    body: [
      "Tratamos seus dados pessoais em conformidade integral com a LGPD (Lei nº 13.709/2018). Nunca comercializamos seus dados e não armazenamos números completos de cartão de crédito (processamento PCI-DSS via Mercado Pago, Asaas e Stripe).",
      "Você pode solicitar acesso, correção ou exclusão dos seus dados a qualquer momento acionando nosso DPO.",
    ],
    actionLink: { label: "Ler Política de Privacidade completa", href: "/legal/privacidade" },
  },
  {
    id: "politica-cookies",
    title: "Política de Cookies",
    categoryId: "termos",
    body: [
      "Utilizamos cookies estritamente necessários para manter sua sessão segura, salvar a reserva temporária de ingressos no carrinho, lembrar sua cidade selecionada e preservar suas configurações de acessibilidade (Alt+P) e tema (Light/Dark).",
    ],
    actionLink: { label: "Ler Política de Cookies", href: "/legal/cookies" },
  },
  {
    id: "info-consumidor",
    title: "Informações para o Consumidor (CDC & Meia-Entrada)",
    categoryId: "termos",
    body: [
      "Garantimos integralmente o Art. 49 do Código de Defesa do Consumidor (7 dias para arrependimento, até 48h antes do evento) e a Lei da Meia-Entrada nº 12.933/2013 mediante apresentação de documento oficial na entrada.",
    ],
    actionLink: { label: "Ver Direitos do Consumidor", href: "/legal/consumidor" },
  },

  // 2. CONTA E CADASTRO
  {
    id: "como-criar-conta",
    title: "Como faço para criar minha conta?",
    categoryId: "conta",
    body: [
      "Acesse /cadastro, selecione sua nacionalidade ('Brasileiro' para CPF ou 'I'm foreigner' para Passaporte), preencha seus dados pessoais (incluindo Gênero e PCD para atendimento prioritário) e aceite os Termos de Uso e a Política de Privacidade.",
      "Em menos de 1 minuto sua conta, Carteira Digital e saldo de Moovs já ficam ativos.",
    ],
    actionLink: { label: "Criar minha conta agora", href: "/cadastro" },
  },
  {
    id: "esqueci-senha",
    title: "Esqueci minha senha, como recuperar?",
    categoryId: "conta",
    body: [
      "Clique em 'Esqueceu a senha?' na tela de login ou acesse /recuperar-senha. Informe seu CPF ou Passaporte cadastrado e enviaremos um link seguro de redefinição para o e-mail vinculado à sua conta.",
    ],
    actionLink: { label: "Recuperar minha senha", href: "/recuperar-senha" },
  },
  {
    id: "cpf-ja-cadastrado",
    title: "Meu CPF, e-mail ou telefone já aparecem cadastrados e não lembro os dados de acesso. O que fazer?",
    categoryId: "conta",
    featured: true,
    body: [
      "Por segurança antifraude, cada CPF ou Passaporte pode estar vinculado a apenas uma conta na MOOVA.",
      "Utilize a página /recuperar-senha informando seu CPF/Passaporte para descobrir ou redefinir o acesso. Caso não tenha mais acesso ao e-mail antigo, entre em contato pelo /contato ou WhatsApp com um documento oficial com foto para validação de identidade.",
    ],
    actionLink: { label: "Ir para Recuperar Senha", href: "/recuperar-senha" },
  },
  {
    id: "alterar-dados-conta",
    title: "Como alterar CPF ou e-mail da minha conta?",
    categoryId: "conta",
    body: [
      "Para evitar fraudes em ingressos nominais, alterações de CPF e E-mail exigem confirmação do suporte. Acesse /conta, clique em 'SOLICITAR ALTERAÇÃO' ao lado do campo desejado e nossa equipe validará a troca rapidamente.",
    ],
    actionLink: { label: "Abrir Meus Dados Pessoais", href: "/conta" },
  },

  // 3. COMPRAS E PAGAMENTOS
  {
    id: "como-comprar",
    title: "Como faço para comprar meus ingressos?",
    categoryId: "compras",
    body: [
      "Na MOOVA o checkout é em 3 cliques: (1) escolha o evento, setor/lote (ou selecione sua área no Mapa Interativo) e marque o aceite de termos; (2) preencha os titulares — podendo autocompletar amigos da 'Minha Galera'; (3) finalize via Pix ou Cartão.",
      "Se você tiver saldo de Moovs e a compra for a partir de R$ 50,00, pode ativar o toggle no Passo 1 para abater o valor automaticamente.",
    ],
  },
  {
    id: "formas-pagamento",
    title: "Quais são as formas de pagamento aceitas?",
    categoryId: "compras",
    body: [
      "Aceitamos PIX com aprovação instantânea (via Webhook oficial) e Cartões de Crédito das bandeiras Visa, Mastercard, American Express, Elo e Hipercard, processados por gateways certificados (Mercado Pago, Asaas e Stripe).",
      "Em compras presenciais no evento, você também pode usar sua Carteira Cashless MOOVA com QR-Code.",
    ],
  },
  {
    id: "pagar-3-cartoes",
    title: "Posso pagar em até 3 cartões diferentes ou parcelar minha compra?",
    categoryId: "compras",
    body: [
      "Sim! No Passo 3 do checkout você pode dividir o valor total da sua compra em até 3 cartões de crédito diferentes, escolhendo quanto cobrar em cada cartão.",
      "Também oferecemos parcelamento em até 10x no cartão (ou até 5x sem juros em eventos selecionados), com total transparência das parcelas antes de confirmar.",
    ],
  },
  {
    id: "compra-em-analise",
    title: "Efetuei uma compra e ela está em análise. O que significa?",
    categoryId: "compras",
    body: [
      "Pagamentos no cartão de crédito passam por uma verificação antifraude automática dos nossos gateways para proteger o titular do cartão. Essa análise costuma ser concluída em poucos minutos (e no máximo em até 24h).",
      "Assim que aprovada, seus ingressos aparecem automaticamente na sua Carteira (/wallet) e você recebe a confirmação por e-mail.",
    ],
  },
  {
    id: "como-funciona-pix",
    title: "Como funciona a compra por Pix?",
    categoryId: "compras",
    body: [
      "Ao escolher Pix no checkout, geramos um QR Code e código Copia e Cola com validade de 10 minutos (enquanto seu ingresso fica reservado). Assim que você paga no app do seu banco, nosso Webhook confirma a transação em segundos, libera seus ingressos TOTP na /wallet e já credita seu cashback em Moovs.",
    ],
  },

  // 4. INGRESSOS & CARTEIRA CASHLESS
  {
    id: "onde-encontrar-ingressos",
    title: "Onde encontro meus ingressos após a compra e quando estarão disponíveis?",
    categoryId: "ingressos",
    body: [
      "Assim que o pagamento é confirmado, seus ingressos ficam disponíveis imediatamente na Carteira Digital (/wallet). Basta estar logado com o mesmo e-mail ou CPF usado na compra.",
    ],
    actionLink: { label: "Abrir minha Carteira (/wallet)", href: "/wallet" },
  },
  {
    id: "preciso-imprimir",
    title: "Preciso imprimir meu ingresso ou posso apresentar no aplicativo? (QR Code TOTP)",
    categoryId: "ingressos",
    featured: true,
    body: [
      "Você NÃO precisa imprimir seu ingresso! Na MOOVA os ingressos utilizam QR Code Dinâmico (TOTP) que renova automaticamente o código a cada 15 segundos diretamente na sua tela (/wallet).",
      "Atenção: por ser antifraude, capturas de tela (prints) ou PDFs impressos de ingressos dinâmicos não são aceitos na portaria. Nosso app de portaria também valida seu QR mesmo se o local estiver sem internet.",
    ],
  },
  {
    id: "carteira-cashless",
    title: "Como adicionar ou resgatar saldo na Carteira Cashless?",
    categoryId: "ingressos",
    body: [
      "Na sua /wallet, clique em 'Adicionar Saldo', escolha um valor sugerido (R$ 20 a R$ 200) e recarregue via Pix, Apple Pay ou Cartão. No evento, basta mostrar o botão 'Pagar com QR-Code' no bar ou praça de alimentação.",
      "Sobrou saldo após o evento? Clique em 'Resgatar Saldo' na /wallet para solicitar o estorno via Pix.",
    ],
    actionLink: { label: "Acessar Carteira Cashless", href: "/wallet" },
  },
  {
    id: "trocar-setor-data",
    title: "Posso trocar meu ingresso para outro setor ou data?",
    categoryId: "ingressos",
    body: [
      "A troca de setor ou data depende da disponibilidade de estoque e da política do organizador. Caso esteja dentro do prazo de 7 dias (e 48h antes do evento), você pode cancelar o pedido atual e adquirir o novo setor, ou colocar seu ingresso na Fila Oficial de Revenda.",
    ],
  },

  // 5. CANCELAMENTOS E REEMBOLSOS
  {
    id: "solicitacao-cancelamento",
    title: "Solicitação de Cancelamento e Reembolso",
    categoryId: "cancelamentos",
    featured: true,
    body: [
      "Conforme o Art. 49 do CDC, compras online podem ser canceladas com reembolso integral em até 7 dias corridos após a compra, desde que solicitadas até 48 horas antes do início do evento.",
      "O estorno via Pix ocorre em até 2 dias úteis; no cartão de crédito, o crédito aparece na fatura conforme o fechamento da operadora (em até 2 faturas). Moovs utilizados são devolvidos imediatamente à sua carteira.",
    ],
    actionLink: { label: "Solicitar via Suporte", href: "/contato" },
  },
  {
    id: "cancelar-um-ingresso",
    title: "Posso cancelar apenas um ingresso do meu pedido?",
    categoryId: "cancelamentos",
    body: [
      "Para pedidos pagos via Pix ou Cartão único dentro do prazo legal, entre em contato pelo suporte informando o ID do pedido e qual titular deseja cancelar. Alternativamente, você pode transferir esse ingresso gratuitamente para outro amigo ou colocá-lo na Fila Oficial de Revenda.",
    ],
  },
  {
    id: "cancelar-ingresso-transferido",
    title: "Comprei de outra pessoa ou recebi um ingresso transferido. Posso pedir cancelamento?",
    categoryId: "cancelamentos",
    body: [
      "O reembolso financeiro só pode ser solicitado pelo comprador original do pedido e sempre retorna para o mesmo meio de pagamento utilizado na compra. Por isso, recomendamos nunca comprar ingressos por fora — use sempre a Fila Oficial de Revenda da MOOVA.",
    ],
  },
  {
    id: "evento-cancelado-adiado",
    title: "E se o evento for cancelado ou adiado?",
    categoryId: "cancelamentos",
    body: [
      "Se o evento for cancelado pelo organizador, você recebe reembolso integral automaticamente (ou pode optar por receber em Moovs com bônus). Em caso de adiamento, seu ingresso segue válido para a nova data, com opção de reembolso caso não possa comparecer.",
    ],
  },

  // 6. TRANSFERÊNCIA & REVENDA OFICIAL
  {
    id: "como-transferir",
    title: "Como faço para transferir um ingresso?",
    categoryId: "transferencia",
    featured: true,
    body: [
      "Acesse /wallet, localize o ingresso ativo e clique em 'Transferir'. Digite o e-mail do amigo (ou escolha rapidamente um membro da sua 'Minha Galera') e confirme.",
      "A transferência é 100% gratuita, atualiza a titularidade instantaneamente e gera um novo QR Code TOTP exclusivo para o destinatário, invalidando o anterior.",
    ],
    actionLink: { label: "Ir para Meus Ingressos", href: "/wallet" },
  },
  {
    id: "regras-transferencia",
    title: "Regras para transferência e cancelamento de transferência",
    categoryId: "transferencia",
    body: [
      "Ingressos ativos (não utilizados na portaria) podem ser transferidos gratuitamente até o limite configurado pelo organizador. Após concluída a transferência para outra conta, apenas o novo titular pode reenviar o ingresso.",
    ],
  },
  {
    id: "fila-revenda-oficial",
    title: "Como funciona a Fila Oficial de Revenda se eu não puder ir?",
    categoryId: "transferencia",
    body: [
      "Na sua /wallet, clique em 'Revender' no ingresso ativo. Ele entra na Fila Oficial da MOOVA pelo valor justo (sem cambismo). Assim que outro usuário comprar, o ingresso antigo é cancelado e o valor cai direto na sua conta via Pix ou em saldo Moovs.",
    ],
  },

  // 7. MOOVA PASS, MOOVS & SORTEIOS
  {
    id: "moova-pass-planos",
    title: "Qual a diferença entre Moova Pass Club e Moova Pass Black?",
    categoryId: "clube",
    body: [
      "O Moova Pass Club (R$ 19,90/mês) oferece 50% de desconto na taxa de conveniência, 3% em Moovs, pré-venda 24h, welcome drinks em restaurantes e 1 número da sorte nos sorteios semanais.",
      "O Moova Pass Black (R$ 49,90/mês) dá TAXA ZERO (100% de isenção) em todos os ingressos, 5% em Moovs, 2x1 em pratos principais em restaurantes parceiros, fila rápida, pré-venda 48h e 3x mais chances nos sorteios semanais.",
    ],
    actionLink: { label: "Ver Planos Moova Pass", href: "/moova-pass" },
  },
  {
    id: "regras-moovs",
    title: "Como funcionam os Moovs (Cashback) e qual o prazo de validade?",
    categoryId: "clube",
    body: [
      "100 Moovs equivalem a R$ 1,00. Você ganha de 3% a 5% de volta na compra de ingressos (e +R$ 10 extras ao confirmar encontros na Companhia de Rolê).",
      "Os créditos têm validade de 30 dias corridos e podem ser resgatados em compras de ingressos a partir de R$ 50,00 ou como desconto direto na conta em restaurantes parceiros.",
    ],
  },
  {
    id: "sorteios-semanais",
    title: "Como participar dos sorteios exclusivos do Moova Pass?",
    categoryId: "clube",
    body: [
      "Todo assinante ativo (Club ou Black) pode acessar /sorteios e clicar em 'Participar do Sorteio' com 1 clique para gerar seus números da sorte (#MV-XXXXX) concorrendo a Backstage VIP, jantares degustação e diárias de hotel.",
    ],
    actionLink: { label: "Abrir página de Sorteios", href: "/sorteios" },
  },
  {
    id: "minha-galera-companhia",
    title: "O que é 'Minha Galera' e 'Companhia de Rolê'?",
    categoryId: "clube",
    body: [
      "Em /squads ('Minha Galera'), você cria grupos com amigos para votar em enquetes de eventos/restaurantes e usar o Pagamento Rateado (cada um paga sua cota no carrinho coletivo).",
      "Já na aba 'Companhia de Rolê', quem quer ir a um show ou restaurante sem companhia pode dar Match de amizade com outras pessoas interessadas no mesmo rolê e ganhar +R$ 10 em Moovs ao confirmar presença.",
    ],
    actionLink: { label: "Explorar Minha Galera", href: "/squads" },
  },

  // 8. SEGURANÇA & ANTIFRAUDE
  {
    id: "golpes-comuns",
    title: "Quais são os golpes mais comuns envolvendo ingressos e como me proteger?",
    categoryId: "seguranca",
    body: [
      "Os golpes mais comuns são: venda de prints de QR Code por redes sociais/WhatsApp (na MOOVA prints não funcionam por causa do TOTP de 15s), sites falsos imitando a bilheteria oficial e falsos atendentes pedindo Pix fora da plataforma.",
      "Nunca pague ingressos via transferência direta para desconhecidos. Use exclusivamente moovatickets.com.br ou nossa Fila Oficial de Revenda.",
    ],
    actionLink: { label: "Denunciar fraude ou link falso", href: "/denunciar" },
  },
  {
    id: "site-oficial",
    title: "Como saber se estou comprando ingressos em um site oficial?",
    categoryId: "seguranca",
    body: [
      "Verifique sempre o cadeado HTTPS no navegador e confirme que o domínio é moovatickets.com.br (ou nosso subdomínio oficial). Em caso de dúvida, acione nosso canal de denúncias (/denunciar) ou WhatsApp oficial.",
    ],
  },

  // 9. FILA VIRTUAL & SALA DE ESPERA
  {
    id: "fila-virtual-como-funciona",
    title: "O que é o sistema de Fila Virtual e Sala de Espera?",
    categoryId: "fila-virtual",
    body: [
      "Em grandes festivais e aberturas de pré-venda com alta demanda simultânea, ativamos a Sala de Espera e a Fila Virtual para garantir estabilidade e ordem justa de acesso sem queda do site.",
      "Assim que chega sua vez e você seleciona os ingressos, nosso sistema trava seu estoque no Redis/PostgreSQL por 10 minutos para garantir que ninguém compre o seu lugar enquanto você finaliza o pagamento.",
    ],
  },

  // 10. DOAÇÃO VOLUNTÁRIA & EVENTOS ADIADOS
  {
    id: "doacao-voluntaria",
    title: "Como funciona a doação voluntária / meia-entrada social na compra?",
    categoryId: "doacao-adiamentos",
    body: [
      "Em eventos parceiros, você pode optar pelo ingresso solidário ou adicionar uma doação voluntária a instituições locais. A doação não é obrigatória, não tem taxa de conveniência da MOOVA sobre o valor doado e aparece discriminada separadamente no seu recibo.",
    ],
  },
  {
    id: "eventos-adiados-guia",
    title: "Quando um evento é adiado ou cancelado, o que fazer?",
    categoryId: "doacao-adiamentos",
    body: [
      "Você receberá uma notificação por e-mail (via nosso disparo transacional oficial) e aviso na sua /wallet com a nova data confirmada e o botão direto para manter seu ingresso ou solicitar reembolso integral.",
    ],
  },
];
