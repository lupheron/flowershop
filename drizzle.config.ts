import { config } from "dotenv";

// Load env - drizzle-kit doesn't load .env.local automatically
config(); // .env
config({ path: ".env.local", override: true }); // .env.local overrides

import { defineConfig } from "drizzle-kit";

export default defineConfig({
  schema: "./src/db/schema.ts",
  out: "./drizzle",
  dialect: "postgresql",
  dbCredentials: {
    url: process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL || "",
  },
});
