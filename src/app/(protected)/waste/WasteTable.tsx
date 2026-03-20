"use client";

import { DataTable, type Column } from "@/components/DataTable";

interface WasteWithLoss {
  id: number;
  itemType: string | null;
  itemName: string | null;
  quantity: number;
  reason: string | null;
  loggedAt: string | null;
  loggedBy: string | null;
  estimatedLoss: number;
}

const columns: Column<WasteWithLoss>[] = [
  { key: "itemType", header: "Type", sortable: true },
  { key: "itemName", header: "Item", sortable: true },
  { key: "quantity", header: "Qty Wasted", sortable: true },
  { key: "reason", header: "Reason", sortable: true },
  {
    key: "loggedAt",
    header: "Date",
    sortable: true,
    render: (w) =>
      w.loggedAt ? new Date(w.loggedAt).toLocaleDateString() : "—",
  },
  {
    key: "estimatedLoss",
    header: "Est. Loss ($)",
    sortable: true,
    render: (w) => `$${w.estimatedLoss.toFixed(2)}`,
  },
  { key: "loggedBy", header: "Logged By", sortable: true },
];

interface WasteTableProps {
  waste: WasteWithLoss[];
}

export function WasteTable({ waste }: WasteTableProps) {
  return (
    <DataTable
      data={waste}
      columns={columns}
      keyExtractor={(w) => w.id}
      emptyMessage="No waste logged"
    />
  );
}
