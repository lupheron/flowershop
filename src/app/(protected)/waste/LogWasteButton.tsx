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
import { useSession } from "next-auth/react";

interface Item {
  id: number;
  name: string;
}

interface LogWasteButtonProps {
  flowers: Item[];
  prizes: Item[];
  lents: Item[];
}

const WASTE_REASONS = ["Damaged", "Expired", "Overstock", "Quality", "Other"];

export function LogWasteButton({ flowers, prizes, lents }: LogWasteButtonProps) {
  const [open, setOpen] = useState(false);
  const [itemType, setItemType] = useState<"flower" | "prize" | "lent">("flower");
  const [itemId, setItemId] = useState("");
  const [quantity, setQuantity] = useState("");
  const [reason, setReason] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { data: session } = useSession();

  const items = itemType === "flower" ? flowers : itemType === "prize" ? prizes : lents;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/waste", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          itemType,
          itemId: parseInt(itemId, 10),
          quantity: parseInt(quantity, 10) || 0,
          reason: reason || undefined,
          loggedBy: session?.user?.name ?? undefined,
        }),
      });
      if (!res.ok) throw new Error("Failed to log waste");
      setOpen(false);
      setItemType("flower");
      setItemId("");
      setQuantity("");
      setReason("");
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <Button onClick={() => setOpen(true)}>Log Waste</Button>
      <Modal
        open={open}
        onOpenChange={setOpen}
        title="Log Waste"
        footer={
          <div className="flex gap-2">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" form="waste-form" disabled={loading}>
              {loading ? "Saving..." : "Save"}
            </Button>
          </div>
        }
      >
        <form id="waste-form" onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-2 block text-sm text-zinc-400">Item Type</label>
            <Select value={itemType} onValueChange={(v: "flower" | "prize" | "lent") => { setItemType(v); setItemId(""); }}>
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
          <div>
            <label className="mb-2 block text-sm text-zinc-400">
              {itemType === "flower" ? "Flower" : itemType === "prize" ? "Prize" : "Lent"}
            </label>
            <Select value={itemId} onValueChange={setItemId} required>
              <SelectTrigger>
                <SelectValue placeholder={`Select ${itemType}`} />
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
            <label className="mb-2 block text-sm text-zinc-400">Reason</label>
            <Select value={reason} onValueChange={setReason}>
              <SelectTrigger>
                <SelectValue placeholder="Select reason" />
              </SelectTrigger>
              <SelectContent>
                {WASTE_REASONS.map((r) => (
                  <SelectItem key={r} value={r}>
                    {r}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </form>
      </Modal>
    </>
  );
}
