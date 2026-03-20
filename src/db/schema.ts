import {
  pgTable,
  serial,
  varchar,
  integer,
  numeric,
  timestamp,
  date,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 100 }),
  username: varchar("username", { length: 50 }).unique().notNull(),
  passwordHash: varchar("password_hash", { length: 255 }).notNull(),
  role: varchar("role", { length: 20 }), // 'Admin' | 'Seller' | 'Florist'
  createdAt: timestamp("created_at").defaultNow(),
});

export const flowers = pgTable("flowers", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 100 }).notNull(),
  quantity: integer("quantity").notNull().default(0),
  costPrice: numeric("cost_price", { precision: 10, scale: 2 }).notNull(),
  arrivalDate: date("arrival_date"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const prizes = pgTable("prizes", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 100 }).notNull(),
  quantity: integer("quantity").notNull().default(0),
  costPrice: numeric("cost_price", { precision: 10, scale: 2 }).notNull(),
  arrivalDate: date("arrival_date"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const lents = pgTable("lents", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 100 }).notNull(),
  quantity: integer("quantity").notNull().default(0),
  costPrice: numeric("cost_price", { precision: 10, scale: 2 }).notNull(),
  arrivalDate: date("arrival_date"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const bouquets = pgTable("bouquets", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 100 }).notNull(),
  sellingPrice: numeric("selling_price", { precision: 10, scale: 2 }).notNull(),
  barcode: varchar("barcode", { length: 50 }).unique(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const bouquetItems = pgTable("bouquet_items", {
  id: serial("id").primaryKey(),
  bouquetId: integer("bouquet_id")
    .references(() => bouquets.id, { onDelete: "cascade" })
    .notNull(),
  flowerId: integer("flower_id")
    .references(() => flowers.id)
    .notNull(),
  quantity: integer("quantity").notNull(),
});

export const sales = pgTable("sales", {
  id: serial("id").primaryKey(),
  type: varchar("type", { length: 20 }), // 'bouquet' | 'flower' | 'prize' | 'lent'
  itemId: integer("item_id").notNull(),
  itemName: varchar("item_name", { length: 100 }),
  qty: integer("qty").notNull(),
  price: numeric("price", { precision: 10, scale: 2 }).notNull(),
  cost: numeric("cost", { precision: 10, scale: 2 }).notNull(),
  sellerName: varchar("seller_name", { length: 100 }),
  soldAt: timestamp("sold_at").defaultNow(),
});

export const waste = pgTable("waste", {
  id: serial("id").primaryKey(),
  itemType: varchar("item_type", { length: 20 }), // 'flower' | 'prize' | 'lent'
  itemId: integer("item_id"),
  itemName: varchar("item_name", { length: 100 }),
  quantity: integer("quantity").notNull(),
  reason: varchar("reason", { length: 100 }),
  loggedAt: date("logged_at").defaultNow(),
  loggedBy: varchar("logged_by", { length: 100 }),
});

export const deliveries = pgTable("deliveries", {
  id: serial("id").primaryKey(),
  itemType: varchar("item_type", { length: 20 }), // 'flower' | 'prize' | 'lent'
  itemId: integer("item_id"),
  itemName: varchar("item_name", { length: 100 }),
  quantity: integer("quantity").notNull(),
  costPrice: numeric("cost_price", { precision: 10, scale: 2 }),
  deliveredAt: date("delivered_at").defaultNow(),
  receivedBy: varchar("received_by", { length: 100 }),
});

// Relations
export const bouquetItemsRelations = relations(bouquetItems, ({ one }) => ({
  bouquet: one(bouquets),
  flower: one(flowers),
}));

export const bouquetsRelations = relations(bouquets, ({ many }) => ({
  bouquetItems: many(bouquetItems),
}));

export const flowersRelations = relations(flowers, ({ many }) => ({
  bouquetItems: many(bouquetItems),
}));
