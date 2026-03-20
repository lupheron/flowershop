import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/db";
import { sales, waste, flowers, prizes, lents } from "@/db/schema";
import { gte } from "drizzle-orm";

function getDateFilter(period: string) {
  const now = new Date();
  let start: Date;
  switch (period) {
    case "today":
      start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      break;
    case "week":
      start = new Date(now);
      start.setDate(start.getDate() - 7);
      break;
    case "month":
      start = new Date(now);
      start.setMonth(start.getMonth() - 1);
      break;
    default:
      start = new Date(0);
  }
  return start;
}

export async function GET(req: Request) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const period = searchParams.get("period") ?? "all";
  const start = getDateFilter(period);

  const salesData =
    period === "all"
      ? await db.select().from(sales)
      : await db
          .select()
          .from(sales)
          .where(gte(sales.soldAt, start));

  const wasteData =
    period === "all"
      ? await db.select().from(waste)
      : await db
          .select()
          .from(waste)
          .where(gte(waste.loggedAt, start.toISOString().slice(0, 10)));

  let revenue = 0;
  let cost = 0;
  for (const s of salesData) {
    revenue += Number(s.price) * s.qty;
    cost += Number(s.cost) * s.qty;
  }

  const profit = revenue - cost;
  const margin = revenue > 0 ? (profit / revenue) * 100 : 0;

  const byItem: Record<string, number> = {};
  for (const s of salesData) {
    const key = s.itemName ?? `Item ${s.itemId}`;
    byItem[key] = (byItem[key] ?? 0) + s.qty;
  }
  const bestSellers = Object.entries(byItem)
    .map(([label, value]) => ({ label, value }))
    .sort((a, b) => b.value - a.value);

  const wasteByItem: Record<string, number> = {};
  for (const w of wasteData) {
    const key = w.itemName ?? `Item ${w.itemId}`;
    wasteByItem[key] = (wasteByItem[key] ?? 0) + w.quantity;
  }
  const wasteChart = Object.entries(wasteByItem).map(([label, value]) => ({
    label,
    value,
  }));

  const [flowerList, prizeList, lentList] = await Promise.all([
    db.select().from(flowers),
    db.select().from(prizes),
    db.select().from(lents),
  ]);
  const suggestions: { flower: string; reason: string }[] = [];

  const checkItem = (
    items: { id: number; name: string; quantity: number }[],
    type: string
  ) => {
    for (const item of items) {
      const qty = item.quantity;
      const sold = salesData
        .filter((s) => s.type === type && s.itemId === item.id)
        .reduce((sum, s) => sum + s.qty, 0);
      const wasted = wasteData
        .filter((w) => w.itemType === type && w.itemId === item.id)
        .reduce((sum, w) => sum + w.quantity, 0);
      if (qty > 30 || wasted > 5 || sold < 3) {
        let reason = "";
        if (qty > 30) reason = "Overstocked";
        else if (wasted > 5) reason = "High waste";
        else if (sold < 3) reason = "Slow moving";
        suggestions.push({
          flower: item.name,
          reason: `${reason}. Suggest 10-15% discount.`,
        });
      }
    }
  };
  checkItem(flowerList, "flower");
  checkItem(prizeList, "prize");
  checkItem(lentList, "lent");

  return NextResponse.json({
    data: {
      revenue,
      cost,
      profit,
      margin,
      bestSellers,
      wasteByFlower: wasteChart,
      suggestions,
    },
  });
}
