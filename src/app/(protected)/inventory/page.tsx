import { db } from "@/db";
import { flowers, prizes, lents } from "@/db/schema";
import { StatCard } from "@/components/StatCard";
import { InventoryView } from "./InventoryView";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertTriangle } from "lucide-react";

const LOW_STOCK = 15;

export default async function InventoryPage() {
  const flowerList = await db.select().from(flowers);
  let prizeList: { id: number; name: string; quantity: number; costPrice: string }[] = [];
  let lentList: { id: number; name: string; quantity: number; costPrice: string }[] = [];
  try {
    [prizeList, lentList] = await Promise.all([
      db.select().from(prizes),
      db.select().from(lents),
    ]);
  } catch {
    // prizes/lents tables may not exist yet - run npm run db:push
  }

  const totalVarieties = flowerList.length + prizeList.length + lentList.length;
  const totalItems =
    flowerList.reduce((s, f) => s + f.quantity, 0) +
    prizeList.reduce((s, p) => s + p.quantity, 0) +
    lentList.reduce((s, l) => s + l.quantity, 0);
  const totalValue =
    flowerList.reduce((s, f) => s + f.quantity * Number(f.costPrice), 0) +
    prizeList.reduce((s, p) => s + p.quantity * Number(p.costPrice), 0) +
    lentList.reduce((s, l) => s + l.quantity * Number(l.costPrice), 0);

  const hasLowStock =
    flowerList.some((f) => f.quantity < LOW_STOCK) ||
    prizeList.some((p) => p.quantity < LOW_STOCK) ||
    lentList.some((l) => l.quantity < LOW_STOCK);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Inventory</h1>

      {hasLowStock && (
        <Alert variant="warning">
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle>Low Stock Alert</AlertTitle>
          <AlertDescription>
            Some items are below the 15 threshold. Consider restocking.
          </AlertDescription>
        </Alert>
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard title="Total Varieties" value={totalVarieties} />
        <StatCard title="Total Items" value={totalItems} />
        <StatCard
          title="Total Inventory Value"
          value={`$${totalValue.toFixed(2)}`}
        />
      </div>

      <InventoryView
        flowers={flowerList}
        prizes={prizeList}
        lents={lentList}
      />
    </div>
  );
}
