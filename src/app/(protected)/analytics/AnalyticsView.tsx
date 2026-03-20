"use client";

import { useState, useEffect } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { StatCard } from "@/components/StatCard";
import { BarChart } from "@/components/BarChart";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

const PERIODS = [
  { value: "today", label: "Today" },
  { value: "week", label: "Week" },
  { value: "month", label: "Month" },
  { value: "all", label: "All" },
];

interface AnalyticsData {
  revenue: number;
  cost: number;
  profit: number;
  margin: number;
  bestSellers: { label: string; value: number }[];
  wasteByFlower: { label: string; value: number }[];
  suggestions: { flower: string; reason: string }[];
}

export function AnalyticsView() {
  const [period, setPeriod] = useState("today");
  const [data, setData] = useState<AnalyticsData | null>(null);

  useEffect(() => {
    fetch(`/api/analytics?period=${period}`)
      .then((r) => r.json())
      .then((res) => setData(res.data))
      .catch(() => setData(null));
  }, [period]);

  if (!data) {
    return <p className="text-zinc-400">Loading analytics...</p>;
  }

  return (
    <div className="space-y-6">
      <Tabs value={period} onValueChange={setPeriod}>
        <TabsList>
          {PERIODS.map((p) => (
            <TabsTrigger key={p.value} value={p.value}>
              {p.label}
            </TabsTrigger>
          ))}
        </TabsList>

        {PERIODS.map((p) => (
          <TabsContent value={p.value} key={p.value} className="mt-6 space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              title="Revenue"
              value={`$${data.revenue.toFixed(2)}`}
              variant="success"
            />
            <StatCard title="Flower Cost" value={`$${data.cost.toFixed(2)}`} />
            <StatCard
              title="Profit"
              value={`$${data.profit.toFixed(2)}`}
              variant="success"
            />
            <StatCard
              title="Margin %"
              value={`${data.margin.toFixed(1)}%`}
              variant="success"
            />
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-lg border border-[#2a302c] bg-[#141816] p-4">
              <h2 className="mb-4 font-semibold">Best Sellers (by qty)</h2>
              <BarChart data={data.bestSellers} />
            </div>
            <div className="rounded-lg border border-[#2a302c] bg-[#141816] p-4">
              <h2 className="mb-4 font-semibold">Waste by Flower</h2>
              <BarChart data={data.wasteByFlower} />
            </div>
          </div>

          {data.suggestions.length > 0 && (
            <div className="space-y-4">
              <h2 className="font-semibold">Smart Pricing Suggestions</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                {data.suggestions.map((s, i) => (
                  <Alert key={i} variant="warning">
                    <AlertTitle>{s.flower}</AlertTitle>
                    <AlertDescription>{s.reason}</AlertDescription>
                  </Alert>
                ))}
              </div>
            </div>
          )}
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}
