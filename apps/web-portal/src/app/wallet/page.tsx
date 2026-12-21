import { Suspense } from "react";
import { getWalletPageData } from "@/lib/wallet-squad-data";
import { WalletClient } from "@/components/WalletClient";
import { MoovaLoadingScreen } from "@/components/MoovaLoadingScreen";

async function WalletContent() {
  const data = await getWalletPageData();
  return <WalletClient data={data} />;
}

export default function WalletPage() {
  return (
    <Suspense fallback={<MoovaLoadingScreen />}>
      <WalletContent />
    </Suspense>
  );
}
