"use client";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { CartItem } from "@/types";

interface CartPanelProps {
  items: CartItem[];
  onRemove: (index: number) => void;
  onUpdateQty: (index: number, qty: number) => void;
  onComplete: () => void;
  className?: string;
}

export function CartPanel({
  items,
  onRemove,
  onUpdateQty,
  onComplete,
  className,
}: CartPanelProps) {
  const total = items.reduce((sum, i) => sum + i.price * i.qty, 0);

  return (
    <div
      className={cn(
        "flex flex-col rounded-lg border border-[#2a302c] bg-[#141816] p-4",
        className
      )}
    >
      <h3 className="mb-4 font-semibold text-white">Cart</h3>
      {items.length === 0 ? (
        <p className="text-sm text-zinc-500">Cart is empty</p>
      ) : (
        <>
          <div className="flex-1 space-y-2 overflow-y-auto">
            {items.map((item, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between gap-2 rounded border border-[#2a302c] p-2"
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-white">
                    {item.name}
                  </p>
                  <p className="text-xs text-zinc-500">
                    ${Number(item.price).toFixed(2)} × {item.qty}
                  </p>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => onUpdateQty(idx, Math.max(1, item.qty - 1))}
                    className="rounded px-2 py-1 text-zinc-400 hover:bg-[#2a302c] hover:text-white"
                  >
                    −
                  </button>
                  <span className="w-6 text-center text-sm text-white">
                    {item.qty}
                  </span>
                  <button
                    type="button"
                    onClick={() => onUpdateQty(idx, item.qty + 1)}
                    className="rounded px-2 py-1 text-zinc-400 hover:bg-[#2a302c] hover:text-white"
                  >
                    +
                  </button>
                  <button
                    type="button"
                    onClick={() => onRemove(idx)}
                    className="rounded px-2 py-1 text-[#e05c5c] hover:bg-[#e05c5c]/20"
                  >
                    ×
                  </button>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-4 border-t border-[#2a302c] pt-4">
            <p className="flex justify-between text-lg font-semibold text-white">
              Total: <span>${total.toFixed(2)}</span>
            </p>
            <Button
              className="mt-3 w-full"
              onClick={onComplete}
              disabled={items.length === 0}
            >
              Complete Sale
            </Button>
          </div>
        </>
      )}
    </div>
  );
}
