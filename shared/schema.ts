import { pgTable, text, serial, integer, boolean, timestamp, decimal } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  email: text("email").notNull().unique(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const products = pgTable("products", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  brand: text("brand").notNull(),
  category: text("category").notNull(),
  qrCode: text("qr_code").unique().notNull(),
  videoUrl: text("video_url").notNull(),
  videoDuration: integer("video_duration"), // in seconds
  thumbnailUrl: text("thumbnail_url"),
  // Retailer integration fields
  retailerId: text("retailer_id"), // External product ID (IKEA article number, etc.)
  retailerName: text("retailer_name"), // ikea, wayfair, homedepot, etc.
  price: decimal("price", { precision: 10, scale: 2 }),
  currency: text("currency").default("USD"),
  availability: text("availability"), // in-stock, out-of-stock, limited
  retailerUrl: text("retailer_url"), // Direct link to product page
  lastSynced: timestamp("last_synced"), // When data was last updated from retailer
  createdAt: timestamp("created_at").defaultNow(),
});

export const reviews = pgTable("reviews", {
  id: serial("id").primaryKey(),
  productId: integer("product_id").notNull(),
  userId: integer("user_id").notNull(),
  rating: integer("rating").notNull(), // 1-5
  difficulty: text("difficulty").notNull(), // easy, medium, hard
  comment: text("comment"),
  defects: text("defects").array(), // missing-parts, damaged-parts, unclear-instructions
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
});

export const insertProductSchema = createInsertSchema(products).omit({
  id: true,
  createdAt: true,
});

export const insertReviewSchema = createInsertSchema(reviews).omit({
  id: true,
  createdAt: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export type InsertProduct = z.infer<typeof insertProductSchema>;
export type Product = typeof products.$inferSelect;

export type InsertReview = z.infer<typeof insertReviewSchema>;
export type Review = typeof reviews.$inferSelect;

// Room categories
export const ROOM_CATEGORIES = [
  "kitchen",
  "living-room",
  "bedroom",
  "bathroom",
  "office",
  "nursery",
  "garage",
  "patio",
  "miscellaneous"
] as const;

export type RoomCategory = typeof ROOM_CATEGORIES[number];
