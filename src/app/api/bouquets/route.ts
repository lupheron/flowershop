import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/db";
import { bouquets, bouquetItems } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function GET() {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const bouquetList = await db.select().from(bouquets).orderBy(bouquets.name);

  const withItems = await Promise.all(
    bouquetList.map(async (b) => {
      const items = await db
        .select()
        .from(bouquetItems)
        .where(eq(bouquetItems.bouquetId, b.id));
      return { ...b, items };
    })
  );

  return NextResponse.json({ data: withItems });
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const { name, sellingPrice, items } = body;

  if (!name || sellingPrice == null || !Array.isArray(items)) {
    return NextResponse.json(
      { error: "Name, sellingPrice, and items array are required" },
      { status: 400 }
    );
  }

  const allBouquets = await db.select({ id: bouquets.id }).from(bouquets);
  const maxId = allBouquets.length > 0 ? Math.max(...allBouquets.map((b) => b.id)) : 0;
  const barcode = `BQ${String(maxId + 1).padStart(3, "0")}`;

  const [bouquet] = await db
    .insert(bouquets)
    .values({
      name,
      sellingPrice: String(sellingPrice),
      barcode,
    })
    .returning();

  if (!bouquet) {
    return NextResponse.json({ error: "Failed to create bouquet" }, { status: 500 });
  }

  for (const item of items) {
    if (item.flowerId && item.quantity) {
      await db.insert(bouquetItems).values({
        bouquetId: bouquet.id,
        flowerId: item.flowerId,
        quantity: Number(item.quantity),
      });
    }
  }

  return NextResponse.json({ data: bouquet });
}
