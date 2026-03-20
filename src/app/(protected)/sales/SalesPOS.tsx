"use client";

import { useState, useRef } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { POSGrid } from "@/components/POSGrid";
import { CartPanel } from "@/components/CartPanel";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { CartItem } from "@/types";
import type { POSItem } from "@/components/POSGrid";

interface SalesPOSProps {
  bouquets: POSItem[];
  flowers: POSItem[];
  prizes: POSItem[];
  lents: POSItem[];
  sellerName: string;
}

export function SalesPOS({ bouquets, flowers, prizes, lents, sellerName }: SalesPOSProps) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [barcodeInput, setBarcodeInput] = useState("");
  const [receiptOpen, setReceiptOpen] = useState(false);
  const [receiptData, setReceiptData] = useState<{
    items: CartItem[];
    total: number;
    date: Date;
  } | null>(null);
  const barcodeRef = useRef<HTMLInputElement>(null);

  function addToCart(item: POSItem, qty = 1) {
    const cost = item.cost ?? (["flower", "prize", "lent"].includes(item.type) ? item.price : 0);
    const existing = cart.find(
      (c) => c.itemId === item.id && c.type === item.type
    );
    if (existing) {
      setCart(
        cart.map((c) =>
          c.itemId === item.id && c.type === item.type
            ? { ...c, qty: c.qty + qty }
            : c
        )
      );
    } else {
      setCart([
        ...cart,
        {
          type: item.type,
          itemId: item.id,
          name: item.name,
          price: item.price,
          cost,
          qty: qty,
        },
      ]);
    }
  }

  function handleBarcodeSubmit(e: React.FormEvent) {
    e.preventDefault();
    const code = barcodeInput.trim().toUpperCase();
    const bouquet = bouquets.find((b) => b.barcode === code);
    if (bouquet) {
      addToCart(bouquet, 1);
      setBarcodeInput("");
    }
    barcodeRef.current?.focus();
  }

  function removeFromCart(index: number) {
    setCart(cart.filter((_, i) => i !== index));
  }

  function updateQty(index: number, qty: number) {
    if (qty < 1) return;
    setCart(
      cart.map((c, i) => (i === index ? { ...c, qty } : c))
    );
  }

  async function completeSale() {
    if (cart.length === 0) return;

    const res = await fetch("/api/sales", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        cart: cart.map((c) => ({
          type: c.type,
          itemId: c.itemId,
          name: c.name,
          price: c.price,
          cost: c.cost,
          qty: c.qty,
        })),
        sellerName,
      }),
    });

    if (!res.ok) {
      alert("Failed to complete sale");
      return;
    }

    const total = cart.reduce((s, c) => s + c.price * c.qty, 0);
    setReceiptData({
      items: [...cart],
      total,
      date: new Date(),
    });
    setReceiptOpen(true);
    setCart([]);
  }

  return (
    <div className="flex flex-col gap-6 lg:flex-row">
      <div className="flex-1">
        <form
          onSubmit={handleBarcodeSubmit}
          className="mb-4"
        >
          <Input
            ref={barcodeRef}
            placeholder="Scan or type barcode (e.g. BQ001)"
            value={barcodeInput}
            onChange={(e) => setBarcodeInput(e.target.value)}
            className="mb-2"
          />
        </form>

        <Tabs defaultValue="bouquets">
          <TabsList>
            <TabsTrigger value="bouquets">Bouquets</TabsTrigger>
            <TabsTrigger value="flowers">Flowers</TabsTrigger>
            <TabsTrigger value="prizes">Prizes</TabsTrigger>
            <TabsTrigger value="lents">Lents</TabsTrigger>
          </TabsList>
          <TabsContent value="bouquets" className="mt-4">
            <POSGrid items={bouquets} type="bouquet" onSelect={(item) => addToCart(item)} />
          </TabsContent>
          <TabsContent value="flowers" className="mt-4">
            <POSGrid items={flowers} type="flower" onSelect={(item) => addToCart(item)} />
          </TabsContent>
          <TabsContent value="prizes" className="mt-4">
            <POSGrid items={prizes} type="prize" onSelect={(item) => addToCart(item)} />
          </TabsContent>
          <TabsContent value="lents" className="mt-4">
            <POSGrid items={lents} type="lent" onSelect={(item) => addToCart(item)} />
          </TabsContent>
        </Tabs>
      </div>

      <div className="w-full lg:w-80">
        <CartPanel
          items={cart}
          onRemove={removeFromCart}
          onUpdateQty={updateQty}
          onComplete={completeSale}
        />
      </div>

      <Dialog open={receiptOpen} onOpenChange={setReceiptOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Receipt</DialogTitle>
          </DialogHeader>
          {receiptData && (
            <div className="space-y-2">
              <p className="text-sm text-zinc-400">
                Seller: {sellerName} |{" "}
                {receiptData.date.toLocaleDateString()} {receiptData.date.toLocaleTimeString()}
              </p>
              <ul className="border-t border-[#2a302c] pt-2">
                {receiptData.items.map((item, i) => (
                  <li
                    key={i}
                    className="flex justify-between text-sm"
                  >
                    <span>
                      {item.name} × {item.qty}
                    </span>
                    <span>${(item.price * item.qty).toFixed(2)}</span>
                  </li>
                ))}
              </ul>
              <p className="border-t border-[#2a302c] pt-2 font-semibold">
                Total: ${receiptData.total.toFixed(2)}
              </p>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
