"use client";

import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useRouter } from "next/navigation";
import { InventoryCategoryTable } from "./InventoryCategoryTable";
import type { Flower } from "@/types";

interface Prize {
  id: number;
  name: string;
  quantity: number;
  costPrice: string;
  arrivalDate: string | null;
}

interface Lent {
  id: number;
  name: string;
  quantity: number;
  costPrice: string;
  arrivalDate: string | null;
}

interface InventoryViewProps {
  flowers: Flower[];
  prizes: Prize[];
  lents: Lent[];
}

export function InventoryView({ flowers, prizes, lents }: InventoryViewProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState("flowers");

  return (
    <Tabs value={activeTab} onValueChange={setActiveTab}>
      <TabsList>
        <TabsTrigger value="flowers">Flowers</TabsTrigger>
        <TabsTrigger value="prizes">Prizes</TabsTrigger>
        <TabsTrigger value="lents">Lents (Ribbons)</TabsTrigger>
      </TabsList>
      <TabsContent value="flowers" className="mt-4">
        <InventoryCategoryTable
          type="flower"
          items={flowers}
          apiPath="/api/flowers"
          costLabel="Cost per stem"
          onUpdate={() => router.refresh()}
        />
      </TabsContent>
      <TabsContent value="prizes" className="mt-4">
        <InventoryCategoryTable
          type="prize"
          items={prizes}
          apiPath="/api/prizes"
          costLabel="Cost per unit"
          onUpdate={() => router.refresh()}
        />
      </TabsContent>
      <TabsContent value="lents" className="mt-4">
        <InventoryCategoryTable
          type="lent"
          items={lents}
          apiPath="/api/lents"
          costLabel="Cost per unit"
          onUpdate={() => router.refresh()}
        />
      </TabsContent>
    </Tabs>
  );
}
