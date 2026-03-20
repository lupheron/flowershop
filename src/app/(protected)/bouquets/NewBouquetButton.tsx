"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/Modal";
import { Input } from "@/components/ui/input";
import { useRouter } from "next/navigation";
import type { Flower } from "@/types";

interface NewBouquetButtonProps {
  flowers: Flower[];
}

export function NewBouquetButton({ flowers }: NewBouquetButtonProps) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [sellingPrice, setSellingPrice] = useState("");
  const [items, setItems] = useState<{ flowerId: number; quantity: number }[]>([
    { flowerId: flowers[0]?.id ?? 0, quantity: 1 },
  ]);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  function addRow() {
    setItems([...items, { flowerId: flowers[0]?.id ?? 0, quantity: 1 }]);
  }

  function removeRow(i: number) {
    setItems(items.filter((_, idx) => idx !== i));
  }

  function updateItem(i: number, field: "flowerId" | "quantity", value: number) {
    const next = [...items];
    next[i] = { ...next[i], [field]: value };
    setItems(next);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/bouquets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          sellingPrice: parseFloat(sellingPrice) || 0,
          items: items.filter((i) => i.flowerId && i.quantity > 0),
        }),
      });
      if (!res.ok) throw new Error("Failed to create bouquet");
      setOpen(false);
      setName("");
      setSellingPrice("");
      setItems([{ flowerId: flowers[0]?.id ?? 0, quantity: 1 }]);
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <Button onClick={() => setOpen(true)}>New Bouquet</Button>
      <Modal
        open={open}
        onOpenChange={setOpen}
        title="New Bouquet"
        footer={
          <div className="flex gap-2">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" form="new-bouquet-form" disabled={loading}>
              {loading ? "Creating..." : "Create"}
            </Button>
          </div>
        }
      >
        <form id="new-bouquet-form" onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-2 block text-sm text-zinc-400">Name</label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Romance Bliss"
              required
            />
          </div>
          <div>
            <label className="mb-2 block text-sm text-zinc-400">
              Selling Price ($)
            </label>
            <Input
              type="number"
              step="0.01"
              min="0"
              value={sellingPrice}
              onChange={(e) => setSellingPrice(e.target.value)}
              placeholder="0.00"
              required
            />
          </div>
          <div>
            <div className="mb-2 flex items-center justify-between">
              <label className="text-sm text-zinc-400">Flowers</label>
              <Button type="button" variant="outline" size="sm" onClick={addRow}>
                Add row
              </Button>
            </div>
            <div className="space-y-2">
              {items.map((item, i) => (
                <div key={i} className="flex gap-2">
                  <select
                    className="flex-1 rounded-md border border-[#2a302c] bg-[#141816] px-3 py-2 text-sm text-white"
                    value={item.flowerId}
                    onChange={(e) =>
                      updateItem(i, "flowerId", parseInt(e.target.value, 10))
                    }
                  >
                    <option value="">Select flower</option>
                    {flowers.map((f) => (
                      <option key={f.id} value={f.id}>
                        {f.name}
                      </option>
                    ))}
                  </select>
                  <Input
                    type="number"
                    min="1"
                    className="w-20"
                    value={item.quantity}
                    onChange={(e) =>
                      updateItem(i, "quantity", parseInt(e.target.value, 10) || 1)
                    }
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => removeRow(i)}
                  >
                    ×
                  </Button>
                </div>
              ))}
            </div>
          </div>
        </form>
      </Modal>
    </>
  );
}
