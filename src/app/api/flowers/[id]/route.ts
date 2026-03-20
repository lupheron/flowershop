import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/db";
import { flowers } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const body = await req.json();
  const updates: { quantity?: number; name?: string; costPrice?: string; arrivalDate?: string | null } = {};
  if (body.quantity != null) updates.quantity = Number(body.quantity);
  if (body.name != null) updates.name = body.name;
  if (body.costPrice != null) updates.costPrice = String(body.costPrice);
  if (body.arrivalDate !== undefined) updates.arrivalDate = body.arrivalDate ? String(body.arrivalDate).slice(0, 10) : null;
  if (Object.keys(updates).length === 0) {
    return NextResponse.json({ error: "No updates provided" }, { status: 400 });
  }

  const [updated] = await db
    .update(flowers)
    .set(updates)
    .where(eq(flowers.id, parseInt(id, 10)))
    .returning();

  if (!updated) {
    return NextResponse.json({ error: "Flower not found" }, { status: 404 });
  }

  return NextResponse.json({ data: updated });
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;

  const [deleted] = await db
    .delete(flowers)
    .where(eq(flowers.id, parseInt(id, 10)))
    .returning();

  if (!deleted) {
    return NextResponse.json({ error: "Flower not found" }, { status: 404 });
  }

  return NextResponse.json({ data: deleted });
}
