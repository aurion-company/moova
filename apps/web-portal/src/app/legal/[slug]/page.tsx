import { Suspense } from "react";
import Link from "next/link";
import { ArrowLeft, ShieldCheck } from "lucide-react";

interface LegalSection {
  heading: string;
  paragraphs: string[];
}

interface LegalDocument {
  slug: string;
  title: string;
  subtitle: string;
  updatedAt: string;
  sections: LegalSection[];
}

const LEGAL_DOCS: Record<string, LegalDocument> = {
  termos: {
    slug: "termos",
    title: "Termos e Condições Gerais de Uso",
    subtitle:
      "Regras aplicáveis à intermediação de ingressos, reservas gastronômicas, Moova Pass, Moovs, Minha Galera e revenda oficial.",
    updatedAt: "15 de Dezembro de 2026 • Versão 2.0",
    sections: [
      {
        heading: "1. Objeto e Natureza da Plataforma",
        paragraphs: [
          "A MOOVA TICKETS TECNOLOGIA LTDA. ('MOOVA', acessível em moovatickets.com.br e aplicativos oficiais) atua exclusivamente como plataforma tecnológica intermediadora entre Organizadores de Eventos, Estabelecimentos Gastronômicos/Hoteleiros ('Parceiros') e Usuários Finais ('Consumidores').",
          "A MOOVA não é a produtora, promotora ou realizadora dos eventos anunciados, tampouco prestadora direta dos serviços de alimentação ou hospedagem. A responsabilidade pela realização, programação, line-up, horários, estrutura, classificação indicativa, segurança física e qualidade do serviço é exclusiva do respectivo Parceiro identificado na página da oferta.",
        ],
      },
      {
        heading: "2. Cadastro, Elegibilidade e Verificação de Identidade",
        paragraphs: [
          "Para adquirir ingressos, realizar reservas ou participar de grupos em 'Minha Galera', o Usuário deve fornecer dados verídicos, completos e atualizados (nome completo, CPF válido, e-mail e telefone celular), declarando ser maior de 18 (dezoito) anos ou estar devidamente assistido/representado nos termos do Código Civil.",
          "A MOOVA reserva-se o direito de suspender ou cancelar contas e pedidos com indícios de fraude, uso de dados de terceiros sem autorização, criação de contas automatizadas (bots) ou tentativa de cambismo ilegal.",
        ],
      },
      {
        heading: "3. Compra de Ingressos, Taxa de Conveniência e Split Financeiro",
        paragraphs: [
          "Os ingressos são vendidos em lotes configurados pelo Organizador (com virada automática por data ou estoque). A reserva temporária no carrinho tem validade limitada (10 minutos em compras individuais) para evitar overbooking.",
          "Sobre o valor facial do ingresso incide a Taxa de Conveniência MOOVA (quando aplicável e não isenta pelo plano Moova Pass), informada de forma transparente antes da confirmação do pagamento. A transação opera com Split Financeiro automático junto aos gateways parceiros (Mercado Pago, Asaas e Stripe), direcionando o valor líquido do ingresso diretamente ao Organizador e a taxa de intermediação à MOOVA, sobre a qual é emitida a respectiva Nota Fiscal de Serviços.",
        ],
      },
      {
        heading: "4. Ingresso Nominal, QR Code Dinâmico (TOTP), Transferência e Revenda Oficial",
        paragraphs: [
          "Todo ingresso emitido na MOOVA é nominal e protegido por tecnologia antifraude de QR Code Dinâmico (TOTP renovado a cada 15 segundos). Capturas de tela (prints) ou cópias estáticas não serão aceitas na portaria.",
          "O titular pode transferir o ingresso gratuitamente para outro usuário cadastrado até o limite de horário definido pelo evento, ou disponibilizá-lo na Fila Oficial de Revenda da MOOVA. A comercialização de ingressos fora dos canais oficiais da MOOVA é expressamente proibida e pode resultar no cancelamento sumário do título sem direito a reembolso.",
        ],
      },
      {
        heading: "5. Clube Moova Pass, Cashback (Moovs) e Sorteios",
        paragraphs: [
          "A assinatura do Moova Pass (planos Club e Black) concede benefícios conforme o plano contratado (desconto ou isenção de taxa de conveniência, pré-venda, benefícios em restaurantes e participação em sorteios exclusivos), com renovação periódica cancelável a qualquer momento sem multa.",
          "Os créditos de cashback ('Moovs') têm equivalência de 100 Moovs = R$ 1,00, são pessoais e intransferíveis, não conversíveis em espécie, possuem prazo de validade de 30 (trinta) dias corridos e trava mínima de resgate em pedidos a partir de R$ 50,00 ou conforme regras de vouchers em restaurantes parceiros.",
        ],
      },
      {
        heading: "6. Conduta em 'Minha Galera' e 'Companhia de Rolê'",
        paragraphs: [
          "As funcionalidades sociais da MOOVA têm finalidade exclusiva de socialização, formação de amizades, organização de grupos e rateio de ingressos/mesas. É terminantemente proibido assédio, discriminação, discurso de ódio, spam ou qualquer conduta ilícita, sujeitando o infrator ao banimento imediato e comunicação às autoridades competentes.",
        ],
      },
      {
        heading: "7. Da Carteira Digital (/wallet), Saldo Cashless e Créditos Promocionais (Moovs)",
        paragraphs: [
          "7.1. Composição da Carteira Digital: A Carteira Digital disponibilizada na plataforma MOOVA (/wallet) possui duas naturezas distintas de saldo, exibidas de forma segregada no extrato do Usuário: (a) Saldo Cashless (Recarga em Moeda Corrente): valores em Reais (R$) aportados diretamente pelo Usuário via Pix, cartão de crédito/débito ou outros meios aceitos, destinados à aquisição de ingressos, produtos no Bar Digital (/bar), Loja de Merch, reservas gastronômicas, fotos oficiais e demais serviços do ecossistema MOOVA; (b) Moovs (Créditos de Cashback, Fidelidade e Bônus): pontos ou créditos promocionais concedidos gratuitamente pela MOOVA ou por parceiros em razão de programas de cashback, campanhas promocionais, indicações, assinaturas do Clube Moova Pass ou ações de relacionamento.",
          "7.2. Natureza de Arranjo Fechado e Não Conversibilidade Bancária: A Carteira Digital MOOVA não constitui conta bancária, conta de pagamento de livre movimentação ou produto de investimento, não rendendo juros ou correção monetária e não permitindo transferências ou saques instantâneos (Pix de saída) para contas de terceiros ou para uso fora do ecossistema MOOVA.",
          "7.3. Regras de Uso e Não Saque de Moovs: Os créditos registrados como Moovs possuem caráter estritamente promocional e de fidelidade, sendo: (a) intransferíveis entre contas, salvo se expressamente autorizado por funcionalidade específica; (b) não conversíveis em dinheiro e não passíveis de saque, reembolso ou estorno em moeda corrente sob qualquer hipótese; (c) utilizáveis exclusivamente como abatimento ou forma de pagamento interna em compras elegíveis na plataforma MOOVA.",
          "7.4. Utilização e Devolução de Saldo Cashless Remanescente: O Saldo Cashless recarregado pelo Usuário permanece disponível por prazo indeterminado para utilização integral em qualquer produto ou serviço do ecossistema MOOVA. Após o término de um evento, o Usuário poderá optar voluntariamente por converter seu Saldo Cashless remanescente em Moovs (mediante bonificação promocional exibida na plataforma, ex: +10%), passando o valor convertido a seguir integralmente a Cláusula 7.3. Caso não deseje utilizar o Saldo Cashless remanescente e opte pelo encerramento do saldo/conta, poderá solicitar a devolução do valor efetivamente recarregado e não consumido pelos canais oficiais (/ajuda ou /contato), com estorno exclusivo para a mesma titularidade (CPF) e, sempre que possível, pelo mesmo meio de pagamento original, descontados eventuais bônus promocionais atrelados à recarga, em até 10 (dez) dias úteis.",
          "7.5. Prevenção à Fraude e Trava de Segurança: Visando à segurança do Usuário e à prevenção de fraudes e chargeback, a plataforma poderá reter temporariamente movimentações suspeitas e impedir a exclusão definitiva da conta/biometria enquanto houver ingressos ativos futuros ou saldo Cashless igual ou superior a R$ 10,00 (dez reais), até a devida utilização ou solicitação de estorno regular pelo titular.",
        ],
      },
      {
        heading: "8. Propriedade Intelectual e Foro",
        paragraphs: [
          "Marcas, layouts, códigos-fonte, textos editoriais e bancos de dados da MOOVA são protegidos pela legislação de propriedade intelectual. Estes Termos são regidos pelas leis da República Federativa do Brasil, ficando eleito o foro da comarca do domicílio do Consumidor para dirimir eventuais controvérsias, nos termos do art. 101, I, do CDC.",
        ],
      },
    ],
  },
  privacidade: {
    slug: "privacidade",
    title: "Política de Privacidade e Proteção de Dados (LGPD)",
    subtitle:
      "Transparência completa sobre coleta, tratamento, bases legais, segurança e direitos dos titulares conforme a Lei nº 13.709/2018.",
    updatedAt: "15 de Dezembro de 2026 • Conformidade LGPD",
    sections: [
      {
        heading: "1. Controlador e Encarregado de Dados (DPO)",
        paragraphs: [
          "A MOOVA TICKETS TECNOLOGIA LTDA. atua como Controladora dos dados pessoais tratados no âmbito da plataforma. Para exercer quaisquer direitos previstos na LGPD ou esclarecer dúvidas sobre privacidade, contate nosso Encarregado pelo Tratamento de Dados Pessoais (DPO) através do canal oficial /contato ou pelo e-mail privacidade@moovatickets.com.br.",
        ],
      },
      {
        heading: "2. Dados Pessoais Coletados",
        paragraphs: [
          "Dados Cadastrais e de Identificação: nome completo, CPF, e-mail, telefone celular, data de nascimento e foto de perfil (opcional). Dados Transacionais: histórico de pedidos, ingressos emitidos, reservas em restaurantes, movimentação de Moovs e status de assinatura Moova Pass.",
          "Dados de Pagamento: processados diretamente em ambiente criptografado PCI-DSS pelos gateways parceiros (Mercado Pago, Asaas e Stripe). A MOOVA armazena apenas tokens de referência, bandeira e os 4 últimos dígitos do cartão, nunca o número completo ou código CVV.",
          "Dados de Navegação e Geolocalização: endereço IP, logs de acesso (conforme Marco Civil da Internet — Lei nº 12.965/2014), preferências de tema/cidade e localização aproximada/GPS mediante consentimento expresso do dispositivo.",
        ],
      },
      {
        heading: "3. Finalidades e Bases Legais (Art. 7º da LGPD)",
        paragraphs: [
          "Execução de Contrato (Art. 7º, V): emissão nominal de ingressos, validação de QR Code TOTP na portaria (inclusive em modo offline criptografado), gestão de reservas e entrega de benefícios do Moova Pass.",
          "Prevenção à Fraude e Segurança (Art. 7º, IX e Art. 11, II, 'g'): análise antifraude em transações Pix e cartão, bloqueio de cambismo e proteção da integridade da plataforma.",
          "Cumprimento de Obrigação Legal ou Regulatória (Art. 7º, II): emissão de notas fiscais de intermediação, guarda de registros de acesso por 6 meses (Marco Civil) e atendimento a ordens judiciais.",
          "Consentimento (Art. 7º, I): envio de comunicações promocionais, notificações push, participação em 'Companhia de Rolê' e uso de geolocalização precisa.",
        ],
      },
      {
        heading: "4. Compartilhamento Estrito de Dados",
        paragraphs: [
          "A MOOVA nunca comercializa dados pessoais. O compartilhamento ocorre apenas quando estritamente necessário com: (a) o Organizador/Restaurante do evento ou reserva adquirida, limitado aos dados indispensáveis para controle de acesso e check-in; (b) gateways de pagamento e antifraude certificados; (c) provedores de infraestrutura em nuvem com cláusulas contratuais padrão de segurança; e (d) autoridades públicas mediante requisição legal.",
        ],
      },
      {
        heading: "5. Segurança da Informação e Retenção",
        paragraphs: [
          "Adotamos criptografia em trânsito (TLS 1.3) e em repouso (AES-256 para segredos TOTP), segregação de acessos, trilhas de auditoria e backups criptografados. Os dados são mantidos apenas pelo prazo necessário ao cumprimento das finalidades descritas ou obrigações legais/fiscais (em regra, até 5 anos para registros fiscais e transacionais).",
        ],
      },
      {
        heading: "6. Direitos do Titular (Art. 18 da LGPD)",
        paragraphs: [
          "Você tem direito garantido de solicitar a qualquer momento: confirmação da existência de tratamento; acesso e cópia dos dados; correção de dados incompletos ou desatualizados; anonimização, bloqueio ou eliminação de dados desnecessários; portabilidade; revogação do consentimento; e oposição ao tratamento em desconformidade com a lei.",
        ],
      },
    ],
  },
  consumidor: {
    slug: "consumidor",
    title: "Informações para o Consumidor (CDC & Meia-Entrada)",
    subtitle:
      "Direito de arrependimento, regras de cancelamento, reembolso, meia-entrada (Lei nº 12.933/2013) e atendimento.",
    updatedAt: "15 de Dezembro de 2026 • Código de Defesa do Consumidor",
    sections: [
      {
        heading: "1. Direito de Arrependimento (Art. 49 do CDC)",
        paragraphs: [
          "Nas compras realizadas fora do estabelecimento comercial (site ou aplicativo MOOVA), o Consumidor tem o direito de desistir da compra no prazo de até 7 (sete) dias corridos contados da data da confirmação do pagamento, desde que a solicitação seja feita com antecedência mínima de 48 (quarenta e oito) horas antes do início do evento.",
          "O reembolso integral será processado pelo mesmo meio de pagamento utilizado (estorno via Pix em até 2 dias úteis ou estorno na fatura do cartão de crédito conforme ciclo da operadora, em até 2 faturas subsequentes). Eventuais Moovs utilizados na compra são integralmente devolvidos à carteira.",
        ],
      },
      {
        heading: "2. Cancelamento ou Adiamento pelo Organizador",
        paragraphs: [
          "Em caso de cancelamento definitivo do evento pelo Organizador, o Consumidor será notificado por e-mail e terá direito à restituição integral do valor pago ou conversão em créditos Moovs com bônus promocional, à sua livre escolha.",
          "Em caso de adiamento ou alteração substancial de data/local, o ingresso permanece válido para a nova data, assegurado ao Consumidor o direito de solicitar reembolso caso não possa comparecer.",
        ],
      },
      {
        heading: "3. Lei da Meia-Entrada (Lei Federal nº 12.933/2013)",
        paragraphs: [
          "A cota legal de 40% (quarenta por cento) de ingressos de meia-entrada é garantida para: estudantes portadores da Carteira de Identificação Estudantil (CIE) válida; idosos com idade igual ou superior a 60 anos; pessoas com deficiência (PCD) e seu acompanhante quando necessário; e jovens de 15 a 29 anos de baixa renda inscritos no CadÚnico (ID Jovem), além de benefícios previstos em leis estaduais/distritais (como doadores de sangue e professores no DF).",
          "A comprovação documental original com foto é obrigatória no momento do acesso na portaria. Na ausência de documento válido, o ingresso poderá ser bloqueado ou exigida a complementação do valor para inteira conforme política do Organizador.",
        ],
      },
      {
        heading: "4. Formas de Pagamento e Parcelamento",
        paragraphs: [
          "Aceitamos Pix com aprovação instantânea (via Webhook certificado) e Cartões de Crédito das bandeiras Visa, Mastercard, American Express, Elo e Hipercard, com opção de parcelamento em até 10x (sujeito a juros da operadora exibidos claramente antes da conclusão) e divisão do valor em até 3 cartões de crédito diferentes.",
        ],
      },
      {
        heading: "5. Carteira Digital (/wallet), Cashless, Moovs e Devolução de Recarga",
        paragraphs: [
          "A Carteira Digital MOOVA opera em arranjo fechado com saldos separados entre Saldo Cashless (valores em Reais recarregados pelo consumidor) e Moovs (créditos promocionais de cashback/fidelidade não sacáveis).",
          "Após o evento, o consumidor pode usar seu saldo Cashless normalmente em novos ingressos, bares, loja e restaurantes parceiros, convertê-lo voluntariamente em Moovs com bônus promocional ou solicitar o estorno do saldo Cashless recarregado e não utilizado em /ajuda ou /contato, para a mesma titularidade (CPF), em até 10 (dez) dias úteis, descontados eventuais bônus concedidos.",
        ],
      },
      {
        heading: "6. Canais de Atendimento ao Consumidor",
        paragraphs: [
          "Nosso suporte funciona todos os dias pelo WhatsApp oficial, pela Central de Ajuda (/ajuda) e pelo formulário /contato. Em caso de dúvida sobre cobranças, estornos ou validação de ingresso, tenha em mãos o código do pedido.",
        ],
      },
    ],
  },
  cookies: {
    slug: "cookies",
    title: "Política de Cookies e Tecnologias Semelhantes",
    subtitle:
      "Como utilizamos cookies, localStorage e identificadores técnicos para segurança, desempenho e personalização.",
    updatedAt: "15 de Dezembro de 2026",
    sections: [
      {
        heading: "1. O que são Cookies?",
        paragraphs: [
          "Cookies são pequenos arquivos de texto armazenados no seu navegador ou dispositivo quando você visita a MOOVA. Eles permitem reconhecer suas preferências, manter sua sessão autenticada com segurança e garantir o funcionamento correto do carrinho e do checkout.",
        ],
      },
      {
        heading: "2. Categorias de Cookies que Utilizamos",
        paragraphs: [
          "Cookies Estritamente Necessários (sempre ativos): indispensáveis para autenticação, proteção CSRF, reserva temporária de ingressos no carrinho, prevenção a fraudes no pagamento e balanceamento de carga.",
          "Cookies de Preferências e Acessibilidade: memorizam sua cidade selecionada, modo de visualização (Light Mode / Dark Mode), tamanho de fonte e alto contraste definidos no painel de Acessibilidade (Alt+P).",
          "Cookies Analíticos e de Desempenho: auxiliam na medição de velocidade das páginas, detecção de erros técnicos e compreensão agregada de quais eventos e guias editoriais são mais relevantes para cada cidade.",
        ],
      },
      {
        heading: "3. Gestão e Desativação de Cookies",
        paragraphs: [
          "Você pode bloquear ou excluir cookies a qualquer momento nas configurações do seu navegador (Chrome, Safari, Firefox, Edge). Ressaltamos que a desativação de cookies estritamente necessários pode impedir a finalização de compras ou o acesso à Carteira Digital.",
        ],
      },
    ],
  },
};

