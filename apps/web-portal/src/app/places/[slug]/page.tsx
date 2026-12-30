import { permanentRedirect } from "next/navigation";

export default async function PlaceRedirectPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  permanentRedirect(`/lugares/${slug}`);
}
