import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/db";
import { flowers } from "@/db/schema";

export async function GET() {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const data = await db.select().from(flowers).orderBy(flowers.name);
  return NextResponse.json({ data });
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const { name, quantity = 0, costPrice, arrivalDate } = body;

  if (!name || costPrice == null) {
    return NextResponse.json(
      { error: "Name and costPrice are required" },
      { status: 400 }
    );
  }

  const [inserted] = await db
    .insert(flowers)
    .values({
      name,
      quantity: Number(quantity) || 0,
      costPrice: String(costPrice),
      arrivalDate: arrivalDate ? String(arrivalDate).slice(0, 10) : null,
    })
    .returning();

  return NextResponse.json({ data: inserted });
}
