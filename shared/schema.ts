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
  providerId: varchar("provider_id"), // Keep for existing Replit Auth data
  role: text("role").notNull().default("user"), // user, manufacturer, sponsor, admin, super-admin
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

// Affiliate Programs table
export const affiliatePrograms = pgTable("affiliate_programs", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(), // Amazon Canada, IKEA, etc.
  affiliateId: text("affiliate_id").notNull(), // hvaiapps-20
  baseUrl: text("base_url").notNull(), // https://www.amazon.ca/dp/
  trackingParam: text("tracking_param").default("tag"), // Parameter name for affiliate ID
  commissionRate: decimal("commission_rate", { precision: 5, scale: 2 }), // 3.5% = 3.50
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

// Affiliate Clicks tracking table
export const affiliateClicks = pgTable("affiliate_clicks", {
  id: serial("id").primaryKey(),
  affiliateProgramId: integer("affiliate_program_id").references(() => affiliatePrograms.id).notNull(),
  productId: integer("product_id").references(() => products.id),
  userId: varchar("user_id").references(() => users.id),
  clickedUrl: text("clicked_url").notNull(),
  ipAddress: varchar("ip_address", { length: 45 }), // IPv6 support
  userAgent: text("user_agent"),
  referrerUrl: text("referrer_url"),
  clickedAt: timestamp("clicked_at").defaultNow(),
});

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

// Affiliate schemas
export const insertAffiliateProgramSchema = createInsertSchema(affiliatePrograms).omit({
  id: true,
  createdAt: true,
});

export const insertAffiliateClickSchema = createInsertSchema(affiliateClicks).omit({
  id: true,
  clickedAt: true,
});

export type InsertAffiliateProgram = z.infer<typeof insertAffiliateProgramSchema>;
export type AffiliateProgram = typeof affiliatePrograms.$inferSelect;

export type InsertAffiliateClick = z.infer<typeof insertAffiliateClickSchema>;
export type AffiliateClick = typeof affiliateClicks.$inferSelect;

// AI Scan Results table - stores only successful high-quality scans
export const aiScanResults = pgTable("ai_scan_results", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").references(() => users.id), // Optional user association
  imageHash: varchar("image_hash"), // SHA-256 hash of the uploaded image for cache lookup
  // AI identification data
  identifiedName: text("identified_name").notNull(),
  identifiedBrand: text("identified_brand"),
  identifiedModel: text("identified_model"),
  category: text("category").notNull(),
  productType: text("product_type").notNull(),
  confidence: decimal("confidence", { precision: 3, scale: 2 }).notNull(), // 0.00 to 1.00
  description: text("description").notNull(),
  // Image analysis metadata
  tagFound: boolean("tag_found").default(false),
  serialNumber: text("serial_number"),
  searchTerms: text("search_terms").array(), // Array of search terms used
  // Location data when scan was performed
  userLocation: text("user_location"), // Country/region
  detailedLocation: jsonb("detailed_location"), // City, region, coordinates etc.
  // Quality metrics
  imageQualityPassed: boolean("image_quality_passed").default(true),
  apiCostSaved: boolean("api_cost_saved").default(false), // If cached result was used
  // Web search results summary
  purchaseOptionsFound: integer("purchase_options_found").default(0),
  assemblyVideosFound: integer("assembly_videos_found").default(0),
  reviewsFound: integer("reviews_found").default(0),
  // Success metrics for analysis
  matchesFound: integer("matches_found").default(0), // Local database matches
  isSuccessfulScan: boolean("is_successful_scan").default(true), // Only true scans are saved
  createdAt: timestamp("created_at").defaultNow(),
  // User updates after finding product online
  userUpdatedBrand: text("user_updated_brand"),
  userUpdatedModel: text("user_updated_model"),
  userUpdatedProductType: text("user_updated_product_type"),
  userUpdatedCategory: text("user_updated_category"),
  userUpdatedDescription: text("user_updated_description"),
  userFoundProductUrl: text("user_found_product_url"),
  userNotes: text("user_notes"),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertAiScanResultSchema = createInsertSchema(aiScanResults).omit({
  id: true,
  createdAt: true,
});

export type InsertAiScanResult = z.infer<typeof insertAiScanResultSchema>;
export type AiScanResult = typeof aiScanResults.$inferSelect;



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

// Affiliate relations
export const affiliateProgramsRelations = relations(affiliatePrograms, ({ many }) => ({
  clicks: many(affiliateClicks),
}));

export const affiliateClicksRelations = relations(affiliateClicks, ({ one }) => ({
  affiliateProgram: one(affiliatePrograms, {
    fields: [affiliateClicks.affiliateProgramId],
    references: [affiliatePrograms.id],
  }),
  product: one(products, {
    fields: [affiliateClicks.productId],
    references: [products.id],
  }),
  user: one(users, {
    fields: [affiliateClicks.userId],
    references: [users.id],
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

// Scan History table for tracking user scan activities
export const scanHistory = pgTable("scan_history", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull(),
  imageHash: varchar("image_hash", { length: 64 }).notNull(),
  scanImageUrl: text("scan_image_url"), // Optional stored image URL
  aiPredictedName: text("ai_predicted_name").notNull(),
  aiPredictedBrand: text("ai_predicted_brand"),
  aiPredictedModel: text("ai_predicted_model"),
  aiPredictedProductId: integer("ai_predicted_product_id"),
  aiConfidenceScore: text("ai_confidence_score").notNull(),
  locationData: text("location_data"), // JSON string with location info
  webResultsCount: integer("web_results_count").default(0),
  localMatchesCount: integer("local_matches_count").default(0),
  // User feedback
  userCorrectedBrand: text("user_corrected_brand"),
  userCorrectedModel: text("user_corrected_model"),
  feedbackType: text("feedback_type"), // thumbs_up, thumbs_down, correction
  feedbackTimestamp: timestamp("feedback_timestamp"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Image Cache table for storing AI identification results
export const imageCacheEntries = pgTable("image_cache_entries", {
  id: serial("id").primaryKey(),
  imageHash: varchar("image_hash", { length: 64 }).notNull().unique(), // SHA-256 hash of image
  imageSize: integer("image_size"), // Image file size in bytes
  imageWidth: integer("image_width"), // Original image width
  imageHeight: integer("image_height"), // Original image height
  imageData: text("image_data"), // Base64 encoded image data for thumbnails
  mimeType: varchar("mime_type", { length: 50 }).default('image/jpeg'), // Image MIME type
  identificationResult: jsonb("identification_result").notNull(), // Cached AI response
  webResults: jsonb("web_results"), // Cached web search results
  matches: jsonb("matches"), // Cached database matches
  hitCount: integer("hit_count").default(1), // Number of times this cache was used
  lastHit: timestamp("last_hit").defaultNow(), // Last time this cache was accessed
  createdAt: timestamp("created_at").defaultNow(),
  expiresAt: timestamp("expires_at"), // Optional expiration date for cache invalidation
  // User feedback and corrections
  userCorrectedBrand: varchar("user_corrected_brand", { length: 255 }),
  userCorrectedModel: varchar("user_corrected_model", { length: 255 }),
  thumbsUpCount: integer("thumbs_up_count").default(0),
  thumbsDownCount: integer("thumbs_down_count").default(0),
  correctionCount: integer("correction_count").default(0),
});

// User feedback for AI identification results
export const scanFeedback = pgTable("scan_feedback", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id", { length: 256 }).notNull(),
  imageHash: varchar("image_hash", { length: 64 }).notNull(),
  originalBrand: varchar("original_brand", { length: 255 }),
  originalModel: varchar("original_model", { length: 255 }),
  correctedBrand: varchar("corrected_brand", { length: 255 }),
  correctedModel: varchar("corrected_model", { length: 255 }),
  feedbackType: varchar("feedback_type", { length: 20 }).notNull(), // 'thumbs_up', 'thumbs_down', 'correction'
  confidence: decimal("confidence", { precision: 3, scale: 2 }),
  createdAt: timestamp("created_at").defaultNow(),
});

// Cache statistics table
export const cacheStatistics = pgTable("cache_statistics", {
  id: serial("id").primaryKey(),
  date: timestamp("date").defaultNow(),
  totalRequests: integer("total_requests").default(0),
  cacheHits: integer("cache_hits").default(0),
  cacheMisses: integer("cache_misses").default(0),
  apiCallsSaved: integer("api_calls_saved").default(0),
  costSaved: decimal("cost_saved", { precision: 10, scale: 4 }).default("0.0000"), // Estimated cost saved in USD
});

// Insert schemas for cache tables
export const insertImageCacheEntrySchema = createInsertSchema(imageCacheEntries).omit({
  id: true,
  hitCount: true,
  lastHit: true,
  createdAt: true,
});

export const insertCacheStatisticsSchema = createInsertSchema(cacheStatistics).omit({
  id: true,
  date: true,
});

// Types for cache tables
export type InsertImageCacheEntry = z.infer<typeof insertImageCacheEntrySchema>;
export type ImageCacheEntry = typeof imageCacheEntries.$inferSelect;

export type InsertCacheStatistics = z.infer<typeof insertCacheStatisticsSchema>;
export type CacheStatistics = typeof cacheStatistics.$inferSelect;

// Active Learning System - User Feedback on AI Identifications
export const identificationFeedback = pgTable("identification_feedback", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").references(() => users.id), // Optional, can be guest users
  scanImageUrl: text("scan_image_url").notNull(), // URL/path to the scanned image
  aiPredictedProductId: integer("ai_predicted_product_id"), // Product ID AI initially predicted
  aiPredictedName: text("ai_predicted_name").notNull(), // Product name AI predicted
  aiPredictedBrand: text("ai_predicted_brand"), // Brand AI predicted
  aiConfidenceScore: decimal("ai_confidence_score", { precision: 3, scale: 2 }).notNull(), // 0.00 to 1.00
  userConfirmation: text("user_confirmation", { enum: ["CONFIRMED", "REJECTED", "PENDING"] }).default("PENDING").notNull(),
  userCorrectedProductId: integer("user_corrected_product_id"), // If user corrected, the actual product ID
  userCorrectedName: text("user_corrected_name"), // User-provided correct name
  userCorrectedBrand: text("user_corrected_brand"), // User-provided correct brand
  userCorrectedCategory: text("user_corrected_category"), // Furniture type selected by user
  userSubmittedTags: jsonb("user_submitted_tags"), // Additional tags like "modern", "oak", etc.
  alternativesShown: jsonb("alternatives_shown"), // The alternatives presented to user
  selectedAlternative: integer("selected_alternative"), // Which alternative user picked (if any)
  // Admin review process
  adminReviewed: boolean("admin_reviewed").default(false).notNull(),
  adminApproved: boolean("admin_approved"), // Admin validates this feedback
  adminNotes: text("admin_notes"), // Admin comments on the feedback
  // Consensus tracking
  consensusCount: integer("consensus_count").default(1).notNull(), // How many users gave same feedback
  isHighQuality: boolean("is_high_quality").default(false), // Marked as gold standard data
  // Metadata
  imageHash: varchar("image_hash", { length: 64 }), // Link to cached image analysis
  userAgent: text("user_agent"), // Device/browser info
  feedbackTimestamp: timestamp("feedback_timestamp").defaultNow().notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Alternative suggestions shown to users during feedback
export const feedbackAlternatives = pgTable("feedback_alternatives", {
  id: serial("id").primaryKey(),
  feedbackId: integer("feedback_id").references(() => identificationFeedback.id).notNull(),
  productId: integer("product_id"), // Reference to products table if it exists
  productName: text("product_name").notNull(),
  productBrand: text("product_brand"),
  productCategory: text("product_category"),
  confidenceScore: decimal("confidence_score", { precision: 3, scale: 2 }).notNull(),
  displayOrder: integer("display_order").notNull(), // Order shown to user
  wasSelected: boolean("was_selected").default(false), // If user selected this alternative
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Consensus tracking for quality control
export const feedbackConsensus = pgTable("feedback_consensus", {
  id: serial("id").primaryKey(),
  imageHash: varchar("image_hash", { length: 64 }).notNull(), // Same image, different feedback
  correctProductId: integer("correct_product_id"), // Agreed upon correct product
  correctProductName: text("correct_product_name"), // Agreed upon correct name
  correctProductBrand: text("correct_product_brand"), // Agreed upon correct brand
  correctCategory: text("correct_category"), // Agreed upon category
  agreementCount: integer("agreement_count").default(1).notNull(), // How many users agree
  disagreementCount: integer("disagreement_count").default(0).notNull(), // How many disagree
  confidenceThreshold: decimal("confidence_threshold", { precision: 3, scale: 2 }), // Min confidence for this consensus
  isValidated: boolean("is_validated").default(false), // Admin approved this consensus
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Insert schemas for Active Learning tables
export const insertIdentificationFeedbackSchema = createInsertSchema(identificationFeedback).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertFeedbackAlternativesSchema = createInsertSchema(feedbackAlternatives).omit({
  id: true,
  createdAt: true,
});

export const insertFeedbackConsensusSchema = createInsertSchema(feedbackConsensus).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

// Types for Active Learning
export type InsertIdentificationFeedback = z.infer<typeof insertIdentificationFeedbackSchema>;
export type IdentificationFeedback = typeof identificationFeedback.$inferSelect;

export type InsertFeedbackAlternatives = z.infer<typeof insertFeedbackAlternativesSchema>;
export type FeedbackAlternatives = typeof feedbackAlternatives.$inferSelect;

export const insertScanHistorySchema = createInsertSchema(scanHistory).omit({
  id: true,
  createdAt: true,
});

export type InsertScanHistory = z.infer<typeof insertScanHistorySchema>;
export type ScanHistory = typeof scanHistory.$inferSelect;

export type InsertFeedbackConsensus = z.infer<typeof insertFeedbackConsensusSchema>;
export type FeedbackConsensus = typeof feedbackConsensus.$inferSelect;
