import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/db";
import { deliveries, flowers, prizes, lents } from "@/db/schema";
import { eq } from "drizzle-orm";

const tables = { flower: flowers, prize: prizes, lent: lents } as const;

export async function GET() {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const data = await db.select().from(deliveries).orderBy(deliveries.deliveredAt);
  return NextResponse.json({ data });
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = await req.json();
  const { itemType, itemId, itemName, quantity, costPrice, receivedBy, isNew } = body;

  if (!quantity || quantity <= 0) {
    return NextResponse.json(
      { error: "Quantity is required and must be positive" },
      { status: 400 }
    );
  }

  if (!itemType || !["flower", "prize", "lent"].includes(itemType)) {
    return NextResponse.json(
      { error: "itemType must be flower, prize, or lent" },
      { status: 400 }
    );
  }

  const table = tables[itemType as keyof typeof tables];
  let finalId: number;
  let finalName: string;
  let finalCost: number;

  if (isNew) {
    if (!itemName) {
      return NextResponse.json(
        { error: "itemName is required for new item" },
        { status: 400 }
      );
    }
    const [inserted] = await db
      .insert(table)
      .values({
        name: itemName,
        quantity: Number(quantity),
        costPrice: String(costPrice ?? 0),
      })
      .returning();
    finalId = inserted!.id;
    finalName = itemName;
    finalCost = costPrice ?? 0;
  } else {
    if (!itemId) {
      return NextResponse.json(
        { error: "itemId is required for existing item" },
        { status: 400 }
      );
    }
    const [item] = await db.select().from(table).where(eq(table.id, itemId)).limit(1);
    if (!item) {
      return NextResponse.json({ error: "Item not found" }, { status: 404 });
    }
    finalName = item.name;
    finalCost = costPrice ?? Number(item.costPrice);
    const updates: { quantity: number; costPrice?: string } = {
      quantity: item.quantity + Number(quantity),
    };
    if (costPrice != null) updates.costPrice = String(costPrice);
    await db.update(table).set(updates).where(eq(table.id, itemId));
    finalId = itemId;
  }

  await db.insert(deliveries).values({
    itemType,
    itemId: finalId,
    itemName: finalName,
    quantity: Number(quantity),
    costPrice: String(finalCost),
    receivedBy: receivedBy ?? session.user.name ?? null,
  });

  return NextResponse.json({ data: { success: true } });
}