async function LegalContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const doc = LEGAL_DOCS[slug] ?? LEGAL_DOCS.termos;

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#141416] pb-24">
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-zinc-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-bold text-zinc-600 hover:text-zinc-950"
          >
            <ArrowLeft className="w-4 h-4" /> Voltar para Home
          </Link>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700">
            <ShieldCheck className="w-4 h-4" /> Segurança Jurídica & LGPD
          </span>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 pt-10 space-y-8">
        {/* Navegação rápida entre os 4 documentos */}
        <nav className="flex flex-wrap gap-2">
          {Object.values(LEGAL_DOCS).map((item) => (
            <Link
              key={item.slug}
              href={`/legal/${item.slug}`}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-colors ${
                item.slug === doc.slug
                  ? "bg-[#141416] text-white border-[#141416]"
                  : "bg-white text-zinc-600 border-zinc-200 hover:border-zinc-400"
              }`}
            >
              {item.title.split(" (")[0]}
            </Link>
          ))}
        </nav>

        <div className="space-y-2">
          <p className="text-xs font-bold text-zinc-500">{doc.updatedAt}</p>
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight">
            {doc.title}
          </h1>
          <p className="text-sm text-zinc-600">{doc.subtitle}</p>
        </div>

        <article className="rounded-3xl bg-white border border-zinc-200 p-6 sm:p-10 space-y-8 shadow-xs">
          {doc.sections.map((section) => (
            <section key={section.heading} className="space-y-3">
              <h2 className="text-lg font-black text-zinc-950">
                {section.heading}
              </h2>
              <div className="space-y-3 text-sm text-zinc-700 leading-relaxed">
                {section.paragraphs.map((p, idx) => (
                  <p key={idx}>{p}</p>
                ))}
              </div>
            </section>
          ))}
        </article>

        {/* Box DPO / Contato Legal */}
        <div className="rounded-2xl bg-zinc-900 text-white p-6 flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-400">
              Canal Oficial de Privacidade & Jurídico (DPO)
            </p>
            <p className="text-xs text-zinc-300">
              Dúvidas sobre LGPD, exclusão de dados ou direitos do consumidor? Fale com nosso Encarregado de Dados.
            </p>
          </div>
          <Link
            href="/contato"
            className="px-4 py-2.5 rounded-xl bg-white text-zinc-950 text-xs font-bold hover:bg-zinc-200 transition-colors"
          >
            Acionar DPO / Suporte
          </Link>
        </div>
      </main>
    </div>
  );
}

export default function LegalPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#FAF9F6] flex items-center justify-center text-sm font-bold">
          Carregando documento...
        </div>
      }
    >
      <LegalContent params={params} />
    </Suspense>
  );
}
