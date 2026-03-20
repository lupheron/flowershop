"use client";

import { DataTable, type Column } from "@/components/DataTable";
import type { Delivery } from "@/types";

const columns: Column<Delivery>[] = [
  { key: "itemType", header: "Type", sortable: true },
  { key: "itemName", header: "Item", sortable: true },
  { key: "quantity", header: "Quantity", sortable: true },
  {
    key: "costPrice",
    header: "Cost",
    sortable: true,
    render: (d) =>
      d.costPrice ? `$${Number(d.costPrice).toFixed(2)}` : "—",
  },
  {
    key: "deliveredAt",
    header: "Date",
    sortable: true,
    render: (d) =>
      d.deliveredAt
        ? new Date(d.deliveredAt).toLocaleDateString()
        : "—",
  },
  { key: "receivedBy", header: "Received By", sortable: true },
];

interface DeliveriesTableProps {
  deliveries: Delivery[];
}

export function DeliveriesTable({ deliveries }: DeliveriesTableProps) {
  return (
    <DataTable
      data={deliveries}
      columns={columns}
      keyExtractor={(d) => d.id}
      emptyMessage="No deliveries recorded"
    />
  );
}
