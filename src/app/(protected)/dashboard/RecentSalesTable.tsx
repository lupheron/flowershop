"use client";

interface SaleRow {
  id: number;
  itemName: string | null;
  qty: number;
  price: string;
  sellerName: string | null;
  soldAt: Date | string | null;
}

interface RecentSalesTableProps {
  data: SaleRow[];
}

export function RecentSalesTable({ data }: RecentSalesTableProps) {
  if (data.length === 0) {
    return (
      <div className="overflow-x-auto rounded-lg border border-[#2a302c]">
        <table className="w-full text-sm">
          <tbody>
            <tr>
              <td className="px-4 py-8 text-center text-zinc-500">
                No recent sales
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-lg border border-[#2a302c]">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-[#2a302c] bg-[#141816]">
            <th className="px-4 py-3 text-left font-medium text-zinc-400">Item</th>
            <th className="px-4 py-3 text-left font-medium text-zinc-400">Qty</th>
            <th className="px-4 py-3 text-left font-medium text-zinc-400">Total</th>
            <th className="px-4 py-3 text-left font-medium text-zinc-400">Seller</th>
            <th className="px-4 py-3 text-left font-medium text-zinc-400">Date</th>
          </tr>
        </thead>
        <tbody>
          {data.map((r) => (
            <tr
              key={r.id}
              className="border-b border-[#2a302c]/50 transition-colors hover:bg-[#141816]"
            >
              <td className="px-4 py-3 text-white">{r.itemName ?? "—"}</td>
              <td className="px-4 py-3 text-white">{r.qty}</td>
              <td className="px-4 py-3 text-white">
                ${(Number(r.price) * r.qty).toFixed(2)}
              </td>
              <td className="px-4 py-3 text-white">{r.sellerName ?? "—"}</td>
              <td className="px-4 py-3 text-white">
                {r.soldAt ? new Date(r.soldAt).toLocaleDateString() : "—"}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
