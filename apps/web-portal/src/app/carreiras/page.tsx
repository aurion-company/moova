import Link from "next/link";
import { ArrowLeft, Briefcase, MapPin, ArrowUpRight } from "lucide-react";

const JOBS = [
  {
    title: "Engenheiro(a) Full-Stack Senior (Next.js + Prisma)",
    area: "Engenharia",
    location: "Brasília - DF ou Remoto",
    type: "Tempo integral",
  },
  {
    title: "Executivo(a) de Parcerias — Casas & Festivais",
    area: "Comercial B2B",
    location: "Brasília - DF (Híbrido)",
    type: "Tempo integral",
  },
  {
    title: "Curador(a) Editorial & Gastronomia",
    area: "Conteúdo & Comunidade",
    location: "Brasília - DF",
    type: "Tempo integral",
  },
  {
    title: "Product Designer (Web & Mobile)",
    area: "Design",
    location: "Remoto",
    type: "Tempo integral",
  },
];

export default function CarreirasPage() {
  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#141416] pb-20">
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-zinc-200">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-bold text-zinc-600 hover:text-zinc-950"
          >
            <ArrowLeft className="w-4 h-4" /> Voltar para Home
          </Link>
          <span className="text-xs font-bold text-zinc-500">Carreiras MOOVA</span>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 pt-12 space-y-10">
        <section className="max-w-2xl space-y-3">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-zinc-900 text-white text-[11px] font-bold uppercase tracking-wider">
            <Briefcase className="w-3.5 h-3.5" /> Trabalhe conosco
          </span>
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight">
            Construa o futuro do entretenimento no Brasil
          </h1>
          <p className="text-sm text-zinc-600 leading-relaxed">
            Estamos unindo bilheteria inteligente, gastronomia verificada e conexões reais fora das telas. Confira nossas vagas abertas:
          </p>
        </section>

        <section className="space-y-3">
          {JOBS.map((job) => (
            <div
              key={job.title}
              className="rounded-2xl bg-white border border-zinc-200 p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4 hover:border-zinc-400 transition-colors"
            >
              <div className="space-y-1">
                <p className="text-[11px] font-bold uppercase tracking-wider text-violet-600">
                  {job.area} • {job.type}
                </p>
                <h2 className="text-lg font-black">{job.title}</h2>
                <p className="text-xs text-zinc-500 inline-flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5" /> {job.location}
                </p>
              </div>
              <Link
                href="/contato"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#141416] hover:bg-zinc-800 text-white text-xs font-bold transition-colors"
              >
                Candidatar-se <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          ))}
        </section>
      </main>
    </div>
  );
}
