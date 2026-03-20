import type { InferSelectModel } from "drizzle-orm";
import type {
  users,
  flowers,
  bouquets,
  bouquetItems,
  sales,
  waste,
  deliveries,
} from "@/db/schema";

export type User = InferSelectModel<typeof users>;
export type Flower = InferSelectModel<typeof flowers>;
export type Bouquet = InferSelectModel<typeof bouquets>;
export type BouquetItem = InferSelectModel<typeof bouquetItems>;
export type Sale = InferSelectModel<typeof sales>;
export type WasteEntry = InferSelectModel<typeof waste>;
export type Delivery = InferSelectModel<typeof deliveries>;

export type UserRole = "Admin" | "Seller" | "Florist";

export interface CartItem {
  type: "bouquet" | "flower" | "prize" | "lent";
  itemId: number;
  name: string;
  price: number;
  cost: number;
  qty: number;
}
