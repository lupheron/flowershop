import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/db";
import { bouquets } from "@/db/schema";
import { eq } from "drizzle-orm";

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
    .delete(bouquets)
    .where(eq(bouquets.id, parseInt(id, 10)))
    .returning();

  if (!deleted) {
    return NextResponse.json({ error: "Bouquet not found" }, { status: 404 });
  }

  return NextResponse.json({ data: deleted });
}
