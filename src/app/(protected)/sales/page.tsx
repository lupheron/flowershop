import { db } from "@/db";
import { bouquets, flowers, bouquetItems, prizes, lents } from "@/db/schema";
import { eq } from "drizzle-orm";
import { auth } from "@/lib/auth";
import { SalesPOS } from "./SalesPOS";

export default async function SalesPage() {
  const session = await auth();
  const bouquetList = await db.select().from(bouquets);
  const flowerList = await db.select().from(flowers);

  const bouquetItemsWithCost = await Promise.all(
    bouquetList.map(async (b) => {
      const items = await db
        .select()
        .from(bouquetItems)
        .where(eq(bouquetItems.bouquetId, b.id));
      let cost = 0;
      for (const bi of items) {
        const [f] = await db
          .select()
          .from(flowers)
          .where(eq(flowers.id, bi.flowerId))
          .limit(1);
        if (f) cost += Number(f.costPrice) * bi.quantity;
      }
      return {
        id: b.id,
        name: b.name,
        price: Number(b.sellingPrice),
        cost,
        barcode: b.barcode ?? undefined,
        type: "bouquet" as const,
      };
    })
  );

  let prizeList: { id: number; name: string; quantity: number; costPrice: string }[] = [];
  let lentList: { id: number; name: string; quantity: number; costPrice: string }[] = [];
  try {
    [prizeList, lentList] = await Promise.all([
      db.select().from(prizes),
      db.select().from(lents),
    ]);
  } catch {
    // Tables may not exist yet - run npm run db:push
  }

  const flowerItems = flowerList.map((f) => ({
    id: f.id,
    name: f.name,
    price: Number(f.costPrice),
    cost: Number(f.costPrice),
    type: "flower" as const,
  }));

  const prizeItems = prizeList.map((p) => ({
    id: p.id,
    name: p.name,
    price: Number(p.costPrice),
    cost: Number(p.costPrice),
    type: "prize" as const,
  }));

  const lentItems = lentList.map((l) => ({
    id: l.id,
    name: l.name,
    price: Number(l.costPrice),
    cost: Number(l.costPrice),
    type: "lent" as const,
  }));

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Sales POS</h1>
      <SalesPOS
        bouquets={bouquetItemsWithCost}
        flowers={flowerItems}
        prizes={prizeItems}
        lents={lentItems}
        sellerName={session?.user?.name ?? "Unknown"}
      />
    </div>
  );
}
