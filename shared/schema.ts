import { pgTable, text, serial, integer, boolean, timestamp, decimal } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  role: text("role").notNull().default("user"), // user, manufacturer, sponsor, admin
  isActive: boolean("is_active").default(true),
  emailVerified: boolean("email_verified").default(false),
  lastLoginAt: timestamp("last_login_at"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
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
  // Sponsored content fields
  isSponsored: boolean("is_sponsored").default(false),
  sponsorId: integer("sponsor_id"), // Reference to sponsor/manufacturer
  purchaseUrl: text("purchase_url"), // Direct purchase link for sponsored products
  sponsorshipEndDate: timestamp("sponsorship_end_date"), // When sponsorship expires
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

export const sponsors = pgTable("sponsors", {
  id: serial("id").primaryKey(),
  companyName: text("company_name").notNull(),
  contactEmail: text("contact_email").notNull(),
  website: text("website"),
  logoUrl: text("logo_url"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

export const advertisements = pgTable("advertisements", {
  id: serial("id").primaryKey(),
  sponsorId: integer("sponsor_id").notNull(),
  productId: integer("product_id").notNull(),
  campaignName: text("campaign_name").notNull(),
  budget: decimal("budget", { precision: 10, scale: 2 }),
  clickRate: decimal("click_rate", { precision: 5, scale: 4 }).default("0.0000"), // Cost per click
  viewCount: integer("view_count").default(0),
  clickCount: integer("click_count").default(0),
  isActive: boolean("is_active").default(true),
  startDate: timestamp("start_date").notNull(),
  endDate: timestamp("end_date").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const loginSchema = z.object({
  email: z.string().email("Invalid email format"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

export const registerSchema = z.object({
  username: z.string().min(3, "Username must be at least 3 characters"),
  email: z.string().email("Invalid email format"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  role: z.enum(["user", "manufacturer", "sponsor"]).default("user"),
});

export const insertProductSchema = createInsertSchema(products).omit({
  id: true,
  createdAt: true,
});

export const insertReviewSchema = createInsertSchema(reviews).omit({
  id: true,
  createdAt: true,
});

export const insertSponsorSchema = createInsertSchema(sponsors).omit({
  id: true,
  createdAt: true,
});

export const insertAdvertisementSchema = createInsertSchema(advertisements).omit({
  id: true,
  createdAt: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export type InsertProduct = z.infer<typeof insertProductSchema>;
export type Product = typeof products.$inferSelect;

export type InsertReview = z.infer<typeof insertReviewSchema>;
export type Review = typeof reviews.$inferSelect;

export type InsertSponsor = z.infer<typeof insertSponsorSchema>;
export type Sponsor = typeof sponsors.$inferSelect;

export type InsertAdvertisement = z.infer<typeof insertAdvertisementSchema>;
export type Advertisement = typeof advertisements.$inferSelect;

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
