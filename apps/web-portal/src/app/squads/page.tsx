import { Suspense } from "react";
import { getSquadsPageData } from "@/lib/wallet-squad-data";
import { SquadsClient } from "@/components/SquadsClient";
import { MoovaLoadingScreen } from "@/components/MoovaLoadingScreen";

async function SquadsContent() {
  const data = await getSquadsPageData();
  return <SquadsClient data={data} />;
}

export default function SquadsPage() {
  return (
    <Suspense fallback={<MoovaLoadingScreen />}>
      <SquadsContent />
    </Suspense>
  );
}
