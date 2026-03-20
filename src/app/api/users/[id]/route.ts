import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/db";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";
import bcrypt from "bcryptjs";

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (session.user.role !== "Admin") {
    return NextResponse.json({ error: "Admin only" }, { status: 403 });
  }
  const { id } = await params;
  const body = await req.json();
  const updates: { name?: string; username?: string; passwordHash?: string; role?: string } = {};
  if (body.name != null) updates.name = body.name;
  if (body.username != null) updates.username = body.username;
  if (body.password != null) updates.passwordHash = await bcrypt.hash(body.password, 10);
  if (body.role != null) {
    if (!["Admin", "Seller", "Florist"].includes(body.role)) {
      return NextResponse.json({ error: "Invalid role" }, { status: 400 });
    }
    updates.role = body.role;
  }
  if (Object.keys(updates).length === 0) {
    return NextResponse.json({ error: "No updates provided" }, { status: 400 });
  }
  const [updated] = await db
    .update(users)
    .set(updates)
    .where(eq(users.id, parseInt(id, 10)))
    .returning();
  if (!updated) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }
  return NextResponse.json({ data: { id: updated.id, name: updated.name, username: updated.username, role: updated.role } });
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (session.user.role !== "Admin") {
    return NextResponse.json({ error: "Admin only" }, { status: 403 });
  }
  const { id } = await params;
  const targetId = parseInt(id, 10);
  if (String(session.user.id) === id) {
    return NextResponse.json({ error: "Cannot delete yourself" }, { status: 400 });
  }
  const [deleted] = await db.delete(users).where(eq(users.id, targetId)).returning();
  if (!deleted) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }
  return NextResponse.json({ data: deleted });
}
