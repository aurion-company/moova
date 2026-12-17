import { Suspense } from "react";
import { getSquadsPageData } from "@/lib/wallet-squad-data";
import { SquadsClient } from "@/components/SquadsClient";

async function SquadsContent() {
  const data = await getSquadsPageData();
  return <SquadsClient data={data} />;
}

export default function SquadsPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#0A0A0C] text-white flex items-center justify-center text-sm font-bold text-violet-400">
          Carregando Moova Squads...
        </div>
      }
    >
      <SquadsContent />
    </Suspense>
  );
}
