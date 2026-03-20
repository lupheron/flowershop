import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/db";
import { waste, flowers, prizes, lents } from "@/db/schema";
import { eq } from "drizzle-orm";

const tables = { flower: flowers, prize: prizes, lent: lents } as const;

export async function GET() {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const data = await db.select().from(waste).orderBy(waste.loggedAt);
  return NextResponse.json({ data });
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = await req.json();
  const { itemType, itemId, itemName, quantity, reason, loggedBy } = body;

  if (!itemType || !itemId || !quantity) {
    return NextResponse.json(
      { error: "itemType, itemId and quantity are required" },
      { status: 400 }
    );
  }

  const table = tables[itemType as keyof typeof tables];
  if (!table) {
    return NextResponse.json(
      { error: "itemType must be flower, prize, or lent" },
      { status: 400 }
    );
  }

  const [item] = await db.select().from(table).where(eq(table.id, itemId)).limit(1);
  if (!item) {
    return NextResponse.json({ error: "Item not found" }, { status: 404 });
  }

  await db.insert(waste).values({
    itemType,
    itemId,
    itemName: itemName ?? item.name,
    quantity: Number(quantity),
    reason: reason ?? null,
    loggedBy: loggedBy ?? session.user.name ?? null,
  });

  await db
    .update(table)
    .set({ quantity: Math.max(0, item.quantity - Number(quantity)) })
    .where(eq(table.id, itemId));

  return NextResponse.json({ data: { success: true } });
}
