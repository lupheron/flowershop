import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { users } from "@/db/schema";
import { UsersView } from "./UsersView";

export default async function UsersPage() {
  const session = await auth();
  if (session?.user?.role !== "Admin") {
    redirect("/dashboard");
  }
  const userList = await db
    .select({ id: users.id, name: users.name, username: users.username, role: users.role, createdAt: users.createdAt })
    .from(users);
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">User Management</h1>
      <UsersView users={userList} />
    </div>
  );
}
