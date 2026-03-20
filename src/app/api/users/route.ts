import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/db";
import { users } from "@/db/schema";
import bcrypt from "bcryptjs";

export async function GET() {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (session.user.role !== "Admin") {
    return NextResponse.json({ error: "Admin only" }, { status: 403 });
  }
  const data = await db.select({ id: users.id, name: users.name, username: users.username, role: users.role, createdAt: users.createdAt }).from(users);
  return NextResponse.json({ data });
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (session.user.role !== "Admin") {
    return NextResponse.json({ error: "Admin only" }, { status: 403 });
  }
  const body = await req.json();
  const { name, username, password, role } = body;
  if (!username || !password || !role) {
    return NextResponse.json(
      { error: "username, password and role are required" },
      { status: 400 }
    );
  }
  if (!["Admin", "Seller", "Florist"].includes(role)) {
    return NextResponse.json(
      { error: "role must be Admin, Seller, or Florist" },
      { status: 400 }
    );
  }
  const passwordHash = await bcrypt.hash(password, 10);
  const [inserted] = await db
    .insert(users)
    .values({
      name: name ?? username,
      username,
      passwordHash,
      role,
    })
    .returning();
  return NextResponse.json({ data: { id: inserted!.id, name: inserted!.name, username: inserted!.username, role: inserted!.role } });
}
