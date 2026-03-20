import { db } from "@/db";
import { waste, flowers, prizes, lents } from "@/db/schema";
import { eq } from "drizzle-orm";
import type { WasteEntry } from "@/types";
import { WasteTable } from "./WasteTable";
import { LogWasteButton } from "./LogWasteButton";
import { StatCard } from "@/components/StatCard";

const tables = { flower: flowers, prize: prizes, lent: lents } as const;

export default async function WastePage() {
  const [wasteRes, flowersRes] = await Promise.allSettled([
    db.select().from(waste),
    db.select().from(flowers),
  ]);
  const wasteList: WasteEntry[] = wasteRes.status === "fulfilled" ? wasteRes.value : [];
  const flowerList = flowersRes.status === "fulfilled" ? flowersRes.value : [];
  let prizeList: { id: number; name: string }[] = [];
  let lentList: { id: number; name: string }[] = [];
  try {
    [prizeList, lentList] = await Promise.all([
      db.select().from(prizes),
      db.select().from(lents),
    ]);
  } catch {
    // prizes/lents tables may not exist yet - run npm run db:push
  }

  const totalEntries = wasteList.length;
  const totalItems = wasteList.reduce((s, w) => s + w.quantity, 0);

  const wasteWithLoss = await Promise.all(
    wasteList.map(async (w) => {
      let costPerUnit = 0;
      if (w.itemType && w.itemId) {
        const table = tables[w.itemType as keyof typeof tables];
        if (table) {
          try {
            const [item] = await db.select().from(table).where(eq(table.id, w.itemId)).limit(1);
            costPerUnit = item ? Number(item.costPrice) : 0;
          } catch {
            // prize/lent table may not exist
          }
        }
      }
      const estimatedLoss = costPerUnit * w.quantity;
      return { ...w, estimatedLoss };
    })
  );

  const totalLoss = wasteWithLoss.reduce((s, w) => s + w.estimatedLoss, 0);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Waste Tracker</h1>
        <LogWasteButton
          flowers={flowerList}
          prizes={prizeList}
          lents={lentList}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard title="Total Entries" value={totalEntries} />
        <StatCard title="Total Items Wasted" value={totalItems} variant="destructive" />
        <StatCard
          title="Total Estimated $ Loss"
          value={`$${totalLoss.toFixed(2)}`}
          variant="destructive"
        />
      </div>

      <WasteTable waste={wasteWithLoss} />
    </div>
  );
}
