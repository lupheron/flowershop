import { auth } from "@/lib/auth";
import { Sidebar } from "@/components/Sidebar";

export default async function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();

  return (
    <div className="flex min-h-screen">
      <Sidebar
        userName={session?.user?.name ?? undefined}
        userRole={session?.user?.role ?? undefined}
      />
      <main className="ml-[220px] flex-1 p-6">{children}</main>
    </div>
  );
}
