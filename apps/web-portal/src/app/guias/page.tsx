import { Suspense } from "react";
import type { Metadata } from "next";
import { getServerLang } from "@/lib/server-lang";
import { MoovaLangProvider } from "@/lib/i18n";
import { GuiasBlogClientView } from "@/components/GuiasClientViews";
import { MoovaLoadingScreen } from "@/components/MoovaLoadingScreen";

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getServerLang();
  if (lang === "en") {
    return {
      title: "MOOVA Editorial Guides & Blog — Things to Do in Brasília & Brazil",
      description:
        "Weekly city itineraries, sunset rooftops, verified restaurant reviews, stand-up comedy lineups, and concert guides by MOOVA Magazine.",
    };
  }
  if (lang === "es") {
    return {
      title: "Guías Editoriales y Blog MOOVA — Qué hacer en Brasilia y Brasil",
      description:
        "Rutas de la semana, mejores rooftops, restaurantes con reseñas verificadas, cartelera de stand-up y conciertos de la revista digital MOOVA.",
    };
  }
  return {
    title: "Guias Editoriais & Blog MOOVA — O que fazer em Brasília e no Brasil",
    description:
      "Roteiros da semana, melhores rooftops, restaurantes com avaliações verificadas, agenda de stand-up, shows e dicas exclusivas da revista digital MOOVA.",
  };
}

async function GuiasContent() {
  const lang = await getServerLang();
  return (
    <MoovaLangProvider initialLang={lang}>
      <GuiasBlogClientView />
    </MoovaLangProvider>
  );
}

export default function GuiasBlogPage() {
  return (
    <Suspense fallback={<MoovaLoadingScreen />}>
      <GuiasContent />
    </Suspense>
  );
}
