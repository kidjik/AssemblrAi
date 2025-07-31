import {
  pgTable,
  text,
  serial,
  integer,
  boolean,
  timestamp,
  decimal,
  varchar,
  jsonb,
  index,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table.
// (IMPORTANT) This table is mandatory for Replit Auth, don't drop it.
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table supporting both Replit Auth and password authentication
export const users = pgTable("users", {
  id: varchar("id").primaryKey().notNull(),
  email: varchar("email").unique(),
  username: varchar("username").unique(), // For password-based accounts
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  password: varchar("password"), // Hashed password for local accounts (null for Replit Auth)
  authProvider: varchar("auth_provider").notNull().default("replit"), // "replit" or "local"
  role: text("role").notNull().default("user"), // user, manufacturer, sponsor, admin
  isActive: boolean("is_active").default(true),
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
  // Bestseller and popularity tracking
  salesRank: integer("sales_rank"), // Manufacturer's sales ranking (1 = best seller)
  monthlyViews: integer("monthly_views").default(0), // Video view count
  assemblyDifficulty: text("assembly_difficulty"), // easy, medium, hard
  isBestSeller: boolean("is_best_seller").default(false), // Manufacturer marks as bestseller
  isTopRated: boolean("is_top_rated").default(false), // High customer ratings
  manufacturerPartnerId: integer("manufacturer_partner_id"), // Link to manufacturer partner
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
  userId: varchar("user_id").notNull(),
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

export const upsertUserSchema = createInsertSchema(users).omit({
  createdAt: true,
  updatedAt: true,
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

export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;

// Authentication schemas for validation
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const loginSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export const registerSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
  username: z.string().min(3, "Username must be at least 3 characters").max(30, "Username must be less than 30 characters"),
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export type LoginData = z.infer<typeof loginSchema>;
export type RegisterData = z.infer<typeof registerSchema>;
export type InsertUser = z.infer<typeof insertUserSchema>;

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
  "miscellaneous"
] as const;

export type RoomCategory = typeof ROOM_CATEGORIES[number];

// Manufacturer Partnership tables
export const manufacturerPartners = pgTable("manufacturer_partners", {
  id: serial("id").primaryKey(),
  companyName: text("company_name").notNull(),
  contactName: text("contact_name").notNull(),
  contactEmail: text("contact_email").notNull().unique(),
  phoneNumber: text("phone_number"),
  website: text("website"),
  logoUrl: text("logo_url"),
  description: text("description"),
  partnershipStatus: text("partnership_status").notNull().default("pending"), // pending, approved, rejected, active, suspended
  applicationDate: timestamp("application_date").defaultNow(),
  approvalDate: timestamp("approval_date"),
  monthlyVolume: integer("monthly_volume"), // Expected monthly product submissions
  primaryCategory: text("primary_category"), // Main product category
  requiredDocuments: text("required_documents").array(), // business-license, insurance, etc.
  submittedDocuments: text("submitted_documents").array(),
  partnershipTier: text("partnership_tier").default("basic"), // basic, premium, enterprise
  commissionRate: decimal("commission_rate", { precision: 5, scale: 2 }).default("5.00"), // Percentage
  notes: text("notes"), // Internal notes
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const partnershipApplications = pgTable("partnership_applications", {
  id: serial("id").primaryKey(),
  manufacturerId: integer("manufacturer_id").notNull(),
  retailerName: text("retailer_name").notNull(), // ikea, wayfair, homedepot
  applicationStatus: text("application_status").notNull().default("draft"), // draft, submitted, under-review, approved, rejected
  productCategories: text("product_categories").array(), // Categories they want to submit
  estimatedVolume: integer("estimated_volume"), // Products per month
  businessPlan: text("business_plan"), // Their strategy
  sampleProducts: text("sample_products").array(), // Product IDs for samples
  applicationData: text("application_data"), // JSON string with retailer-specific requirements
  submissionDate: timestamp("submission_date"),
  reviewDate: timestamp("review_date"),
  approvalDate: timestamp("approval_date"),
  rejectionReason: text("rejection_reason"),
  reviewerNotes: text("reviewer_notes"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const partnershipDocuments = pgTable("partnership_documents", {
  id: serial("id").primaryKey(),
  manufacturerId: integer("manufacturer_id").notNull(),
  documentType: text("document_type").notNull(), // business-license, insurance, product-catalog, etc.
  fileName: text("file_name").notNull(),
  filePath: text("file_path").notNull(),
  fileSize: integer("file_size"),
  uploadDate: timestamp("upload_date").defaultNow(),
  verificationStatus: text("verification_status").default("pending"), // pending, verified, rejected
  verifiedBy: integer("verified_by"), // User ID of verifier
  verificationDate: timestamp("verification_date"),
  expiryDate: timestamp("expiry_date"), // For time-sensitive documents
  notes: text("notes"),
});

// Insert schemas for new tables
export const insertManufacturerPartnerSchema = createInsertSchema(manufacturerPartners).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertPartnershipApplicationSchema = createInsertSchema(partnershipApplications).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertPartnershipDocumentSchema = createInsertSchema(partnershipDocuments).omit({
  id: true,
  uploadDate: true,
});

// Types for new tables
export type InsertManufacturerPartner = z.infer<typeof insertManufacturerPartnerSchema>;
export type ManufacturerPartner = typeof manufacturerPartners.$inferSelect;

export type InsertPartnershipApplication = z.infer<typeof insertPartnershipApplicationSchema>;
export type PartnershipApplication = typeof partnershipApplications.$inferSelect;

export type InsertPartnershipDocument = z.infer<typeof insertPartnershipDocumentSchema>;
export type PartnershipDocument = typeof partnershipDocuments.$inferSelect;

// Affiliate program tables
export const affiliatePrograms = pgTable("affiliate_programs", {
  id: serial("id").primaryKey(),
  retailerName: text("retailer_name").notNull(), // ikea, wayfair, amazon, etc.
  programName: text("program_name").notNull(), // "IKEA Affiliate Program"
  commissionRate: decimal("commission_rate", { precision: 5, scale: 2 }).notNull(), // 3.50 = 3.5%
  baseUrl: text("base_url").notNull(), // Base URL for affiliate links
  affiliateId: text("affiliate_id").notNull(), // Your affiliate ID with the retailer
  trackingParameter: text("tracking_parameter").notNull(), // URL parameter name for tracking (e.g., "tag", "ref")
  region: text("region").default("US").notNull(), // US, Canada, UK, etc.
  isActive: boolean("is_active").default(true),
  notes: text("notes"), // Program details, payment terms, etc.
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const affiliateClicks = pgTable("affiliate_clicks", {
  id: serial("id").primaryKey(),
  affiliateProgramId: integer("affiliate_program_id").notNull().references(() => affiliatePrograms.id),
  productSearchTerm: text("product_search_term").notNull(), // What user searched for
  retailerName: text("retailer_name").notNull(),
  originalUrl: text("original_url").notNull(), // Original product URL
  affiliateUrl: text("affiliate_url").notNull(), // URL with affiliate tracking
  userAgent: text("user_agent"), // Browser info for analytics
  ipAddress: text("ip_address"), // For geographic analytics
  sessionId: text("session_id"), // Track user sessions
  clickedAt: timestamp("clicked_at").defaultNow(),
  // Optional: track if this led to a purchase (requires retailer API integration)
  purchaseTracked: boolean("purchase_tracked").default(false),
  estimatedCommission: decimal("estimated_commission", { precision: 10, scale: 2 }), // Expected commission if purchased
});

// Insert schemas for affiliate tables
export const insertAffiliateProgramSchema = createInsertSchema(affiliatePrograms).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertAffiliateClickSchema = createInsertSchema(affiliateClicks).omit({
  id: true,
  clickedAt: true,
});

// Types for affiliate tables
export type InsertAffiliateProgram = z.infer<typeof insertAffiliateProgramSchema>;
export type AffiliateProgram = typeof affiliatePrograms.$inferSelect;

export type InsertAffiliateClick = z.infer<typeof insertAffiliateClickSchema>;
export type AffiliateClick = typeof affiliateClicks.$inferSelect;

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  reviews: many(reviews),
}));

export const productsRelations = relations(products, ({ many, one }) => ({
  reviews: many(reviews),
  advertisements: many(advertisements),
  sponsor: one(sponsors, {
    fields: [products.sponsorId],
    references: [sponsors.id],
  }),
  manufacturerPartner: one(manufacturerPartners, {
    fields: [products.manufacturerPartnerId],
    references: [manufacturerPartners.id],
  }),
}));

export const reviewsRelations = relations(reviews, ({ one }) => ({
  product: one(products, {
    fields: [reviews.productId],
    references: [products.id],
  }),
  user: one(users, {
    fields: [reviews.userId],
    references: [users.id],
  }),
}));

export const sponsorsRelations = relations(sponsors, ({ many }) => ({
  products: many(products),
  advertisements: many(advertisements),
}));

export const advertisementsRelations = relations(advertisements, ({ one }) => ({
  sponsor: one(sponsors, {
    fields: [advertisements.sponsorId],
    references: [sponsors.id],
  }),
  product: one(products, {
    fields: [advertisements.productId],
    references: [products.id],
  }),
}));

export const manufacturerPartnersRelations = relations(manufacturerPartners, ({ many }) => ({
  applications: many(partnershipApplications),
  documents: many(partnershipDocuments),
}));

export const partnershipApplicationsRelations = relations(partnershipApplications, ({ one }) => ({
  manufacturer: one(manufacturerPartners, {
    fields: [partnershipApplications.manufacturerId],
    references: [manufacturerPartners.id],
  }),
}));

export const partnershipDocumentsRelations = relations(partnershipDocuments, ({ one }) => ({
  manufacturer: one(manufacturerPartners, {
    fields: [partnershipDocuments.manufacturerId],
    references: [manufacturerPartners.id],
  }),
  verifiedByUser: one(users, {
    fields: [partnershipDocuments.verifiedBy],
    references: [users.id],
  }),
}));
