"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/Modal";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useRouter } from "next/navigation";

interface Item {
  id: number;
  name: string;
}

interface RecordDeliveryButtonProps {
  flowers: Item[];
  prizes: Item[];
  lents: Item[];
}

export function RecordDeliveryButton({ flowers, prizes, lents }: RecordDeliveryButtonProps) {
  const [open, setOpen] = useState(false);
  const [itemType, setItemType] = useState<"flower" | "prize" | "lent">("flower");
  const [isNew, setIsNew] = useState(false);
  const [itemId, setItemId] = useState("");
  const [itemName, setItemName] = useState("");
  const [quantity, setQuantity] = useState("");
  const [costPrice, setCostPrice] = useState("");
  const [receivedBy, setReceivedBy] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const items = itemType === "flower" ? flowers : itemType === "prize" ? prizes : lents;
  const typeLabel = itemType === "flower" ? "Flower" : itemType === "prize" ? "Prize" : "Lent";

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/deliveries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          itemType,
          isNew,
          itemId: isNew ? undefined : parseInt(itemId, 10),
          itemName: isNew ? itemName : undefined,
          quantity: parseInt(quantity, 10) || 0,
          costPrice: costPrice ? parseFloat(costPrice) : undefined,
          receivedBy: receivedBy || undefined,
        }),
      });
      if (!res.ok) throw new Error("Failed to record delivery");
      setOpen(false);
      setItemId("");
      setItemName("");
      setQuantity("");
      setCostPrice("");
      setReceivedBy("");
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <Button onClick={() => setOpen(true)}>Record Delivery</Button>
      <Modal
        open={open}
        onOpenChange={setOpen}
        title="Record Delivery"
        footer={
          <div className="flex gap-2">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" form="delivery-form" disabled={loading}>
              {loading ? "Saving..." : "Save"}
            </Button>
          </div>
        }
      >
        <form id="delivery-form" onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-2 block text-sm text-zinc-400">Item Type</label>
            <Select value={itemType} onValueChange={(v: "flower" | "prize" | "lent") => { setItemType(v); setItemId(""); setItemName(""); }}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="flower">Flower</SelectItem>
                <SelectItem value="prize">Prize</SelectItem>
                <SelectItem value="lent">Lent (Ribbon)</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="flex gap-4">
            <label className="flex items-center gap-2">
              <input type="radio" checked={!isNew} onChange={() => setIsNew(false)} />
              Existing {typeLabel}
            </label>
            <label className="flex items-center gap-2">
              <input type="radio" checked={isNew} onChange={() => setIsNew(true)} />
              New {typeLabel}
            </label>
          </div>

          {isNew ? (
            <div>
              <label className="mb-2 block text-sm text-zinc-400">{typeLabel} Name</label>
              <Input
                value={itemName}
                onChange={(e) => setItemName(e.target.value)}
                placeholder={itemType === "flower" ? "e.g. Red Rose" : "e.g. Teddy Bear"}
                required
              />
            </div>
          ) : (
            <div>
              <label className="mb-2 block text-sm text-zinc-400">{typeLabel}</label>
              <Select value={itemId} onValueChange={setItemId} required>
                <SelectTrigger>
                  <SelectValue placeholder={`Select ${typeLabel.toLowerCase()}`} />
                </SelectTrigger>
                <SelectContent>
                  {items.map((i) => (
                    <SelectItem key={i.id} value={String(i.id)}>
                      {i.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          <div>
            <label className="mb-2 block text-sm text-zinc-400">Quantity</label>
            <Input
              type="number"
              min="1"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              required
            />
          </div>
          <div>
            <label className="mb-2 block text-sm text-zinc-400">
              Cost per unit ($) {!isNew && "(optional - update existing)"}
            </label>
            <Input
              type="number"
              step="0.01"
              min="0"
              value={costPrice}
              onChange={(e) => setCostPrice(e.target.value)}
              placeholder="0.00"
            />
          </div>
          <div>
            <label className="mb-2 block text-sm text-zinc-400">Received By</label>
            <Input
              value={receivedBy}
              onChange={(e) => setReceivedBy(e.target.value)}
              placeholder="Name"
            />
          </div>
        </form>
      </Modal>
    </>
  );
}
