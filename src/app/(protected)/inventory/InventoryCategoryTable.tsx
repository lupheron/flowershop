"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/Modal";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useRouter } from "next/navigation";

interface InventoryItem {
  id: number;
  name: string;
  quantity: number;
  costPrice: string;
  arrivalDate: string | null;
}

function getStatus(quantity: number) {
  if (quantity < 8) return { label: "Critical", variant: "destructive" as const };
  if (quantity < 15) return { label: "Low", variant: "warning" as const };
  return { label: "In Stock", variant: "default" as const };
}

interface InventoryCategoryTableProps {
  type: "flower" | "prize" | "lent";
  items: InventoryItem[];
  apiPath: string;
  costLabel: string;
  onUpdate: () => void;
}

export function InventoryCategoryTable({
  type,
  items,
  apiPath,
  costLabel,
  onUpdate,
}: InventoryCategoryTableProps) {
  const [addOpen, setAddOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [selected, setSelected] = useState<InventoryItem | null>(null);
  const [form, setForm] = useState({ name: "", quantity: "0", costPrice: "", arrivalDate: "" });
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const typeLabel = type === "flower" ? "Flower" : type === "prize" ? "Prize" : "Lent";

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch(apiPath, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name,
          quantity: parseInt(form.quantity, 10) || 0,
          costPrice: parseFloat(form.costPrice) || 0,
          arrivalDate: form.arrivalDate || null,
        }),
      });
      if (!res.ok) throw new Error("Failed");
      setAddOpen(false);
      setForm({ name: "", quantity: "0", costPrice: "", arrivalDate: "" });
      onUpdate();
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  async function handleEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!selected) return;
    setLoading(true);
    try {
      const res = await fetch(`${apiPath}/${selected.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name,
          quantity: parseInt(form.quantity, 10),
          costPrice: form.costPrice ? parseFloat(form.costPrice) : undefined,
          arrivalDate: form.arrivalDate || null,
        }),
      });
      if (!res.ok) throw new Error("Failed");
      setEditOpen(false);
      setSelected(null);
      onUpdate();
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete() {
    if (!selected) return;
    setLoading(true);
    try {
      const res = await fetch(`${apiPath}/${selected.id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed");
      setDeleteOpen(false);
      setSelected(null);
      onUpdate();
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  function openEdit(item: InventoryItem) {
    setSelected(item);
    setForm({
      name: item.name,
      quantity: String(item.quantity),
      costPrice: Number(item.costPrice).toString(),
      arrivalDate: item.arrivalDate ? String(item.arrivalDate).slice(0, 10) : "",
    });
    setEditOpen(true);
  }

  function openDelete(item: InventoryItem) {
    setSelected(item);
    setDeleteOpen(true);
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button onClick={() => setAddOpen(true)}>Add {typeLabel}</Button>
      </div>

      <div className="overflow-x-auto rounded-lg border border-[#2a302c]">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-[#2a302c] bg-[#141816]">
              <th className="px-4 py-3 text-left font-medium text-zinc-400">Name</th>
              <th className="px-4 py-3 text-left font-medium text-zinc-400">Quantity</th>
              <th className="px-4 py-3 text-left font-medium text-zinc-400">Cost</th>
              <th className="px-4 py-3 text-left font-medium text-zinc-400">Total Value</th>
              <th className="px-4 py-3 text-left font-medium text-zinc-400">Arrival Date</th>
              <th className="px-4 py-3 text-left font-medium text-zinc-400">Status</th>
              <th className="px-4 py-3 text-left font-medium text-zinc-400">Actions</th>
            </tr>
          </thead>
          <tbody>
            {items.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-zinc-500">
                  No items
                </td>
              </tr>
            ) : (
              items.map((item) => {
                const s = getStatus(item.quantity);
                const totalValue = item.quantity * Number(item.costPrice);
                return (
                  <tr
                    key={item.id}
                    className="border-b border-[#2a302c]/50 hover:bg-[#141816]"
                  >
                    <td className="px-4 py-3 text-white">{item.name}</td>
                    <td className="px-4 py-3 text-white">{item.quantity}</td>
                    <td className="px-4 py-3 text-white">
                      ${Number(item.costPrice).toFixed(2)}
                    </td>
                    <td className="px-4 py-3 text-white">${totalValue.toFixed(2)}</td>
                    <td className="px-4 py-3 text-white">
                      {item.arrivalDate
                        ? new Date(item.arrivalDate).toLocaleDateString()
                        : "—"}
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={s.variant}>{s.label}</Badge>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => openEdit(item)}
                        >
                          Edit
                        </Button>
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => openDelete(item)}
                        >
                          Delete
                        </Button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <Modal
        open={addOpen}
        onOpenChange={setAddOpen}
        title={`Add ${typeLabel}`}
        footer={
          <div className="flex gap-2">
            <Button type="button" variant="outline" onClick={() => setAddOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" form="add-form" disabled={loading}>
              {loading ? "Adding..." : "Add"}
            </Button>
          </div>
        }
      >
        <form id="add-form" onSubmit={handleAdd} className="space-y-4">
          <div>
            <label className="mb-2 block text-sm text-zinc-400">Name</label>
            <Input
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              placeholder={type === "flower" ? "e.g. Red Rose" : "e.g. Teddy Bear"}
              required
            />
          </div>
          <div>
            <label className="mb-2 block text-sm text-zinc-400">Quantity</label>
            <Input
              type="number"
              min="0"
              value={form.quantity}
              onChange={(e) => setForm((f) => ({ ...f, quantity: e.target.value }))}
            />
          </div>
          <div>
            <label className="mb-2 block text-sm text-zinc-400">{costLabel} ($)</label>
            <Input
              type="number"
              step="0.01"
              min="0"
              value={form.costPrice}
              onChange={(e) => setForm((f) => ({ ...f, costPrice: e.target.value }))}
              placeholder="0.00"
              required
            />
          </div>
          <div>
            <label className="mb-2 block text-sm text-zinc-400">Arrival Date</label>
            <Input
              type="date"
              value={form.arrivalDate}
              onChange={(e) => setForm((f) => ({ ...f, arrivalDate: e.target.value }))}
            />
          </div>
        </form>
      </Modal>

      <Modal
        open={editOpen}
        onOpenChange={setEditOpen}
        title={`Edit ${typeLabel}`}
        footer={
          <div className="flex gap-2">
            <Button type="button" variant="outline" onClick={() => setEditOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" form="edit-form" disabled={loading}>
              {loading ? "Saving..." : "Save"}
            </Button>
          </div>
        }
      >
        <form id="edit-form" onSubmit={handleEdit} className="space-y-4">
          <div>
            <label className="mb-2 block text-sm text-zinc-400">Name</label>
            <Input
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              required
            />
          </div>
          <div>
            <label className="mb-2 block text-sm text-zinc-400">Quantity</label>
            <Input
              type="number"
              min="0"
              value={form.quantity}
              onChange={(e) => setForm((f) => ({ ...f, quantity: e.target.value }))}
            />
          </div>
          <div>
            <label className="mb-2 block text-sm text-zinc-400">{costLabel} ($)</label>
            <Input
              type="number"
              step="0.01"
              min="0"
              value={form.costPrice}
              onChange={(e) => setForm((f) => ({ ...f, costPrice: e.target.value }))}
            />
          </div>
          <div>
            <label className="mb-2 block text-sm text-zinc-400">Arrival Date</label>
            <Input
              type="date"
              value={form.arrivalDate}
              onChange={(e) => setForm((f) => ({ ...f, arrivalDate: e.target.value }))}
            />
          </div>
        </form>
      </Modal>

      <Modal
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title={`Delete ${typeLabel}`}
        footer={
          <div className="flex gap-2">
            <Button type="button" variant="outline" onClick={() => setDeleteOpen(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleDelete} disabled={loading}>
              {loading ? "Deleting..." : "Delete"}
            </Button>
          </div>
        }
      >
        <p>
          Delete &quot;{selected?.name}&quot;? This cannot be undone.
        </p>
      </Modal>
    </div>
  );
}
