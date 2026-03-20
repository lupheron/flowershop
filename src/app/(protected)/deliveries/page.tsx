import { db } from "@/db";
import { deliveries, flowers, prizes, lents } from "@/db/schema";
import type { Delivery } from "@/types";
import { DeliveriesTable } from "./DeliveriesTable";
import { RecordDeliveryButton } from "./RecordDeliveryButton";

export default async function DeliveriesPage() {
  let data: Delivery[] = [];
  let flowerList: { id: number; name: string }[] = [];
  let prizeList: { id: number; name: string }[] = [];
  let lentList: { id: number; name: string }[] = [];

  const [deliveriesRes, flowersRes] = await Promise.allSettled([
    db.select().from(deliveries),
    db.select().from(flowers),
  ]);
  data = deliveriesRes.status === "fulfilled" ? deliveriesRes.value : [];
  flowerList = flowersRes.status === "fulfilled" ? flowersRes.value : [];

  try {
    [prizeList, lentList] = await Promise.all([
      db.select().from(prizes),
      db.select().from(lents),
    ]);
  } catch {
    // prizes/lents tables may not exist yet - run npm run db:push
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Deliveries</h1>
        <RecordDeliveryButton
          flowers={flowerList}
          prizes={prizeList}
          lents={lentList}
        />
      </div>
      <DeliveriesTable deliveries={data} />
    </div>
  );
}
