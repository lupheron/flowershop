import { auth } from "@/lib/auth";
import { db } from "@/db";
import { sales, flowers, waste } from "@/db/schema";
import { gte, desc } from "drizzle-orm";
import { StatCard } from "@/components/StatCard";
import { BarChart } from "@/components/BarChart";
import { RecentSalesTable } from "./RecentSalesTable";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertTriangle } from "lucide-react";

const LOW_STOCK_THRESHOLD = 15;

export default async function DashboardPage() {
  const session = await auth();
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const weekStart = new Date(today);
  weekStart.setDate(weekStart.getDate() - 7);

  const todaySales = await db
    .select()
    .from(sales)
    .where(gte(sales.soldAt, today));

  const todayRevenue = todaySales.reduce((s, r) => s + Number(r.price) * r.qty, 0);
  const todayCost = todaySales.reduce((s, r) => s + Number(r.cost) * r.qty, 0);
  const todayProfit = todayRevenue - todayCost;

  const flowerList = await db.select().from(flowers);
  const totalStems = flowerList.reduce((s, f) => s + f.quantity, 0);
  const lowStock = flowerList.filter((f) => f.quantity < LOW_STOCK_THRESHOLD);

  let weekWaste: { quantity: number }[] = [];
  try {
    weekWaste = await db
      .select()
      .from(waste)
      .where(gte(waste.loggedAt, weekStart.toISOString().slice(0, 10)));
  } catch {
    // waste table may not exist or schema mismatch - run npm run db:push
  }
  const wasteStems = weekWaste.reduce((s, w) => s + w.quantity, 0);

  const byBouquet: Record<string, number> = {};
  for (const s of todaySales) {
    if (s.type === "bouquet") {
      const key = s.itemName ?? `Bouquet ${s.itemId}`;
      byBouquet[key] = (byBouquet[key] ?? 0) + s.qty;
    }
  }
  const topBouquets = Object.entries(byBouquet)
    .map(([label, value]) => ({ label, value }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 5);

  const recentSales = await db
    .select()
    .from(sales)
    .orderBy(desc(sales.soldAt))
    .limit(5);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Dashboard</h1>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Today's Revenue"
          value={`$${todayRevenue.toFixed(2)}`}
          variant="success"
        />
        <StatCard
          title="Today's Profit"
          value={`$${todayProfit.toFixed(2)}`}
          variant="success"
        />
        <StatCard title="Total Stems in Stock" value={totalStems} />
        <StatCard
          title="Waste This Week"
          value={wasteStems}
          variant="destructive"
        />
      </div>

      {lowStock.length > 0 && (
        <Alert variant="warning">
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle>Low Stock Alert</AlertTitle>
          <AlertDescription>
            {lowStock.map((f) => `${f.name} (${f.quantity} stems)`).join(", ")}
          </AlertDescription>
        </Alert>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-lg border border-[#2a302c] bg-[#141816] p-4">
          <h2 className="mb-4 font-semibold">Top Bouquets by Sales</h2>
          <BarChart data={topBouquets} />
        </div>
        <div className="rounded-lg border border-[#2a302c] bg-[#141816] p-4">
          <h2 className="mb-4 font-semibold">Recent Sales</h2>
          <RecentSalesTable data={recentSales} />
        </div>
      </div>

      {lowStock.length > 0 && (
        <div className="rounded-lg border border-[#2a302c] bg-[#141816] p-4">
          <h2 className="mb-4 font-semibold">Low Stock (qty &lt; 15)</h2>
          <ul className="space-y-2">
            {lowStock.map((f) => (
              <li
                key={f.id}
                className="flex items-center justify-between rounded border border-[#2a302c] p-2"
              >
                <span>{f.name}</span>
                <Badge
                  variant={f.quantity < 8 ? "destructive" : "warning"}
                >
                  {f.quantity} stems
                </Badge>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
