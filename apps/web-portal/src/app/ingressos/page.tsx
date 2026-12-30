import { Suspense } from "react";
import type { Metadata } from "next";
import { getWalletPageData } from "@/lib/wallet-squad-data";
import { WalletClient } from "@/components/WalletClient";
import { MoovaLoadingScreen } from "@/components/MoovaLoadingScreen";

export const metadata: Metadata = {
  title: "Meus Ingressos | MOOVA",
  description:
    "Acesse seus ingressos com QR Code dinâmico TOTP, Modo Catraca Expressa, fichas do bar pré-venda e estacionamento oficial.",
};

async function TicketsContent() {
  const data = await getWalletPageData();
  return <WalletClient data={data} mode="TICKETS" />;
}

export default function IngressosPage() {
  return (
    <Suspense fallback={<MoovaLoadingScreen />}>
      <TicketsContent />
    </Suspense>
  );
}
