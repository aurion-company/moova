"use client";

import { useEffect, useState } from "react";
import { Sparkles } from "lucide-react";
import {
  getApprovedBlogDrafts,
  type DiscoveredBlogDraft,
} from "@/lib/content-agent-store";
import { useMoovaLang } from "@/lib/i18n";

export function ApprovedAgentBlogSection() {
  const lang = useMoovaLang();
  const [drafts, setDrafts] = useState<DiscoveredBlogDraft[]>([]);

  useEffect(() => {
    const sync = () => setDrafts(getApprovedBlogDrafts());
    sync();
    window.addEventListener("moova-content-agent-change", sync);
    return () => window.removeEventListener("moova-content-agent-change", sync);
  }, []);

  if (drafts.length === 0) return null;

  return (
    <section className="space-y-4">
      <div className="flex items-center gap-2 text-xs font-black uppercase tracking-widest text-violet-700 dark:text-violet-300">
        <Sparkles className="w-4 h-4" />
        {lang === "en"
          ? "Latest Stories Published by AI Editorial Agent"
          : lang === "es"
            ? "Novedades Publicadas por el Agente Editorial IA"
            : "Novidades Publicadas pelo Agente Editorial"}
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {drafts.map((post) => (
          <article
            key={post.id}
            className="rounded-3xl bg-white border border-[#E7E5E0] overflow-hidden shadow-sm flex flex-col justify-between"
          >
            <div>
              <div className="aspect-[16/9] overflow-hidden bg-zinc-100">
                <img
                  src={post.coverImageUrl}
                  alt={post.title}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-5 space-y-2">
                <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-600">
                  {post.categoryTag} • {post.readTime}
                </p>
                <h3 className="font-extrabold text-lg leading-snug text-[#141416]">
                  {post.title}
                </h3>
                <p className="text-xs text-zinc-600">{post.summary}</p>
              </div>
            </div>
            <div className="px-5 pb-5 pt-2 border-t border-zinc-100 text-[11px] text-zinc-500 space-y-1">
              {post.sections.map((sec) => (
                <p key={sec.heading}>
                  <strong className="text-zinc-800">{sec.heading}:</strong>{" "}
                  {sec.body}
                </p>
              ))}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
