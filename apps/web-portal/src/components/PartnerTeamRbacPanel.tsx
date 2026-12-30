"use client";

import { useState, useTransition } from "react";
import { ShieldCheck, UserPlus, Trash2, Users } from "lucide-react";
import {
  inviteOrgMemberAction,
  updateOrgMemberRoleAction,
  removeOrgMemberAction,
  type OrgMemberDTO,
  type OrgRoleCode,
} from "@/app/actions/org-member-actions";

const ROLE_META: Record<
  OrgRoleCode,
  { label: string; scope: string; badgeClass: string }
> = {
  OWNER: {
    label: "Proprietário",
    scope: "Controle total + Split & Conta Bancária",
    badgeClass: "bg-violet-500/20 text-violet-300 border-violet-500/40",
  },
  ADMIN: {
    label: "Administrador",
    scope: "Eventos, equipe, financeiro e reembolsos",
    badgeClass: "bg-fuchsia-500/20 text-fuchsia-300 border-fuchsia-500/40",
  },
  PRODUCER: {
    label: "Produtor",
    scope: "Lotes, mapas, promoters e borderô",
    badgeClass: "bg-sky-500/20 text-sky-300 border-sky-500/40",
  },
  FINANCE: {
    label: "Financeiro",
    scope: "Split, antecipação, CSV/PDF e NFC-e",
    badgeClass: "bg-emerald-500/20 text-emerald-300 border-emerald-500/40",
  },
  POS: {
    label: "PDV / Bar",
    scope: "Venda de fichas, bar e impressão 58mm",
    badgeClass: "bg-amber-500/20 text-amber-300 border-amber-500/40",
  },
  VALIDATOR: {
    label: "Portaria (Validador)",
    scope: "Scanner QR/NFC e check-in offline",
    badgeClass: "bg-lime-400/15 text-lime-300 border-lime-400/35",
  },
};

const ASSIGNABLE_ROLES: OrgRoleCode[] = [
  "ADMIN",
  "PRODUCER",
  "FINANCE",
  "POS",
  "VALIDATOR",
];

const INITIAL_DEMO_MEMBERS: OrgMemberDTO[] = [
  {
    id: "mem-owner-1",
    orgId: "org-eclipse-001",
    inviteEmail: "diretoria@eclipseproducoes.com.br",
    displayName: "Fellipe (Diretoria)",
    role: "OWNER",
    status: "ACTIVE",
    createdAt: "2026-11-01T12:00:00.000Z",
  },
  {
    id: "mem-fin-2",
    orgId: "org-eclipse-001",
    inviteEmail: "financeiro@eclipseproducoes.com.br",
    displayName: "Camila Souza",
    role: "FINANCE",
    status: "ACTIVE",
    createdAt: "2026-11-15T14:30:00.000Z",
  },
  {
    id: "mem-val-3",
    orgId: "org-eclipse-001",
    inviteEmail: "portaria01@eclipseproducoes.com.br",
    displayName: "Rafael Lima (Portaria)",
    role: "VALIDATOR",
    status: "ACTIVE",
    createdAt: "2026-12-01T18:00:00.000Z",
  },
];

