import { config } from "dotenv";
config({ path: ".env.local" });
config();

import { Pool } from "pg";
import { drizzle } from "drizzle-orm/node-postgres";
import { users, flowers, prizes, lents, bouquets, bouquetItems, sales, waste, deliveries } from "./schema";
import bcrypt from "bcryptjs";

// Use pg driver for seed - Neon serverless (HTTP) can fail in Node.js scripts
const connectionString =
  process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL;

if (!connectionString) {
  console.error("DATABASE_URL or DATABASE_URL_UNPOOLED is required in .env.local");
  process.exit(1);
}

const pool = new Pool({ connectionString });
const db = drizzle({ client: pool });

async function seed() {
  // Clear existing data (order respects foreign keys)
  await db.delete(sales);
  await db.delete(waste);
  await db.delete(deliveries);
  await db.delete(bouquetItems);
  await db.delete(bouquets);
  await db.delete(flowers);
  await db.delete(prizes);
  await db.delete(lents);
  await db.delete(users);

  const hash = await bcrypt.hash("admin123", 10);
  const hash2 = await bcrypt.hash("1234", 10);

  await db.insert(users).values([
    {
      name: "Admin User",
      username: "admin",
      passwordHash: hash,
      role: "Admin",
    },
    {
      name: "Sarah",
      username: "sarah",
      passwordHash: hash2,
      role: "Seller",
    },
    {
      name: "Tom",
      username: "tom",
      passwordHash: hash2,
      role: "Florist",
    },
  ]);

  const [rose, tulip, sunflower, lavender, peony, iris] = await db
    .insert(flowers)
    .values([
      { name: "Red Rose", quantity: 120, costPrice: "0.80" },
      { name: "White Tulip", quantity: 85, costPrice: "0.60" },
      { name: "Sunflower", quantity: 40, costPrice: "1.20" },
      { name: "Lavender", quantity: 60, costPrice: "0.50" },
      { name: "Pink Peony", quantity: 18, costPrice: "2.10" },
      { name: "Blue Iris", quantity: 5, costPrice: "0.90" },
    ])
    .returning();

  const [teddyBear, ribbonRed] = await db
    .insert(prizes)
    .values([
      { name: "Teddy Bear with Heart", quantity: 25, costPrice: "5.00" },
      { name: "Heart Plush Toy", quantity: 15, costPrice: "3.50" },
    ])
    .returning();

  const [ribbon1, ribbon2] = await db
    .insert(lents)
    .values([
      { name: "Red Satin Ribbon", quantity: 200, costPrice: "0.15" },
      { name: "White Lace Ribbon", quantity: 150, costPrice: "0.25" },
    ])
    .returning();

  const [romance, spring, luxury] = await db
    .insert(bouquets)
    .values([
      { name: "Romance Bliss", sellingPrice: "28.50", barcode: "BQ001" },
      { name: "Spring Burst", sellingPrice: "22.00", barcode: "BQ002" },
      { name: "Luxury Peony", sellingPrice: "45.00", barcode: "BQ003" },
    ])
    .returning();

  await db.insert(bouquetItems).values([
    { bouquetId: romance!.id, flowerId: rose!.id, quantity: 7 },
    { bouquetId: romance!.id, flowerId: lavender!.id, quantity: 3 },
    { bouquetId: spring!.id, flowerId: tulip!.id, quantity: 5 },
    { bouquetId: spring!.id, flowerId: sunflower!.id, quantity: 2 },
    { bouquetId: luxury!.id, flowerId: peony!.id, quantity: 6 },
    { bouquetId: luxury!.id, flowerId: rose!.id, quantity: 4 },
  ]);

  await db.insert(waste).values([
    {
      itemType: "flower",
      itemId: iris!.id,
      itemName: "Blue Iris",
      quantity: 2,
      reason: "Damaged",
      loggedBy: "Sarah",
    },
    {
      itemType: "flower",
      itemId: tulip!.id,
      itemName: "White Tulip",
      quantity: 3,
      reason: "Expired",
      loggedBy: "Tom",
    },
  ]);

  const romanceCost = 7 * 0.8 + 3 * 0.5;
  const springCost = 5 * 0.6 + 2 * 1.2;
  const luxuryCost = 6 * 2.1 + 4 * 0.8;

  await db.insert(sales).values([
    {
      type: "bouquet",
      itemId: romance!.id,
      itemName: "Romance Bliss",
      qty: 1,
      price: "28.50",
      cost: String(romanceCost),
      sellerName: "Sarah",
    },
    {
      type: "bouquet",
      itemId: spring!.id,
      itemName: "Spring Burst",
      qty: 2,
      price: "22.00",
      cost: String(springCost),
      sellerName: "Sarah",
    },
    {
      type: "flower",
      itemId: rose!.id,
      itemName: "Red Rose",
      qty: 12,
      price: "0.80",
      cost: "0.80",
      sellerName: "Tom",
    },
    {
      type: "bouquet",
      itemId: luxury!.id,
      itemName: "Luxury Peony",
      qty: 1,
      price: "45.00",
      cost: String(luxuryCost),
      sellerName: "Sarah",
    },
    {
      type: "flower",
      itemId: lavender!.id,
      itemName: "Lavender",
      qty: 5,
      price: "0.50",
      cost: "0.50",
      sellerName: "Tom",
    },
    {
      type: "prize",
      itemId: teddyBear!.id,
      itemName: "Teddy Bear with Heart",
      qty: 1,
      price: "12.00",
      cost: "5.00",
      sellerName: "Sarah",
    },
    {
      type: "lent",
      itemId: ribbon1!.id,
      itemName: "Red Satin Ribbon",
      qty: 10,
      price: "0.15",
      cost: "0.15",
      sellerName: "Tom",
    },
  ]);

  console.log("Seed completed successfully");
  await pool.end();
  process.exit(0);
}

seed().catch(async (e) => {
  console.error(e);
  await pool.end();
  process.exit(1);
});
