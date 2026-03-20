import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/db";
import { sales, flowers, bouquetItems, prizes, lents } from "@/db/schema";
import { eq, desc } from "drizzle-orm";

export async function GET(req: Request) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const limit = searchParams.get("limit");

  const data = limit
    ? await db
        .select()
        .from(sales)
        .orderBy(desc(sales.soldAt))
        .limit(parseInt(limit, 10))
    : await db.select().from(sales).orderBy(desc(sales.soldAt));

  return NextResponse.json({ data });
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const { cart, sellerName } = body;

  if (!Array.isArray(cart) || !sellerName) {
    return NextResponse.json(
      { error: "cart array and sellerName are required" },
      { status: 400 }
    );
  }

  try {
    for (const item of cart) {
      const { type, itemId, name, price, cost, qty } = item;

      await db.insert(sales).values({
        type,
        itemId,
        itemName: name,
        qty,
        price: String(price),
        cost: String(cost),
        sellerName,
      });

      if (type === "flower") {
        const [f] = await db.select().from(flowers).where(eq(flowers.id, itemId)).limit(1);
        if (f) {
          await db.update(flowers).set({ quantity: Math.max(0, f.quantity - qty) }).where(eq(flowers.id, itemId));
        }
      } else if (type === "prize") {
        const [p] = await db.select().from(prizes).where(eq(prizes.id, itemId)).limit(1);
        if (p) {
          await db.update(prizes).set({ quantity: Math.max(0, p.quantity - qty) }).where(eq(prizes.id, itemId));
        }
      } else if (type === "lent") {
        const [l] = await db.select().from(lents).where(eq(lents.id, itemId)).limit(1);
        if (l) {
          await db.update(lents).set({ quantity: Math.max(0, l.quantity - qty) }).where(eq(lents.id, itemId));
        }
      } else if (type === "bouquet") {
        const items = await db
          .select()
          .from(bouquetItems)
          .where(eq(bouquetItems.bouquetId, itemId));
        for (const bi of items) {
          const [f] = await db
            .select()
            .from(flowers)
            .where(eq(flowers.id, bi.flowerId))
            .limit(1);
          if (f) {
            const deduct = bi.quantity * qty;
            await db
              .update(flowers)
              .set({ quantity: Math.max(0, f.quantity - deduct) })
              .where(eq(flowers.id, bi.flowerId));
          }
        }
      }
    }

    return NextResponse.json({ data: { success: true } });
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: "Failed to process sale" },
      { status: 500 }
    );
  }
}
