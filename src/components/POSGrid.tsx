"use client";

import { cn } from "@/lib/utils";

export interface POSItem {
  id: number;
  name: string;
  price: number;
  cost?: number;
  barcode?: string;
  type: "bouquet" | "flower" | "prize" | "lent";
}

interface POSGridProps {
  items: POSItem[];
  onSelect: (item: POSItem) => void;
  type: "bouquet" | "flower" | "prize" | "lent";
  className?: string;
}

export function POSGrid({ items, onSelect, type, className }: POSGridProps) {
  return (
    <div
      className={cn(
        "grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4",
        className
      )}
    >
      {items.map((item) => (
        <button
          key={item.id}
          type="button"
          onClick={() => onSelect(item)}
          className="flex flex-col items-start rounded-lg border border-[#2a302c] bg-[#141816] p-4 text-left transition-colors hover:border-[#7ec87a] hover:bg-[#2a302c]"
        >
          <span className="font-medium text-white">{item.name}</span>
          <span className="mt-1 text-sm text-[#7ec87a]">
            ${Number(item.price).toFixed(2)}
          </span>
          {item.barcode && (
            <span className="mt-1 text-xs text-zinc-500">{item.barcode}</span>
          )}
        </button>
      ))}
    </div>
  );
}
