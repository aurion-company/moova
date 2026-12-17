import { Suspense } from "react";
import { getWalletPageData } from "@/lib/wallet-squad-data";
import { WalletClient } from "@/components/WalletClient";

async function WalletContent() {
  const data = await getWalletPageData();
  return <WalletClient data={data} />;
}

export default function WalletPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#0A0A0C] text-white flex items-center justify-center text-sm font-bold text-violet-400">
          Carregando Carteira Moova...
        </div>
      }
    >
      <WalletContent />
    </Suspense>
  );
}
