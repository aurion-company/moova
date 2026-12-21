import { Suspense } from "react";
import { getHomeData } from "@/lib/home-data";
import { HomeClient } from "@/components/HomeClient";
import { MoovaLoadingScreen } from "@/components/MoovaLoadingScreen";

async function ThemeContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const [{ slug }, data] = await Promise.all([params, getHomeData()]);
  return <HomeClient data={data} initialThemeSlug={slug} />;
}

export default function TemaPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense fallback={<MoovaLoadingScreen />}>
      <ThemeContent params={params} />
    </Suspense>
  );
}
