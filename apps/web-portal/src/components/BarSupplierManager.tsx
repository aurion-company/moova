"use client";

import { useMemo, useState } from "react";
import {
  Beer,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  Gift,
  Image as ImageIcon,
  KeyRound,
  Lock,
  Plus,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Unlock,
  Upload,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import {
  MOOVA_BAR_PHOTO_BASE,
  SAMPLE_SUPPLIER_EXCEL_CSV,
  parseBarSpreadsheetText,
  type ImportedBarProduct,
} from "@/lib/bar-product-catalog";

type BarRole = "PRODUTOR" | "COORDENADOR" | "FORNECEDOR_BAR";

interface BarSupplier {
  id: string;
  companyName: string;
  cnpj: string;
  contactName: string;
  email: string;
  whatsapp: string;
  role: "FORNECEDOR_BAR" | "COORDENADOR";
  accessPin: string;
  accessGranted: boolean;
}

interface BarCourtesyRecord {
  id: string;
  code: string;
  recipientName: string;
  reason: string;
  productName: string;
  qty: number;
  issuedByRole: BarRole;
  createdAt: string;
}

const INITIAL_SUPPLIERS: BarSupplier[] = [
  {
    id: "sup-1",
    companyName: "Prime Bebidas & Operações BSB",
    cnpj: "24.819.302/0001-44",
    contactName: "Rafael Almeida",
    email: "operacao@primebebidasbsb.com.br",
    whatsapp: "(61) 99812-3344",
    role: "FORNECEDOR_BAR",
    accessPin: "4482",
    accessGranted: true,
  },
  {
    id: "sup-2",
    companyName: "Coordenação Geral — Eclipse Open Air",
    cnpj: "38.112.904/0001-19",
    contactName: "Camila Duarte",
    email: "camila@eclipseproducoes.com.br",
    whatsapp: "(61) 99100-8899",
    role: "COORDENADOR",
    accessPin: "7790",
    accessGranted: true,
  },
];

function formatBRL(cents: number) {
  return (cents / 100).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

export function BarSupplierManager() {
  // Simulador de perfil logado para testar permissões ao vivo
  const [activeRole, setActiveRole] = useState<BarRole>("PRODUTOR");
  const canGrantCourtesy =
    activeRole === "PRODUTOR" || activeRole === "COORDENADOR";
  const canUnlockStock =
    activeRole === "PRODUTOR" || activeRole === "COORDENADOR";

  // 1. Fornecedores de Bar & Acessos
  const [suppliers, setSuppliers] = useState<BarSupplier[]>(INITIAL_SUPPLIERS);
  const [supCompany, setSupCompany] = useState("");
  const [supCnpj, setSupCnpj] = useState("");
  const [supContact, setSupContact] = useState("");
  const [supEmail, setSupEmail] = useState("");
  const [supWhatsapp, setSupWhatsapp] = useState("");
  const [supRole, setSupRole] = useState<"FORNECEDOR_BAR" | "COORDENADOR">(
    "FORNECEDOR_BAR"
  );

  // 2. Produtos importados via Excel/CSV com IA + Base de Fotos MOOVA
  const [products, setProducts] = useState<ImportedBarProduct[]>(() =>
    parseBarSpreadsheetText(SAMPLE_SUPPLIER_EXCEL_CSV, "sup-1")
  );
  const [excelPaste, setExcelPaste] = useState("");
  const [aiReading, setAiReading] = useState(false);

  // 3. Conferência Pré-Evento & Trava de Estoque + Desconto Antecipado
  const [stockLocked, setStockLocked] = useState(false);
  const [lockedMeta, setLockedMeta] = useState<string | null>(null);
  const [presaleEventSlug, setPresaleEventSlug] = useState(
    "eclipse-techno-setor-de-clubes"
  );
  const [globalPresaleDiscount, setGlobalPresaleDiscount] = useState(18);
  const [presaleCutoffHours, setPresaleCutoffHours] = useState(2);
  const [publishingMenu, setPublishingMenu] = useState(false);

  // 4. Combos / Bebidas Cortesia (Exclusivo Produtor e Coordenador)
  const [courtesies, setCourtesies] = useState<BarCourtesyRecord[]>([
    {
      id: "bc-1",
      code: "#CORT-BAR-8841",
      recipientName: "DJ Headliner (Camarim)",
      reason: "Rider Artístico",
      productName: "Combo Vodka Absolut + 5 Red Bull",
      qty: 1,
      issuedByRole: "PRODUTOR",
      createdAt: "Hoje • 17:40",
    },
  ]);
  const [cortRecipient, setCortRecipient] = useState("");
  const [cortReason, setCortReason] = useState("Artista / Camarim");
  const [cortProductId, setCortProductId] = useState(
    () => products[2]?.id ?? products[0]?.id ?? ""
  );
  const [cortQty, setCortQty] = useState(1);

  const [toast, setToast] = useState<string | null>(null);

  const checkedCount = useMemo(
    () => products.filter((p) => p.checkedOk).length,
    [products]
  );

  function showToast(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(null), 4500);
  }

  function handleAddSupplier(e: React.FormEvent) {
    e.preventDefault();
    if (!supCompany.trim() || !supEmail.trim()) return;
    const pin = String(Math.floor(1000 + Math.random() * 9000));
    const created: BarSupplier = {
      id: `sup-${Date.now()}`,
      companyName: supCompany.trim(),
      cnpj: supCnpj.trim() || "Não informado",
      contactName: supContact.trim() || "Responsável",
      email: supEmail.trim(),
      whatsapp: supWhatsapp.trim() || "-",
      role: supRole,
      accessPin: pin,
      accessGranted: true,
    };
    setSuppliers((prev) => [created, ...prev]);
    setSupCompany("");
    setSupCnpj("");
    setSupContact("");
    setSupEmail("");
    setSupWhatsapp("");
    showToast(
      `Fornecedor "${created.companyName}" cadastrado! Acesso liberado no painel com PIN ${pin}.`
    );
  }

  function toggleSupplierAccess(id: string) {
    setSuppliers((prev) =>
      prev.map((s) =>
        s.id === id ? { ...s, accessGranted: !s.accessGranted } : s
      )
    );
  }

  function runAiSpreadsheetImport(rawText: string, sourceLabel: string) {
    if (stockLocked) {
      showToast(
        "Estoque travado após conferência pré-evento! Apenas Produtor ou Coordenador pode destravar."
      );
      return;
    }
    setAiReading(true);
    setTimeout(() => {
      const parsed = parseBarSpreadsheetText(rawText, suppliers[0]?.id ?? "sup-1");
      setAiReading(false);
      if (parsed.length === 0) {
        showToast("Nenhum produto reconhecido na planilha. Use: Produto;Preco;Estoque.");
        return;
      }
      setProducts(parsed);
      setCortProductId(parsed[0].id);
      setExcelPaste("");
      showToast(
        `IA leu "${sourceLabel}": ${parsed.length} produtos carregados e associados automaticamente à Base de Fotos MOOVA!`
      );
    }, 350);
  }

  function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        runAiSpreadsheetImport(reader.result, file.name);
      }
    };
    reader.readAsText(file, "UTF-8");
    e.target.value = "";
  }

  function handleDownloadTemplate() {
    const blob = new Blob(["\uFEFF" + SAMPLE_SUPPLIER_EXCEL_CSV], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "modelo_fornecedor_bar_moova.csv";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  function updateProductStock(id: string, nextStock: number) {
    if (stockLocked) return;
    setProducts((prev) =>
      prev.map((p) =>
        p.id === id ? { ...p, checkedStock: Math.max(0, nextStock) } : p
      )
    );
  }

  function toggleProductChecked(id: string) {
    if (stockLocked) return;
    setProducts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, checkedOk: !p.checkedOk } : p))
    );
  }

  function handleLockPreEventStock() {
    setProducts((prev) => prev.map((p) => ({ ...p, checkedOk: true })));
    setStockLocked(true);
    const ts = new Date().toLocaleTimeString("pt-BR", {
      hour: "2-digit",
      minute: "2-digit",
    });
    setLockedMeta(`Conferido e travado por ${activeRole} às ${ts}`);
    showToast(
      "Conferência pré-evento concluída! Estoque TRAVADO para o início do evento."
    );
  }

  function handleUnlockStock() {
    if (!canUnlockStock) {
      showToast("Somente Produtor ou Coordenador pode destravar o estoque.");
      return;
    }
    setStockLocked(false);
    setLockedMeta(null);
    showToast("Estoque destravado pelo perfil autorizado.");
  }

  async function handlePublishPresaleMenu() {
    setPublishingMenu(true);
    try {
      const payloadItems = products.map((p) => {
        const presalePriceCents = Math.max(
          100,
          Math.round(p.priceCents * (1 - globalPresaleDiscount / 100))
        );
        return {
          name: p.name,
          category: p.category.toUpperCase(),
          onSitePriceCents: p.priceCents,
          presalePriceCents,
          presaleDiscountPercent: globalPresaleDiscount,
          stockQty: p.checkedStock,
          imageUrl: p.photoUrl,
          pickupStation: "Bar Pista Central",
        };
      });

      const res = await fetch("/api/bar-presale", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          eventSlug: presaleEventSlug,
          cutoffHoursBeforeEvent: presaleCutoffHours,
          items: payloadItems,
        }),
      });
      const data = await res.json();
      if (data?.ok) {
        showToast(
          `Cardápio publicado com -${globalPresaleDiscount}% OFF antecipado (encerra ${presaleCutoffHours}h antes do evento)! ${
            data.persisted ? "Salvo no PostgreSQL." : "Sincronizado no modo preview."
          }`
        );
      }
    } finally {
      setPublishingMenu(false);
    }
  }

  function handleIssueBarCourtesy(e: React.FormEvent) {
    e.preventDefault();
    if (!canGrantCourtesy) {
      showToast(
        "Acesso negado: apenas Produtor ou Coordenador podem liberar combos/bebidas cortesia."
      );
      return;
    }
    const targetProduct = products.find((p) => p.id === cortProductId);
    if (!cortRecipient.trim() || !targetProduct) return;

    const code = `#CORT-BAR-${Math.floor(1000 + Math.random() * 9000)}`;
    const newRec: BarCourtesyRecord = {
      id: `bc-${Date.now()}`,
      code,
      recipientName: cortRecipient.trim(),
      reason: cortReason,
      productName: targetProduct.name,
      qty: cortQty,
      issuedByRole: activeRole,
      createdAt: new Date().toLocaleTimeString("pt-BR", {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };
    setCourtesies((prev) => [newRec, ...prev]);
    // Deduz do estoque conferido
    setProducts((prev) =>
      prev.map((p) =>
        p.id === targetProduct.id
          ? { ...p, checkedStock: Math.max(0, p.checkedStock - cortQty) }
          : p
      )
    );
    setCortRecipient("");
    showToast(
      `Cortesia ${code} liberada (${cortQty}x ${targetProduct.name}) e abatida do estoque!`
    );
  }

  return (
    <div className="space-y-6 pt-4 border-t border-white/10">
      {/* Barra de Perfil Ativo (Controle de Permissão) */}
      <div className="rounded-2xl bg-gradient-to-r from-violet-950/60 via-[#141418] to-[#141418] border border-violet-500/30 p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-[11px] font-black uppercase tracking-wider text-violet-300 flex items-center gap-1.5">
            <Beer className="w-4 h-4" /> Gestão de Fornecedores de Bar, Planilha IA &amp; Trava de Estoque
          </p>
          <p className="text-xs text-zinc-400 mt-0.5">
            Teste os níveis de permissão abaixo (Fornecedor sobe Excel e confere estoque; Cortesias só Produtor/Coordenador).
          </p>
        </div>

        <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#0A0A0C] border border-white/10 text-xs">
          {(
            [
              { id: "PRODUTOR", label: "Produtor" },
              { id: "COORDENADOR", label: "Coordenador" },
              { id: "FORNECEDOR_BAR", label: "Fornecedor de Bar" },
            ] as const
          ).map((r) => (
            <button
              key={r.id}
              type="button"
              onClick={() => setActiveRole(r.id)}
              className={`px-3 py-1.5 rounded-lg font-bold transition-colors cursor-pointer ${
                activeRole === r.id
                  ? "bg-violet-600 text-white"
                  : "text-zinc-400 hover:text-white"
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      {toast && (
        <div className="rounded-xl bg-lime-400/15 border border-lime-400/30 px-4 py-2.5 text-xs font-bold text-lime-200 flex items-center justify-between">
          <span>{toast}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            className="cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
            <span className="sr-only">Fechar</span>
          </button>
        </div>
      )}

      {/* 1. CADASTRO DE FORNECEDORES DE BAR + LIBERAÇÃO DE ACESSO */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <form
          onSubmit={handleAddSupplier}
          className="lg:col-span-5 rounded-2xl bg-[#141418] border border-white/10 p-5 space-y-3"
        >
          <h3 className="text-sm font-black flex items-center gap-2">
            <UserPlus className="w-4 h-4 text-violet-400" />
            Cadastrar Fornecedor / Coordenador de Bar
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
            <input
              type="text"
              value={supCompany}
              onChange={(e) => setSupCompany(e.target.value)}
              placeholder="Empresa / Fornecedor *"
              className="sm:col-span-2 px-3 py-2 rounded-lg bg-[#0A0A0C] border border-white/10 outline-none focus:border-violet-500"
            />
            <input
              type="text"
              value={supCnpj}
              onChange={(e) => setSupCnpj(e.target.value)}
              placeholder="CNPJ"
              className="px-3 py-2 rounded-lg bg-[#0A0A0C] border border-white/10 outline-none focus:border-violet-500"
            />
            <input
              type="text"
              value={supContact}
              onChange={(e) => setSupContact(e.target.value)}
              placeholder="Responsável"
              className="px-3 py-2 rounded-lg bg-[#0A0A0C] border border-white/10 outline-none focus:border-violet-500"
            />
            <input
              type="email"
              value={supEmail}
              onChange={(e) => setSupEmail(e.target.value)}
              placeholder="E-mail de acesso *"
              className="px-3 py-2 rounded-lg bg-[#0A0A0C] border border-white/10 outline-none focus:border-violet-500"
            />
            <input
              type="text"
              value={supWhatsapp}
              onChange={(e) => setSupWhatsapp(e.target.value)}
              placeholder="WhatsApp"
              className="px-3 py-2 rounded-lg bg-[#0A0A0C] border border-white/10 outline-none focus:border-violet-500"
            />
            <select
              value={supRole}
              onChange={(e) =>
                setSupRole(e.target.value as "FORNECEDOR_BAR" | "COORDENADOR")
              }
              className="sm:col-span-2 px-3 py-2 rounded-lg bg-[#0A0A0C] border border-white/10 outline-none focus:border-violet-500"
            >
              <option value="FORNECEDOR_BAR">
                Fornecedor de Bar (sobe Excel, atualiza estoque, confere e trava)
              </option>
              <option value="COORDENADOR">
                Coordenador de Bar (também pode liberar combos/bebidas cortesia)
              </option>
            </select>
          </div>
          <button
            type="submit"
            disabled={activeRole === "FORNECEDOR_BAR"}
            className="w-full py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 disabled:opacity-40 text-white text-xs font-black cursor-pointer"
          >
            Cadastrar &amp; Liberar Acesso no Painel
          </button>
        </form>

        <div className="lg:col-span-7 rounded-2xl bg-[#141418] border border-white/10 p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-black flex items-center gap-2">
              <Users className="w-4 h-4 text-lime-400" />
              Acessos Liberados no Painel ({suppliers.length})
            </h3>
            <span className="text-[11px] text-zinc-400">
              PIN individual para operação no evento
            </span>
          </div>

          <div className="space-y-2.5 max-h-60 overflow-y-auto">
            {suppliers.map((sup) => (
              <div
                key={sup.id}
                className="rounded-xl bg-[#0A0A0C] border border-white/10 p-3 flex flex-wrap items-center justify-between gap-3 text-xs"
              >
                <div className="space-y-0.5 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-white truncate">
                      {sup.companyName}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-black ${
                        sup.role === "COORDENADOR"
                          ? "bg-amber-400/20 text-amber-300"
                          : "bg-sky-500/20 text-sky-300"
                      }`}
                    >
                      {sup.role === "COORDENADOR"
                        ? "Coordenador"
                        : "Fornecedor Bar"}
                    </span>
                  </div>
                  <p className="text-[11px] text-zinc-400">
                    {sup.contactName} • {sup.email} • CNPJ {sup.cnpj}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/5 border border-white/10 font-mono text-[11px] text-violet-300">
                    <KeyRound className="w-3 h-3" /> PIN {sup.accessPin}
                  </span>
                  <button
                    type="button"
                    disabled={activeRole === "FORNECEDOR_BAR"}
                    onClick={() => toggleSupplierAccess(sup.id)}
                    className={`px-3 py-1.5 rounded-lg text-[11px] font-black cursor-pointer disabled:opacity-40 ${
                      sup.accessGranted
                        ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                        : "bg-red-500/20 text-red-300 border border-red-500/30"
                    }`}
                  >
                    {sup.accessGranted ? "Acesso Ativo" : "Bloqueado"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 2. IMPORTADOR EXCEL/CSV COM IA + BASE PRÓPRIA DE FOTOS MOOVA */}
      <div className="rounded-2xl bg-[#141418] border border-white/10 p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="text-sm font-black flex items-center gap-2">
              <FileSpreadsheet className="w-4 h-4 text-lime-400" />
              Importar Planilha Excel / CSV do Fornecedor (IA + Base de Fotos MOOVA)
            </h3>
            <p className="text-xs text-zinc-400 mt-0.5">
              A IA lê o arquivo do fornecedor, identifica categoria, preço e estoque, e associa automaticamente a foto oficial da nossa{" "}
              <strong className="text-zinc-200">
                Base Própria ({MOOVA_BAR_PHOTO_BASE.length} famílias de produtos)
              </strong>
              .
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleDownloadTemplate}
              className="px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" /> Modelo Excel/CSV
            </button>
            <label className="px-3.5 py-2 rounded-xl bg-lime-400 hover:bg-lime-300 text-zinc-950 text-xs font-black inline-flex items-center gap-1.5 cursor-pointer">
              <Upload className="w-3.5 h-3.5" />
              Enviar Excel / CSV
              <input
                type="file"
                accept=".csv,.txt,.tsv,.xls,.xlsx"
                onChange={handleFileUpload}
                className="hidden"
              />
            </label>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5">
          <textarea
            rows={2}
            value={excelPaste}
            onChange={(e) => setExcelPaste(e.target.value)}
            placeholder="Ou cole linhas direto do Excel (ex: Heineken Long Neck;18,00;1200)..."
            className="flex-1 rounded-xl bg-[#0A0A0C] border border-white/10 p-3 text-xs font-mono text-zinc-200 outline-none focus:border-violet-500"
          />
          <button
            type="button"
            disabled={aiReading || (!excelPaste.trim() && stockLocked)}
            onClick={() =>
              runAiSpreadsheetImport(
                excelPaste.trim() || SAMPLE_SUPPLIER_EXCEL_CSV,
                excelPaste.trim() ? "Planilha colada" : "Planilha Exemplo Fornecedor"
              )
            }
            className="px-4 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 disabled:opacity-40 text-white text-xs font-black inline-flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
          >
            <Sparkles className="w-4 h-4" />
            {aiReading
              ? "IA lendo produtos..."
              : excelPaste.trim()
                ? "Ler com IA & Associar Fotos"
                : "Carregar Planilha Exemplo"}
          </button>
        </div>

        {/* 3. CONFERÊNCIA PRÉ-EVENTO & TRAVA DE ESTOQUE */}
        <div className="pt-2 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <h4 className="text-xs font-black uppercase tracking-wider text-zinc-300">
                Conferência de Estoque Pré-Evento ({checkedCount}/{products.length} conferidos)
              </h4>
              {stockLocked ? (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-500/35 text-emerald-300 text-[10px] font-black">
                  <Lock className="w-3 h-3" /> TRAVADO • {lockedMeta}
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-400/20 text-amber-300 text-[10px] font-black">
                  <Unlock className="w-3 h-3" /> Aguardando OK para travar
                </span>
              )}
            </div>

            {!stockLocked ? (
              <button
                type="button"
                onClick={handleLockPreEventStock}
                className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 text-xs font-black inline-flex items-center gap-1.5 cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                Dar OK &amp; Travar Estoque Pré-Evento
              </button>
            ) : (
              <button
                type="button"
                disabled={!canUnlockStock}
                onClick={handleUnlockStock}
                className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 disabled:opacity-40 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Unlock className="w-3.5 h-3.5" />
                Destravar (Produtor / Coordenador)
              </button>
            )}
          </div>

          <div className="rounded-xl border border-white/10 overflow-x-auto bg-[#0A0A0C]">
            <table className="w-full text-left text-xs min-w-[700px]">
              <thead className="bg-white/5 text-[10px] uppercase tracking-wider text-zinc-400">
                <tr>
                  <th className="px-3 py-2.5">Foto Base MOOVA</th>
                  <th className="px-3 py-2.5">Produto (Excel)</th>
                  <th className="px-3 py-2.5">Preço No Dia</th>
                  <th className="px-3 py-2.5 text-lime-300">
                    Antecipado (-{globalPresaleDiscount}%)
                  </th>
                  <th className="px-3 py-2.5">Estoque Planilha</th>
                  <th className="px-3 py-2.5">Estoque Conferido</th>
                  <th className="px-3 py-2.5 text-right">Conferência</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {products.map((item) => {
                  const presalePreview = Math.max(
                    100,
                    Math.round(item.priceCents * (1 - globalPresaleDiscount / 100))
                  );
                  return (
                  <tr key={item.id} className="hover:bg-white/[0.02]">
                    <td className="px-3 py-2.5">
                      <div className="flex items-center gap-2">
                        <img
                          src={item.photoUrl}
                          alt={item.name}
                          className="w-10 h-10 rounded-lg object-cover bg-zinc-900 border border-white/10"
                        />
                        <span className="text-[10px] text-zinc-500 hidden xl:inline-flex items-center gap-1">
                          <ImageIcon className="w-3 h-3 text-violet-400" />
                          {item.matchedPhotoLabel}
                        </span>
                      </div>
                    </td>
                    <td className="px-3 py-2.5">
                      <p className="font-bold text-white">{item.name}</p>
                      <span className="text-[10px] text-violet-300 font-semibold">
                        {item.category}
                      </span>
                    </td>
                    <td className="px-3 py-2.5 font-semibold text-zinc-300">
                      {formatBRL(item.priceCents)}
                    </td>
                    <td className="px-3 py-2.5 font-black text-lime-300">
                      {formatBRL(presalePreview)}
                    </td>
                    <td className="px-3 py-2.5 text-zinc-400">
                      {item.expectedStock} un
                    </td>
                    <td className="px-3 py-2.5">
                      <input
                        type="number"
                        disabled={stockLocked}
                        value={item.checkedStock}
                        onChange={(e) =>
                          updateProductStock(
                            item.id,
                            Number.parseInt(e.target.value || "0", 10)
                          )
                        }
                        className="w-24 px-2.5 py-1.5 rounded-lg bg-[#141418] border border-white/10 font-mono text-white disabled:opacity-50 outline-none focus:border-violet-500"
                      />
                    </td>
                    <td className="px-3 py-2.5 text-right">
                      <button
                        type="button"
                        disabled={stockLocked}
                        onClick={() => toggleProductChecked(item.id)}
                        className={`px-3 py-1.5 rounded-lg text-[11px] font-black cursor-pointer disabled:cursor-default ${
                          item.checkedOk
                            ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                            : "bg-white/5 text-zinc-400 border border-white/10 hover:text-white"
                        }`}
                      >
                        {item.checkedOk ? "Conferido" : "Marcar OK"}
                      </button>
                    </td>
                  </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* 3B. CONFIGURAR DESCONTO ANTECIPADO & PUBLICAR NA PÁGINA DO EVENTO */}
          <div className="rounded-xl bg-gradient-to-r from-lime-400/10 via-emerald-500/5 to-violet-600/10 border border-lime-400/30 p-4 flex flex-col lg:flex-row lg:items-end justify-between gap-4 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 flex-1">
              <label className="space-y-1">
                <span className="text-[10px] font-black uppercase text-lime-300">
                  Evento Vinculado (slug)
                </span>
                <input
                  type="text"
                  value={presaleEventSlug}
                  onChange={(e) => setPresaleEventSlug(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[#0A0A0C] border border-white/10 text-white font-mono text-[11px]"
                />
              </label>
              <label className="space-y-1">
                <span className="text-[10px] font-black uppercase text-lime-300">
                  Desconto Antecipado (%)
                </span>
                <input
                  type="number"
                  min={0}
                  max={50}
                  value={globalPresaleDiscount}
                  onChange={(e) =>
                    setGlobalPresaleDiscount(
                      Math.max(0, Math.min(50, Number(e.target.value) || 0))
                    )
                  }
                  className="w-full px-3 py-2 rounded-lg bg-[#0A0A0C] border border-lime-400/35 text-lime-300 font-black font-mono"
                />
              </label>
              <label className="space-y-1">
                <span className="text-[10px] font-black uppercase text-violet-300">
                  Encerrar Pré-venda (horas antes)
                </span>
                <input
                  type="number"
                  min={0}
                  max={48}
                  value={presaleCutoffHours}
                  onChange={(e) =>
                    setPresaleCutoffHours(
                      Math.max(0, Math.min(48, Number(e.target.value) || 0))
                    )
                  }
                  className="w-full px-3 py-2 rounded-lg bg-[#0A0A0C] border border-white/10 text-white font-mono"
                />
              </label>
            </div>

            <button
              type="button"
              disabled={publishingMenu}
              onClick={handlePublishPresaleMenu}
              className="px-5 py-2.5 rounded-xl bg-lime-400 hover:bg-lime-300 disabled:opacity-50 text-zinc-950 font-black text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
            >
              <Sparkles className="w-4 h-4" />
              {publishingMenu
                ? "Publicando..."
                : "Publicar Cardápio no Evento"}
            </button>
          </div>
        </div>
      </div>

      {/* 4. COMBOS & BEBIDAS CORTESIA — EXCLUSIVO PRODUTOR & COORDENADOR */}
      <div className="rounded-2xl bg-[#141418] border border-white/10 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-black flex items-center gap-2">
              <Gift className="w-4 h-4 text-amber-400" />
              Liberar Combos &amp; Bebidas Cortesia (Restrito)
            </h3>
            <p className="text-xs text-zinc-400 mt-0.5">
              Regra de auditoria: somente <strong>Produtor</strong> e{" "}
              <strong>Coordenador</strong> podem emitir cortesias de bar (dedução automática do estoque).
            </p>
          </div>
          <span
            className={`px-3 py-1 rounded-full text-[11px] font-black inline-flex items-center gap-1.5 ${
              canGrantCourtesy
                ? "bg-emerald-500/20 text-emerald-300"
                : "bg-red-500/20 text-red-300"
            }`}
          >
            {canGrantCourtesy ? (
              <>
                <ShieldCheck className="w-3.5 h-3.5" /> Liberado ({activeRole})
              </>
            ) : (
              <>
                <ShieldAlert className="w-3.5 h-3.5" /> Bloqueado para Fornecedor
              </>
            )}
          </span>
        </div>

        {!canGrantCourtesy ? (
          <div className="rounded-xl bg-red-500/10 border border-red-500/30 p-4 text-xs text-red-200 flex items-center gap-3">
            <Lock className="w-5 h-5 shrink-0 text-red-400" />
            <span>
              Seu perfil atual é <strong>Fornecedor de Bar</strong>. Por segurança
              financeira, apenas o <strong>Produtor</strong> ou o{" "}
              <strong>Coordenador do Evento</strong> podem liberar combos ou
              bebidas cortesia.
            </span>
          </div>
        ) : (
          <form
            onSubmit={handleIssueBarCourtesy}
            className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 text-xs"
          >
            <input
              type="text"
              value={cortRecipient}
              onChange={(e) => setCortRecipient(e.target.value)}
              placeholder="Beneficiário (ex: DJ / Camarote / Influenciador)"
              className="sm:col-span-4 px-3 py-2.5 rounded-xl bg-[#0A0A0C] border border-white/10 outline-none focus:border-violet-500"
            />
            <select
              value={cortProductId}
              onChange={(e) => setCortProductId(e.target.value)}
              className="sm:col-span-4 px-3 py-2.5 rounded-xl bg-[#0A0A0C] border border-white/10 outline-none focus:border-violet-500"
            >
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.checkedStock} un)
                </option>
              ))}
            </select>
            <input
              type="number"
              min={1}
              max={20}
              value={cortQty}
              onChange={(e) => setCortQty(Number(e.target.value) || 1)}
              className="sm:col-span-1 px-3 py-2.5 rounded-xl bg-[#0A0A0C] border border-white/10 outline-none focus:border-violet-500"
            />
            <button
              type="submit"
              className="sm:col-span-3 py-2.5 px-4 rounded-xl bg-amber-400 hover:bg-amber-300 text-zinc-950 font-black inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Liberar Cortesia
            </button>
          </form>
        )}

        {/* Cortesias Emitidas */}
        <div className="space-y-2">
          {courtesies.map((c) => (
            <div
              key={c.id}
              className="rounded-xl bg-[#0A0A0C] border border-white/10 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs"
            >
              <div>
                <span className="font-mono font-black text-amber-300 mr-2">
                  {c.code}
                </span>
                <span className="font-bold text-white">{c.recipientName}</span>
                <span className="text-zinc-400 ml-2">
                  • {c.qty}x {c.productName} ({c.reason})
                </span>
              </div>
              <span className="text-[11px] text-zinc-400">
                Autorizado por <strong className="text-zinc-200">{c.issuedByRole}</strong> • {c.createdAt}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
