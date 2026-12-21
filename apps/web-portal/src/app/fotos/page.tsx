import type { Metadata } from "next";
import { MOOVA_PHOTO_ALBUMS } from "@/lib/moova-fotos-data";
import { MoovaFotosClient } from "@/components/MoovaFotosClient";

export const metadata: Metadata = {
  title: "MOOVA Fotos — Galeria Oficial com Match Facial 128d",
  description:
    "Encontre suas fotos oficiais de eventos em Brasília com IA facial 128d, proteção anti-IA, originais 4K no Cloudflare R2, desconto Moova Pass e abatimento 100% em Moovs.",
};

export default function MoovaFotosPage() {
  return <MoovaFotosClient albums={MOOVA_PHOTO_ALBUMS} />;
}
