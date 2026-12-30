import { getServerLang } from "@/lib/server-lang";
import { MoovaLangProvider } from "@/lib/i18n";

export async function ServerLangBoundary({
  children,
}: {
  children: React.ReactNode;
}) {
  const lang = await getServerLang();
  return <MoovaLangProvider initialLang={lang}>{children}</MoovaLangProvider>;
}
