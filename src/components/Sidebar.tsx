"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import {
  LayoutDashboard,
  Package,
  Flower2,
  ShoppingCart,
  Truck,
  Trash2,
  BarChart3,
  Users,
  LogOut,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/inventory", label: "Inventory", icon: Package },
  { href: "/bouquets", label: "Bouquets", icon: Flower2 },
  { href: "/sales", label: "Sales", icon: ShoppingCart },
  { href: "/deliveries", label: "Deliveries", icon: Truck },
  { href: "/waste", label: "Waste", icon: Trash2 },
  { href: "/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/users", label: "Users", icon: Users, adminOnly: true },
];

interface SidebarProps {
  userName?: string | null;
  userRole?: string | null;
}

interface NavItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  adminOnly?: boolean;
}

export function Sidebar({ userName, userRole }: SidebarProps) {
  const pathname = usePathname();

  return (
    <aside className="fixed left-0 top-0 z-40 h-screen w-[220px] border-r border-[#2a302c] bg-[#141816]">
      <div className="flex h-full flex-col">
        <div className="flex h-16 items-center border-b border-[#2a302c] px-6">
          <span className="text-xl font-semibold text-[#7ec87a]">
            FloraOS
          </span>
        </div>
        <nav className="flex-1 space-y-1 px-3 py-4">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            const adminOnly = "adminOnly" in item && item.adminOnly;
            if (adminOnly && userRole !== "Admin") return null;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-zinc-400 transition-colors hover:bg-[#2a302c] hover:text-white",
                  isActive &&
                    "border-l-2 border-[#7ec87a] bg-[#2a302c] text-[#7ec87a]"
                )}
              >
                <Icon className="h-5 w-5" />
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="border-t border-[#2a302c] p-4">
          <div className="mb-2">
            <p className="text-sm font-medium text-white">{userName || "User"}</p>
            <Badge variant="outline" className="mt-1 text-xs">
              {userRole || "User"}
            </Badge>
          </div>
          <Button
            variant="ghost"
            size="sm"
            className="w-full justify-start text-zinc-400 hover:text-white"
            onClick={() => signOut({ callbackUrl: "/login" })}
          >
            <LogOut className="mr-2 h-4 w-4" />
            Sign out
          </Button>
        </div>
      </div>
    </aside>
  );
}
