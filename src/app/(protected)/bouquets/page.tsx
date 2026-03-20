import { db } from "@/db";
import { bouquets, bouquetItems, flowers } from "@/db/schema";
import { eq } from "drizzle-orm";
import { BouquetGrid } from "./BouquetGrid";
import { NewBouquetButton } from "./NewBouquetButton";

export default async function BouquetsPage() {
  const bouquetList = await db.select().from(bouquets);

  const withDetails = await Promise.all(
    bouquetList.map(async (b) => {
      const items = await db
        .select()
        .from(bouquetItems)
        .where(eq(bouquetItems.bouquetId, b.id));

      const composition = await Promise.all(
        items.map(async (bi) => {
          const [f] = await db
            .select()
            .from(flowers)
            .where(eq(flowers.id, bi.flowerId))
            .limit(1);
          return f ? `${bi.quantity}× ${f.name}` : "";
        })
      );

      const cost = await Promise.all(
        items.map(async (bi) => {
          const [f] = await db
            .select()
            .from(flowers)
            .where(eq(flowers.id, bi.flowerId))
            .limit(1);
          return f ? Number(f.costPrice) * bi.quantity : 0;
        })
      );
      const totalCost = cost.reduce((s, c) => s + c, 0);
      const sellingPrice = Number(b.sellingPrice);
      const margin =
        sellingPrice > 0 ? ((sellingPrice - totalCost) / sellingPrice) * 100 : 0;

      return {
        ...b,
        composition: composition.filter(Boolean).join(", "),
        cost: totalCost,
        margin,
      };
    })
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Bouquets</h1>
        <NewBouquetButton flowers={await db.select().from(flowers)} />
      </div>

      <BouquetGrid bouquets={withDetails} />
    </div>
  );
}