export function PartnerTeamRbacPanel({
  orgId = "org-eclipse-001",
}: {
  orgId?: string;
}) {
  const [members, setMembers] = useState<OrgMemberDTO[]>(INITIAL_DEMO_MEMBERS);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<OrgRoleCode>("VALIDATOR");
  const [feedback, setFeedback] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleInvite(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const res = await inviteOrgMemberAction({
        orgId,
        displayName: name,
        email,
        role,
      });
      setFeedback(res.message);
      if (res.ok && res.member) {
        setMembers((prev) => {
          const exists = prev.some((m) => m.inviteEmail === res.member!.inviteEmail);
          if (exists) {
            return prev.map((m) =>
              m.inviteEmail === res.member!.inviteEmail ? res.member! : m
            );
          }
          return [res.member!, ...prev];
        });
        setName("");
        setEmail("");
      }
    });
  }

  function handleRoleChange(memberId: string, nextRole: OrgRoleCode) {
    startTransition(async () => {
      const res = await updateOrgMemberRoleAction(memberId, nextRole);
      if (res.ok) {
        setMembers((prev) =>
          prev.map((m) => (m.id === memberId ? { ...m, role: nextRole } : m))
        );
      }
      setFeedback(res.message);
    });
  }

  function handleRemove(memberId: string) {
    startTransition(async () => {
      const res = await removeOrgMemberAction(memberId);
      if (res.ok) {
        setMembers((prev) => prev.filter((m) => m.id !== memberId));
      }
      setFeedback(res.message);
    });
  }

  return (
    <div className="rounded-xl bg-[#141418] border border-white/10 p-5 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-bold flex items-center gap-2 text-white">
            <Users className="w-4 h-4 text-violet-400" />
            Equipe &amp; Permissões por Perfil (RBAC)
          </h2>
          <p className="text-xs text-zinc-400 mt-0.5">
            Adicione subadministradores, financeiro, operadores de PDV e equipe de portaria offline com escopo isolado.
          </p>
        </div>
        <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full bg-violet-500/15 text-violet-300 border border-violet-500/30">
          <ShieldCheck className="w-3.5 h-3.5" /> {members.length} acessos ativos
        </span>
      </div>

      {feedback && (
        <div className="rounded-xl bg-lime-400/10 border border-lime-400/30 px-3.5 py-2.5 text-xs text-lime-200 font-semibold">
          {feedback}
        </div>
      )}

      {/* Formulário de Convite */}
      <form
        onSubmit={handleInvite}
        className="grid grid-cols-1 md:grid-cols-12 gap-2.5 items-end"
      >
        <div className="md:col-span-3 space-y-1">
          <label className="text-[11px] font-semibold text-zinc-400">
            Nome do membro
          </label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Ex: Lucas (Bar 02)"
            className="w-full px-3 py-2 rounded-lg bg-[#0A0A0C] border border-white/10 text-xs text-white outline-none focus:border-violet-500"
          />
        </div>
        <div className="md:col-span-4 space-y-1">
          <label className="text-[11px] font-semibold text-zinc-400">
            E-mail de acesso
          </label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="membro@produtora.com.br"
            className="w-full px-3 py-2 rounded-lg bg-[#0A0A0C] border border-white/10 text-xs text-white outline-none focus:border-violet-500"
          />
        </div>
        <div className="md:col-span-3 space-y-1">
          <label className="text-[11px] font-semibold text-zinc-400">
            Perfil de acesso
          </label>
          <select
            value={role}
            onChange={(e) => setRole(e.target.value as OrgRoleCode)}
            className="w-full px-3 py-2 rounded-lg bg-[#0A0A0C] border border-white/10 text-xs text-white outline-none focus:border-violet-500"
          >
            {ASSIGNABLE_ROLES.map((r) => (
              <option key={r} value={r}>
                {ROLE_META[r].label}
              </option>
            ))}
          </select>
        </div>
        <div className="md:col-span-2">
          <button
            type="submit"
            disabled={isPending}
            className="w-full py-2 px-3 rounded-lg bg-violet-600 hover:bg-violet-500 text-white text-xs font-black inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
          >
            <UserPlus className="w-3.5 h-3.5" /> Convidar
          </button>
        </div>
      </form>

      {/* Lista de Membros */}
      <div className="divide-y divide-white/5 border border-white/10 rounded-xl overflow-hidden">
        {members.map((m) => {
          const meta = ROLE_META[m.role];
          return (
            <div
              key={m.id}
              className="p-3.5 bg-[#0F0F13] flex flex-wrap items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <p className="text-xs font-bold text-white flex items-center gap-2">
                  {m.displayName}
                  <span
                    className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full border ${meta.badgeClass}`}
                  >
                    {meta.label}
                  </span>
                </p>
                <p className="text-[11px] text-zinc-400 mt-0.5">
                  {m.inviteEmail} • <span className="text-zinc-500">{meta.scope}</span>
                </p>
              </div>

              {m.role !== "OWNER" && (
                <div className="flex items-center gap-2">
                  <select
                    value={m.role}
                    disabled={isPending}
                    onChange={(e) =>
                      handleRoleChange(m.id, e.target.value as OrgRoleCode)
                    }
                    className="px-2.5 py-1.5 rounded-lg bg-white/5 border border-white/10 text-[11px] font-semibold text-zinc-200 outline-none"
                  >
                    {ASSIGNABLE_ROLES.map((r) => (
                      <option key={r} value={r} className="bg-[#141418]">
                        {ROLE_META[r].label}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() => handleRemove(m.id)}
                    className="p-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 cursor-pointer"
                    title="Revogar acesso"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
