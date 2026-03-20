"use client";

import { cn } from "@/lib/utils";

interface BouquetWithDetails {
  id: number;
  name: string;
  barcode: string | null;
  sellingPrice: string;
  composition: string;
  cost: number;
  margin: number;
}

interface BouquetGridProps {
  bouquets: BouquetWithDetails[];
}

export function BouquetGrid({ bouquets }: BouquetGridProps) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {bouquets.map((b) => (
        <div
          key={b.id}
          className="rounded-lg border border-[#2a302c] bg-[#141816] p-4"
        >
          <div className="flex items-start justify-between">
            <h3 className="font-semibold text-white">{b.name}</h3>
            {b.barcode && (
              <span className="text-xs text-zinc-500">{b.barcode}</span>
            )}
          </div>
          <p className="mt-2 text-sm text-zinc-400">
            {b.composition || "No flowers"}
          </p>
          <div className="mt-4 flex items-center justify-between border-t border-[#2a302c] pt-4">
            <div>
              <span className="text-lg font-semibold text-[#7ec87a]">
                ${Number(b.sellingPrice).toFixed(2)}
              </span>
              <span className="ml-2 text-sm text-zinc-500">
                Cost: ${b.cost.toFixed(2)}
              </span>
            </div>
            <span
              className={cn(
                "rounded px-2 py-0.5 text-sm font-medium",
                b.margin >= 30
                  ? "bg-[#7ec87a]/20 text-[#7ec87a]"
                  : "bg-[#f0a060]/20 text-[#f0a060]"
              )}
            >
              {b.margin.toFixed(0)}% margin
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}
