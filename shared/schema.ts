/*
 * AssemblrAI - AI Powered Consumer & Business Platform
 * Database Schema - PROPRIETARY AND CONFIDENTIAL
 * Copyright (c) 2025 Mitchell Cayer Chabot, Founder and Owner
 * All rights reserved. Contains trade secrets and proprietary VILS technology.
 * Unauthorized copying, reverse engineering, or distribution is strictly prohibited.
 * Contact: hello@assemblrai.ca
 */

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
  role: text("role").notNull().default("user"), // user, business, sponsor, admin, super-admin
  isActive: boolean("is_active").default(true),
  // Subscription and scan tracking fields
  subscriptionTier: text("subscription_tier").default("free"), // free, tier1-small-business, tier2, tier3
  subscriptionStatus: text("subscription_status").default("active"), // active, cancelled, expired
  subscriptionExpiresAt: timestamp("subscription_expires_at"),
  aiScansUsed: integer("ai_scans_used").default(0), // Monthly AI scans used
  aiScansLimit: integer("ai_scans_limit").default(5), // Monthly AI scan limit (5 free for new users)
  scanAddOnsRemaining: integer("scan_add_ons_remaining").default(0), // Purchased scan add-ons
  lastScanReset: timestamp("last_scan_reset").defaultNow(), // When monthly scans were last reset
  // Analytics tracking fields for ChatGPT-4 inventory analysis
  analyticsCallsUsed: integer("analytics_calls_used").default(0), // Weekly analytics calls used
  analyticsCallsLimit: integer("analytics_calls_limit").default(1), // Weekly analytics limit (1 for business_lite, unlimited for higher tiers)
  lastAnalyticsReset: timestamp("last_analytics_reset").defaultNow(), // When weekly analytics calls were last reset
  // Business account fields (optional for personal accounts)
  accountType: text("account_type").default("personal"), // personal, business
  companyName: text("company_name"), // Business name
  businessType: text("business_type"), // Type of business (e.g., retail, manufacturing)
  industryType: text("industry_type"), // Industry category
  employeeCount: text("employee_count"), // Business size (1-10, 11-50, etc.)
  phoneNumber: text("phone_number"), // Business phone
  website: text("website"), // Business website
  // Business address
  addressStreet: text("address_street"), // Street address
  addressCity: text("address_city"), // City
  addressState: text("address_state"), // State/Province  
  addressZipCode: text("address_zip_code"), // ZIP/Postal code
  addressCountry: text("address_country"), // Country
  // Payment settings (for individual business Stripe accounts)
  stripePublicKey: text("stripe_public_key"), // Business owner's Stripe publishable key
  stripeSecretKey: text("stripe_secret_key"), // Business owner's Stripe secret key (encrypted)
  stripeAccountConnected: boolean("stripe_account_connected").default(false), // Has business set up payments
  // AssemblrAI subscription management (different from business payment processing)
  stripeCustomerId: text("stripe_customer_id"), // Customer ID for AssemblrAI subscriptions
  stripeSubscriptionId: text("stripe_subscription_id"), // Active subscription ID
  // Square NFC payment integration (for business checkout features)
  squareApplicationId: text("square_application_id"), // Square application ID for OAuth
  squareAccessToken: text("square_access_token"), // Encrypted Square OAuth access token
  squareRefreshToken: text("square_refresh_token"), // Encrypted Square OAuth refresh token
  squareLocationId: text("square_location_id"), // Primary Square location ID for payments
  squareAccountConnected: boolean("square_account_connected").default(false), // Has business connected Square account
  squareAccountStatus: text("square_account_status").default("disconnected"), // disconnected, connected, expired, error
  squareWebhookSignatureKey: text("square_webhook_signature_key"), // Webhook verification key
  squareTokenExpiresAt: timestamp("square_token_expires_at"), // When access token expires
  squareConnectedAt: timestamp("square_connected_at"), // When Square account was first connected
  // Payment provider preference for AI Scanner NFC payments
  preferredPaymentProvider: text("preferred_payment_provider").default("auto"), // auto, stripe, square
  // Marketing and terms
  marketingEmailConsent: boolean("marketing_email_consent").default(false),
  termsAcceptedAt: timestamp("terms_accepted_at"), // When user accepted terms
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Password reset tokens table for forgot password functionality
export const passwordResetTokens = pgTable("password_reset_tokens", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  token: varchar("token").notNull().unique(),
  expiresAt: timestamp("expires_at").notNull(),
  used: boolean("used").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const products = pgTable("products", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  brand: text("brand").notNull(),
  category: text("category").notNull(),
  qrCode: text("qr_code").unique().notNull(),
  videoUrl: text("video_url"), // Made nullable for copyright protection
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

// VILS (Visual Intelligence & Logistics System) tables

// AI PC Systems - represents registered AI PCs for business inventory management
export const aiPcSystems = pgTable("ai_pc_systems", {
  id: serial("id").primaryKey(),
  systemName: text("system_name").notNull(),
  businessId: varchar("business_id").notNull(), // Links to business/user account
  systemType: text("system_type").notNull().default("ai_pc"), // ai_pc, mobile_device
  apiKey: varchar("api_key").notNull().unique(), // Secure API key for mobile-PC communication
  isActive: boolean("is_active").default(true),
  lastHeartbeat: timestamp("last_heartbeat").defaultNow(), // Track AI PC connectivity
  systemSpecs: jsonb("system_specs"), // Store AI PC hardware/software info
  deviceInfo: jsonb("device_info"), // For mobile devices: model, os, app version etc
  location: text("location"), // Physical location (warehouse, store, etc.)
  assignedEmployeeIds: integer("assigned_employee_ids").array().default([]), // Array of employee IDs
  maxConcurrentUsers: integer("max_concurrent_users").default(5),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Employee Management - Business-created employee accounts
export const employees = pgTable("employees", {
  id: serial("id").primaryKey(),
  businessId: varchar("business_id").notNull(), // References user.id of business owner
  employeeId: varchar("employee_id").notNull().unique(), // Unique employee identifier
  email: varchar("email").notNull().unique(),
  firstName: varchar("first_name").notNull(),
  lastName: varchar("last_name").notNull(),
  phoneNumber: varchar("phone_number"),
  position: text("position"), // job title/role
  department: text("department"),
  status: text("status").notNull().default("active"), // active, inactive, suspended
  accessLevel: text("access_level").notNull().default("standard"), // standard, supervisor, manager
  assignedAiPcIds: integer("assigned_ai_pc_ids").array().default([]), // Array of AI PC system IDs
  workSchedule: jsonb("work_schedule"), // Shift times, days of week
  permissions: text("permissions").array().default(['scan', 'view_inventory']), // scan, view_inventory, manage_orders, etc.
  invitationSent: boolean("invitation_sent").default(false),
  invitationAccepted: boolean("invitation_accepted").default(false),
  userId: varchar("user_id"), // References users.id when employee accepts invitation
  lastActivity: timestamp("last_activity"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Local Inventory - tracks inventory managed by AI PC systems or mobile devices
export const localInventory = pgTable("local_inventory", {
  id: serial("id").primaryKey(),
  businessId: varchar("business_id").notNull(), // References user.id of business owner
  aiPcSystemId: integer("ai_pc_system_id").references(() => aiPcSystems.id, { onDelete: "cascade" }),
  productId: integer("product_id").references(() => products.id), // May be null for unrecognized items
  sku: text("sku"), // Business-specific SKU
  productName: text("product_name").notNull(),
  brand: text("brand"),
  category: text("category"),
  quantityOnHand: integer("quantity_on_hand").default(0),
  quantityReserved: integer("quantity_reserved").default(0), // Reserved for orders
  reorderPoint: integer("reorder_point").default(0), // Trigger reorder when stock hits this level
  maxStockLevel: integer("max_stock_level"),
  costPrice: decimal("cost_price", { precision: 10, scale: 2 }),
  sellPrice: decimal("sell_price", { precision: 10, scale: 2 }),
  currency: text("currency").default("USD"),
  location: text("location"), // Shelf, bin, warehouse location
  lastCountDate: timestamp("last_count_date"),
  // Image association
  imageHash: varchar("image_hash", { length: 64 }), // Link to imageCacheEntries
  scannedImageData: text("scanned_image_data"), // Base64 thumbnail for quick display
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// VILS Scan Requests - communication between mobile app and AI PC
export const vilsScanRequests = pgTable("vils_scan_requests", {
  id: serial("id").primaryKey(),
  mobileUserId: varchar("mobile_user_id").notNull().references(() => users.id),
  aiPcSystemId: integer("ai_pc_system_id").notNull().references(() => aiPcSystems.id),
  scannedProductId: integer("scanned_product_id").references(() => products.id),
  scanImageUrl: text("scan_image_url"), // AI-processed image from mobile scan
  requestType: text("request_type").notNull(), // "inventory_check", "sourcing_request", "reorder_trigger"
  requestData: jsonb("request_data"), // Additional request parameters
  status: text("status").notNull().default("pending"), // pending, processing, completed, failed
  response: jsonb("response"), // AI PC response with inventory/sourcing data
  processingStarted: timestamp("processing_started"),
  processingCompleted: timestamp("processing_completed"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Product Sourcing Rules - AI PC sourcing logic and supplier preferences
export const productSourcingRules = pgTable("product_sourcing_rules", {
  id: serial("id").primaryKey(),
  aiPcSystemId: integer("ai_pc_system_id").notNull().references(() => aiPcSystems.id),
  productCategory: text("product_category"), // Apply rule to specific category
  supplierName: text("supplier_name").notNull(),
  supplierApiEndpoint: text("supplier_api_endpoint"),
  supplierApiKey: text("supplier_api_key"), // Encrypted supplier API credentials
  priority: integer("priority").default(1), // 1 = highest priority supplier
  minimumOrderQuantity: integer("minimum_order_quantity"),
  leadTimeDays: integer("lead_time_days"),
  costMarkup: decimal("cost_markup", { precision: 5, scale: 2 }), // Percentage markup
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

// Supply Orders - tracks AI PC generated supply orders
export const supplyOrders = pgTable("supply_orders", {
  id: serial("id").primaryKey(),
  aiPcSystemId: integer("ai_pc_system_id").notNull().references(() => aiPcSystems.id),
  vilsScanRequestId: integer("vils_scan_request_id").references(() => vilsScanRequests.id),
  supplierName: text("supplier_name").notNull(),
  orderNumber: text("order_number"),
  orderStatus: text("order_status").default("pending"), // pending, ordered, shipped, delivered, cancelled
  totalAmount: decimal("total_amount", { precision: 10, scale: 2 }),
  currency: text("currency").default("USD"),
  expectedDelivery: timestamp("expected_delivery"),
  trackingNumber: text("tracking_number"),
  orderItems: jsonb("order_items"), // Array of ordered products with quantities
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Sales History - tracks sales transactions from inventory
export const salesHistory = pgTable("sales_history", {
  id: serial("id").primaryKey(),
  businessId: varchar("business_id").notNull(), // References user.id of business owner
  inventoryId: integer("inventory_id").notNull().references(() => localInventory.id, { onDelete: "cascade" }),
  productName: text("product_name").notNull(),
  brand: text("brand"),
  category: text("category"),
  quantitySold: integer("quantity_sold").notNull(),
  unitPrice: decimal("unit_price", { precision: 10, scale: 2 }),
  totalAmount: decimal("total_amount", { precision: 10, scale: 2 }),
  currency: text("currency").default("USD"),
  saleMethod: text("sale_method").default("mobile_scan"), // mobile_scan, ai_pc, manual
  customerId: text("customer_id"), // Optional customer reference
  customerName: text("customer_name"), // Optional customer name
  notes: text("notes"), // Optional sale notes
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

// Subscription plans table for managing tiers and pricing
export const subscriptionPlans = pgTable("subscription_plans", {
  id: serial("id").primaryKey(),
  tier: text("tier").notNull().unique(), // tier1, tier2, tier3
  name: text("name").notNull(), // "Basic", "Pro", "Premium"
  description: text("description").notNull(),
  price: decimal("price", { precision: 8, scale: 2 }).notNull(), // Monthly price
  currency: text("currency").default("USD"),
  scanAllowance: integer("scan_allowance").notNull(), // Monthly AI scans included
  features: text("features").array(), // Array of feature names
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Discount codes table for managing subscription discounts and free trials
export const discountCodes = pgTable("discount_codes", {
  id: serial("id").primaryKey(),
  code: text("code").notNull().unique(), // The discount code (e.g., "TRIAL30", "SAVE20")
  name: text("name").notNull(), // Display name (e.g., "30-Day Free Trial")
  description: text("description"), // Description of the discount
  type: text("type").notNull(), // "free_trial", "percentage", "fixed_amount"
  value: decimal("value", { precision: 8, scale: 2 }), // Percentage off (e.g., 20.00) or fixed amount
  trialDays: integer("trial_days"), // Number of free trial days (if type is "free_trial")
  maxUses: integer("max_uses"), // Maximum number of times code can be used (null = unlimited)
  currentUses: integer("current_uses").default(0), // Current usage count
  isActive: boolean("is_active").default(true),
  validFrom: timestamp("valid_from").defaultNow(), // When code becomes valid
  validUntil: timestamp("valid_until"), // When code expires (null = never expires)
  restrictToNewCustomers: boolean("restrict_to_new_customers").default(false), // Only for first-time subscribers
  createdBy: varchar("created_by").notNull().references(() => users.id), // Super admin who created it
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Discount code usage tracking table
export const discountCodeUsage = pgTable("discount_code_usage", {
  id: serial("id").primaryKey(),
  codeId: integer("code_id").notNull().references(() => discountCodes.id, { onDelete: "cascade" }),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  subscriptionId: text("subscription_id"), // Stripe subscription ID
  appliedAt: timestamp("applied_at").defaultNow(),
});

// Purchases table for tracking subscription and add-on purchases
export const purchases = pgTable("purchases", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  purchaseType: text("purchase_type").notNull(), // "subscription", "scan_addon"
  productId: text("product_id"), // App Store product ID
  transactionId: text("transaction_id").unique(), // App Store transaction ID
  planId: integer("plan_id"), // Reference to subscription plan if applicable
  quantity: integer("quantity").default(1), // For scan add-ons
  amount: decimal("amount", { precision: 8, scale: 2 }).notNull(),
  currency: text("currency").default("USD"),
  status: text("status").notNull().default("pending"), // pending, completed, cancelled, refunded
  subscriptionStartDate: timestamp("subscription_start_date"),
  subscriptionEndDate: timestamp("subscription_end_date"),
  receiptData: text("receipt_data"), // App Store receipt validation data
  discountCodeId: integer("discount_code_id").references(() => discountCodes.id), // Applied discount code
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Square Payment Transactions - Track NFC and digital wallet payments for business users
export const squarePaymentTransactions = pgTable("square_payment_transactions", {
  id: serial("id").primaryKey(),
  businessId: varchar("business_id").notNull().references(() => users.id, { onDelete: "cascade" }), // Business owner's user ID
  customerId: varchar("customer_id"), // AssemblrAI user ID if customer has account
  squareTransactionId: text("square_transaction_id").notNull().unique(), // Square's transaction ID
  squareOrderId: text("square_order_id"), // Square's order ID if applicable
  squareLocationId: text("square_location_id").notNull(), // Square location where payment was processed
  // Payment details
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(), // Total amount
  currency: text("currency").default("USD"),
  tipAmount: decimal("tip_amount", { precision: 10, scale: 2 }).default("0.00"), // Tip amount
  totalAmount: decimal("total_amount", { precision: 10, scale: 2 }).notNull(), // Amount + tip + fees
  squareApplicationFee: decimal("square_application_fee", { precision: 10, scale: 2 }), // Square's processing fee
  // Payment method and type
  paymentMethod: text("payment_method").notNull(), // "card", "apple_pay", "google_pay", "samsung_pay", "cash_app"
  paymentType: text("payment_type").notNull(), // "nfc", "chip", "swipe", "keyed", "digital_wallet"
  cardBrand: text("card_brand"), // "VISA", "MASTERCARD", "AMEX", "DISCOVER", etc.
  lastFourDigits: text("last_four_digits"), // Last 4 digits of card
  cardholderName: text("cardholder_name"), // If available
  // Transaction status and processing
  status: text("status").notNull().default("pending"), // pending, completed, failed, refunded, cancelled, disputed
  squarePaymentStatus: text("square_payment_status"), // Square's internal status
  receiptNumber: text("receipt_number"), // Square-generated receipt number
  receiptUrl: text("receipt_url"), // Link to Square-hosted receipt
  // Business context
  productType: text("product_type"), // "inventory_item", "service", "assembly_fee", "consultation"
  referenceOrderId: text("reference_order_id"), // Link to VILS supply order or inventory item
  description: text("description"), // Transaction description
  itemDetails: jsonb("item_details"), // Structured item data {items: [{name, price, quantity}]}
  // Customer information (optional)
  customerName: text("customer_name"), // Customer name if provided
  customerEmail: text("customer_email"), // Customer email for receipt
  customerPhone: text("customer_phone"), // Customer phone number
  // Processing metadata
  squareWebhookEventId: text("square_webhook_event_id"), // Square webhook event ID
  deviceId: text("device_id"), // Square Terminal or mobile device ID
  applicationId: text("application_id"), // Square application ID
  processingNotes: text("processing_notes"), // Any additional notes
  // Refund tracking
  refundedAmount: decimal("refunded_amount", { precision: 10, scale: 2 }).default("0.00"),
  refundReason: text("refund_reason"), // Reason for refund if applicable
  refundedAt: timestamp("refunded_at"), // When refund was processed
  refundedBy: varchar("refunded_by").references(() => users.id), // Who processed the refund
  // Integration with VILS system
  vilsScanRequestId: integer("vils_scan_request_id").references(() => vilsScanRequests.id), // Link to VILS scan if applicable
  inventoryId: integer("inventory_id").references(() => localInventory.id), // Link to inventory item if selling from stock
  // Timestamps
  processedAt: timestamp("processed_at"), // When payment was actually processed by Square
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Square Webhook Events - Track and process Square webhook notifications
export const squareWebhookEvents = pgTable("square_webhook_events", {
  id: serial("id").primaryKey(),
  businessId: varchar("business_id").notNull().references(() => users.id, { onDelete: "cascade" }), // Business owner's user ID
  squareEventId: text("square_event_id").notNull().unique(), // Square's event ID
  eventType: text("event_type").notNull(), // "payment.created", "payment.updated", "refund.created", etc.
  eventData: jsonb("event_data").notNull(), // Full webhook payload from Square
  // Processing status
  status: text("status").notNull().default("pending"), // pending, processed, failed, ignored
  processedAt: timestamp("processed_at"), // When event was processed
  processingNotes: text("processing_notes"), // Any processing notes or errors
  retryCount: integer("retry_count").default(0), // Number of processing attempts
  // Related transaction
  transactionId: integer("transaction_id").references(() => squarePaymentTransactions.id), // Link to our transaction record
  squareTransactionId: text("square_transaction_id"), // Square's transaction ID from the event
  // Timestamps
  squareCreatedAt: timestamp("square_created_at"), // When Square created the event
  receivedAt: timestamp("received_at").defaultNow(), // When we received the webhook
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

export const insertDiscountCodeSchema = createInsertSchema(discountCodes).omit({
  id: true,
  currentUses: true,
  createdAt: true,
  updatedAt: true,
});

export const insertDiscountCodeUsageSchema = createInsertSchema(discountCodeUsage).omit({
  id: true,
  appliedAt: true,
});

export const insertSquarePaymentTransactionSchema = createInsertSchema(squarePaymentTransactions).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertSquareWebhookEventSchema = createInsertSchema(squareWebhookEvents).omit({
  id: true,
  receivedAt: true,
  createdAt: true,
});

export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;
export type DiscountCode = typeof discountCodes.$inferSelect;
export type InsertDiscountCode = z.infer<typeof insertDiscountCodeSchema>;
export type DiscountCodeUsage = typeof discountCodeUsage.$inferSelect;
export type InsertDiscountCodeUsage = z.infer<typeof insertDiscountCodeUsageSchema>;
export type InsertSquarePaymentTransaction = z.infer<typeof insertSquarePaymentTransactionSchema>;
export type SquarePaymentTransaction = typeof squarePaymentTransactions.$inferSelect;
export type InsertSquareWebhookEvent = z.infer<typeof insertSquareWebhookEventSchema>;
export type SquareWebhookEvent = typeof squareWebhookEvents.$inferSelect;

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
  // Account type and business information (optional for personal accounts)
  accountType: z.enum(['personal', 'business']).default('personal'),
  // Business-specific fields (required when accountType is 'business')
  companyName: z.string().min(1, "Company name is required").optional(),
  businessType: z.string().min(1, "Business type is required").optional(),
  address: z.object({
    street: z.string().min(1, "Street address is required").optional(),
    city: z.string().min(1, "City is required").optional(), 
    state: z.string().min(2, "State/Province is required").optional(),
    zipCode: z.string().min(1, "ZIP/Postal code is required").optional(),
    country: z.string().min(1, "Country is required").optional(),
  }).optional(),
  phoneNumber: z.string().min(10, "Valid phone number is required").optional(),
  website: z.string().url("Please enter a valid website URL").optional().or(z.literal('')),
  industryType: z.enum([
    'retail', 'manufacturing', 'construction', 'furniture', 'home-improvement', 
    'electronics', 'automotive', 'healthcare', 'education', 'other'
  ]).optional(),
  // Subscription information for business accounts
  subscriptionTier: z.enum(['business-lite', 'business-tier1', 'tier1-small-business']).optional(),
  // Employee count for business sizing
  employeeCount: z.enum(['1-10', '11-50', '51-200', '201-500', '500+']).optional(),
  // Terms acceptance
  termsAccepted: z.boolean().refine(val => val, "You must accept the terms and conditions"),
  marketingEmailConsent: z.boolean().default(false),
}).refine(data => {
  // If account type is business, require business fields
  if (data.accountType === 'business') {
    return data.companyName && data.businessType && data.subscriptionTier && 
           data.address?.street && data.address?.city && data.address?.state && 
           data.address?.zipCode && data.address?.country && data.phoneNumber && data.industryType;
  }
  return true;
}, {
  message: "Business account requires company information, address, phone, and subscription tier",
  path: ["accountType"]
});

export type LoginData = z.infer<typeof loginSchema>;
export type RegisterData = z.infer<typeof registerSchema>;
export type InsertUser = z.infer<typeof insertUserSchema>;

export const insertPasswordResetTokenSchema = createInsertSchema(passwordResetTokens).omit({
  id: true,
  createdAt: true,
});

export type InsertPasswordResetToken = z.infer<typeof insertPasswordResetTokenSchema>;
export type PasswordResetToken = typeof passwordResetTokens.$inferSelect;

// Subscription schemas and types
export const insertSubscriptionPlanSchema = createInsertSchema(subscriptionPlans).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertPurchaseSchema = createInsertSchema(purchases).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertSubscriptionPlan = z.infer<typeof insertSubscriptionPlanSchema>;
export type SubscriptionPlan = typeof subscriptionPlans.$inferSelect;

export type InsertPurchase = z.infer<typeof insertPurchaseSchema>;
export type Purchase = typeof purchases.$inferSelect;

export type InsertProduct = z.infer<typeof insertProductSchema>;
export type Product = typeof products.$inferSelect;

export type InsertReview = z.infer<typeof insertReviewSchema>;
export type Review = typeof reviews.$inferSelect;

export type InsertSponsor = z.infer<typeof insertSponsorSchema>;
export type Sponsor = typeof sponsors.$inferSelect;

export type InsertAdvertisement = z.infer<typeof insertAdvertisementSchema>;
export type Advertisement = typeof advertisements.$inferSelect;

// VILS Schema Types and Validation
export const insertAiPcSystemSchema = createInsertSchema(aiPcSystems).omit({
  id: true,
  apiKey: true, // Generated server-side
  createdAt: true,
  updatedAt: true,
});

export const insertLocalInventorySchema = createInsertSchema(localInventory).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertVilsScanRequestSchema = createInsertSchema(vilsScanRequests).omit({
  id: true,
  createdAt: true,
});

export const insertProductSourcingRuleSchema = createInsertSchema(productSourcingRules).omit({
  id: true,
  createdAt: true,
});

export const insertSupplyOrderSchema = createInsertSchema(supplyOrders).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertSalesHistorySchema = createInsertSchema(salesHistory).omit({
  id: true,
  createdAt: true,
});

export type InsertAiPcSystem = z.infer<typeof insertAiPcSystemSchema>;
export type AiPcSystem = typeof aiPcSystems.$inferSelect;

export type InsertLocalInventory = z.infer<typeof insertLocalInventorySchema>;
export type LocalInventory = typeof localInventory.$inferSelect;

export type InsertVilsScanRequest = z.infer<typeof insertVilsScanRequestSchema>;
export type VilsScanRequest = typeof vilsScanRequests.$inferSelect;

export type InsertProductSourcingRule = z.infer<typeof insertProductSourcingRuleSchema>;
export type ProductSourcingRule = typeof productSourcingRules.$inferSelect;

export type InsertSupplyOrder = z.infer<typeof insertSupplyOrderSchema>;
export type SupplyOrder = typeof supplyOrders.$inferSelect;

export type InsertSalesHistory = z.infer<typeof insertSalesHistorySchema>;
export type SalesHistory = typeof salesHistory.$inferSelect;

// Employee schema and types
export const insertEmployeeSchema = createInsertSchema(employees).omit({
  id: true,
  employeeId: true, // Generated server-side
  createdAt: true,
  updatedAt: true,
});

export type InsertEmployee = z.infer<typeof insertEmployeeSchema>;
export type Employee = typeof employees.$inferSelect;

// VILS Request Types
export const VILS_REQUEST_TYPES = [
  "inventory_check",
  "sourcing_request", 
  "reorder_trigger",
  "stock_count_update"
] as const;

export type VilsRequestType = typeof VILS_REQUEST_TYPES[number];

export const VILS_REQUEST_STATUS = [
  "pending",
  "processing",
  "completed",
  "failed",
  "timeout"
] as const;

export type VilsRequestStatus = typeof VILS_REQUEST_STATUS[number];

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
  // Quality control flags
  isFlaggedForReview: boolean("is_flagged_for_review").default(false),
  flaggedAt: timestamp("flagged_at"),
  flaggedReason: text("flagged_reason"), // Why it was flagged (e.g., "multiple_negative_votes")
});

// Quality control flags for scan results requiring admin review
export const scanQualityFlags = pgTable("scan_quality_flags", {
  id: serial("id").primaryKey(),
  imageHash: varchar("image_hash", { length: 64 }).notNull(),
  scanId: integer("scan_id"), // Optional reference to specific scan
  flagType: varchar("flag_type", { length: 50 }).notNull(), // 'excessive_negative_votes', 'low_confidence', 'user_reported'
  flagReason: text("flag_reason").notNull(), // Detailed explanation
  negativeVoteCount: integer("negative_vote_count").default(0),
  positiveVoteCount: integer("positive_vote_count").default(0),
  totalVoteCount: integer("total_vote_count").default(0),
  flaggedBy: varchar("flagged_by"), // User ID who reported (for manual reports)
  flaggedAt: timestamp("flagged_at").defaultNow(),
  // Admin review
  reviewedBy: varchar("reviewed_by"), // Admin user ID who reviewed
  reviewedAt: timestamp("reviewed_at"),
  reviewStatus: varchar("review_status", { length: 20 }).default("pending"), // 'pending', 'approved', 'corrected', 'deleted'
  adminNotes: text("admin_notes"),
  correctedData: jsonb("corrected_data"), // Admin-provided correct identification
  isResolved: boolean("is_resolved").default(false),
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

export const insertScanQualityFlagSchema = createInsertSchema(scanQualityFlags).omit({
  id: true,
  flaggedAt: true,
});

// Types for cache tables
export type InsertImageCacheEntry = z.infer<typeof insertImageCacheEntrySchema>;
export type ImageCacheEntry = typeof imageCacheEntries.$inferSelect;

export type InsertCacheStatistics = z.infer<typeof insertCacheStatisticsSchema>;
export type CacheStatistics = typeof cacheStatistics.$inferSelect;

export type InsertScanQualityFlag = z.infer<typeof insertScanQualityFlagSchema>;
export type ScanQualityFlag = typeof scanQualityFlags.$inferSelect;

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

// === COMMUNITY TRAINING SCHEMA ===

// Flagged Scans - Scans that need community correction
export const flaggedScans = pgTable("flagged_scans", {
  id: serial("id").primaryKey(),
  imageHash: varchar("image_hash").notNull(), // Reference to cached scan
  scanImageUrl: text("scan_image_url").notNull(), // Original image URL
  aiIdentificationId: integer("ai_identification_id").references(() => identificationFeedback.id),
  // Current AI result
  currentName: text("current_name").notNull(),
  currentBrand: text("current_brand"),
  currentCategory: text("current_category").notNull(),
  currentConfidence: decimal("current_confidence", { precision: 5, scale: 4 }),
  currentDescription: text("current_description"),
  // Flag reasons
  flagReason: text("flag_reason").notNull(), // "low_confidence", "negative_feedback", "inconsistent"
  negativeVoteCount: integer("negative_vote_count").default(0),
  totalVoteCount: integer("total_vote_count").default(0),
  confidenceScore: decimal("confidence_score", { precision: 5, scale: 4 }),
  // Community correction tracking
  correctionCount: integer("correction_count").default(0), // How many corrections submitted
  consensusReached: boolean("consensus_reached").default(false), // 2+ users agree on correction
  isResolved: boolean("is_resolved").default(false), // Admin approved or auto-resolved
  priority: text("priority").default("medium"), // low, medium, high, urgent
  // Metadata
  flaggedByUserId: varchar("flagged_by_user_id").references(() => users.id),
  flaggedAt: timestamp("flagged_at").defaultNow().notNull(),
  resolvedAt: timestamp("resolved_at"),
  resolvedByUserId: varchar("resolved_by_user_id").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Community Corrections - User-submitted corrections for flagged scans  
export const communityCorrections = pgTable("community_corrections", {
  id: serial("id").primaryKey(),
  flaggedScanId: integer("flagged_scan_id").references(() => flaggedScans.id).notNull(),
  userId: varchar("user_id").references(() => users.id).notNull(),
  // Corrected identification
  correctedName: text("corrected_name").notNull(),
  correctedBrand: text("corrected_brand"),
  correctedCategory: text("corrected_category").notNull(),
  correctedDescription: text("corrected_description"),
  userTags: text("user_tags"), // Additional user-provided tags
  // Confidence and validation
  userConfidence: decimal("user_confidence", { precision: 3, scale: 2 }), // User's confidence in their correction
  validationScore: decimal("validation_score", { precision: 3, scale: 2 }), // Computed validation score
  agreementCount: integer("agreement_count").default(0), // Other users who agree with this correction
  disagreementCount: integer("disagreement_count").default(0), // Other users who disagree
  // Status
  status: text("status").default("pending"), // pending, validated, rejected, consensus
  isConsensusChoice: boolean("is_consensus_choice").default(false), // Chosen as the agreed correction
  qualityRating: integer("quality_rating"), // 1-5 rating from other users
  // Metadata
  submissionNotes: text("submission_notes"), // Optional explanation from user
  moderatorNotes: text("moderator_notes"), // Admin/moderator notes
  submittedAt: timestamp("submitted_at").defaultNow().notNull(),
  validatedAt: timestamp("validated_at"),
  validatedByUserId: varchar("validated_by_user_id").references(() => users.id),
});

// Community Contributions - Track user participation and reputation
export const communityContributions = pgTable("community_contributions", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").references(() => users.id).notNull().unique(),
  // Contribution statistics
  correctionsSubmitted: integer("corrections_submitted").default(0),
  correctionsValidated: integer("corrections_validated").default(0),
  correctionsRejected: integer("corrections_rejected").default(0),
  consensusAchieved: integer("consensus_achieved").default(0), // How many times user's correction became consensus
  // Quality metrics
  averageQualityRating: decimal("average_quality_rating", { precision: 3, scale: 2 }),
  accuracyScore: decimal("accuracy_score", { precision: 3, scale: 2 }), // Percentage of validated corrections
  helpfulnessRating: decimal("helpfulness_rating", { precision: 3, scale: 2 }), // Community rating
  // Reputation and gamification
  reputationPoints: integer("reputation_points").default(0),
  contributionLevel: text("contribution_level").default("newcomer"), // newcomer, contributor, expert, master
  badges: text("badges").array(), // Array of earned badges
  achievements: text("achievements").array(), // Special achievements
  streakDays: integer("streak_days").default(0), // Consecutive days with contributions
  longestStreak: integer("longest_streak").default(0),
  // Temporal tracking
  lastContributionAt: timestamp("last_contribution_at"),
  firstContributionAt: timestamp("first_contribution_at"),
  currentStreakStartAt: timestamp("current_streak_start_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// === COMMUNITY FEATURES SCHEMA ===

// User Projects - Assembly projects shared by users
export const userProjects = pgTable("user_projects", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").references(() => users.id).notNull(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  difficulty: text("difficulty").notNull(), // easy, medium, hard, expert
  estimatedTime: integer("estimated_time"), // in minutes
  category: text("category").notNull(), // kitchen, bedroom, etc.
  productType: text("product_type"), // furniture, appliance, etc.
  isPublic: boolean("is_public").default(true),
  isFeatured: boolean("is_featured").default(false),
  likeCount: integer("like_count").default(0),
  viewCount: integer("view_count").default(0),
  commentCount: integer("comment_count").default(0),
  helpRequestCount: integer("help_request_count").default(0),
  status: text("status").default("draft"), // draft, published, archived
  tags: text("tags").array(), // Array of tags like ["ikea", "beginner", "tools-required"]
  // Project images
  coverImageUrl: text("cover_image_url"),
  stepImages: jsonb("step_images"), // Array of {stepNumber, imageUrl, description}
  // Assembly data
  assemblySteps: jsonb("assembly_steps"), // Structured step data
  toolsRequired: text("tools_required").array(),
  materialsNeeded: text("materials_needed").array(),
  safetyTips: text("safety_tips").array(),
  commonIssues: jsonb("common_issues"), // {issue, solution} pairs
  // Metadata
  originalProductId: integer("original_product_id").references(() => products.id),
  scanResultId: integer("scan_result_id").references(() => aiScanResults.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Project Photos - Multiple photos per project
export const projectPhotos = pgTable("project_photos", {
  id: serial("id").primaryKey(),
  projectId: integer("project_id").references(() => userProjects.id).notNull(),
  userId: varchar("user_id").references(() => users.id).notNull(),
  imageUrl: text("image_url").notNull(),
  imageHash: varchar("image_hash"), // For caching and deduplication
  caption: text("caption"),
  stepNumber: integer("step_number"), // Which assembly step this photo relates to
  photoType: text("photo_type").default("progress"), // progress, finished, problem, tip
  isBeforePhoto: boolean("is_before_photo").default(false),
  isAfterPhoto: boolean("is_after_photo").default(false),
  uploadedAt: timestamp("uploaded_at").defaultNow(),
});

// Community Posts - General discussion, tips, questions
export const communityPosts = pgTable("community_posts", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").references(() => users.id).notNull(),
  title: text("title").notNull(),
  content: text("content").notNull(),
  postType: text("post_type").notNull(), // question, tip, showcase, help-request, discussion
  category: text("category"), // Same as room categories
  productType: text("product_type"),
  tags: text("tags").array(),
  // Engagement metrics
  likeCount: integer("like_count").default(0),
  replyCount: integer("reply_count").default(0),
  viewCount: integer("view_count").default(0),
  helpfulCount: integer("helpful_count").default(0), // For tips and answers
  // Status and moderation
  isPublic: boolean("is_public").default(true),
  isPinned: boolean("is_pinned").default(false),
  isSolved: boolean("is_solved").default(false), // For questions
  isModerated: boolean("is_moderated").default(false),
  moderationReason: text("moderation_reason"),
  // Associated content
  projectId: integer("project_id").references(() => userProjects.id),
  scanResultId: integer("scan_result_id").references(() => aiScanResults.id),
  productId: integer("product_id").references(() => products.id),
  attachedImages: jsonb("attached_images"), // Array of image URLs
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Post Replies - Comments and responses to community posts
export const postReplies = pgTable("post_replies", {
  id: serial("id").primaryKey(),
  postId: integer("post_id").references(() => communityPosts.id).notNull(),
  userId: varchar("user_id").references(() => users.id).notNull(),
  parentReplyId: integer("parent_reply_id"), // Self-reference will be added after table definition
  content: text("content").notNull(),
  // Engagement
  likeCount: integer("like_count").default(0),
  helpfulCount: integer("helpful_count").default(0),
  // Special markers
  isAcceptedAnswer: boolean("is_accepted_answer").default(false),
  isExpertReply: boolean("is_expert_reply").default(false), // From manufacturers/verified users
  // Attachments
  attachedImages: jsonb("attached_images"),
  attachedLinks: text("attached_links").array(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// User Interactions - Likes, follows, bookmarks
export const userInteractions = pgTable("user_interactions", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").references(() => users.id).notNull(),
  targetType: text("target_type").notNull(), // post, project, reply, user
  targetId: integer("target_id").notNull(), // ID of the target entity
  interactionType: text("interaction_type").notNull(), // like, bookmark, follow, helpful, report
  metadata: jsonb("metadata"), // Additional data like report reason
  createdAt: timestamp("created_at").defaultNow(),
});

// AI Training Feedback - Community helps improve AI accuracy
export const aiTrainingData = pgTable("ai_training_data", {
  id: serial("id").primaryKey(),
  scanResultId: integer("scan_result_id").references(() => aiScanResults.id).notNull(),
  userId: varchar("user_id").references(() => users.id).notNull(),
  correctionType: text("correction_type").notNull(), // brand, model, category, description, full-correction
  // Original AI data
  originalIdentification: jsonb("original_identification"),
  // User corrections
  correctedBrand: text("corrected_brand"),
  correctedModel: text("corrected_model"),
  correctedCategory: text("corrected_category"),
  correctedProductType: text("corrected_product_type"),
  correctedDescription: text("corrected_description"),
  // Validation
  confidenceLevel: integer("confidence_level"), // 1-5 how confident user is
  evidenceProvided: text("evidence_provided"), // URL, manual, etc.
  communityValidated: boolean("community_validated").default(false),
  validationCount: integer("validation_count").default(0),
  // Quality control
  isVerified: boolean("is_verified").default(false),
  verifiedBy: varchar("verified_by").references(() => users.id),
  verificationDate: timestamp("verification_date"),
  qualityScore: integer("quality_score"), // Computed based on community agreement
  createdAt: timestamp("created_at").defaultNow(),
});

// Community Achievements - Gamification
export const userAchievements = pgTable("user_achievements", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").references(() => users.id).notNull(),
  achievementType: text("achievement_type").notNull(), // helpful-replies, projects-shared, ai-trainer, expert-identifier
  achievementLevel: integer("achievement_level").default(1), // Bronze=1, Silver=2, Gold=3, Platinum=4
  title: text("title").notNull(), // "AI Training Expert", "Project Master", etc.
  description: text("description").notNull(),
  iconUrl: text("icon_url"),
  pointsAwarded: integer("points_awarded").default(0),
  earnedAt: timestamp("earned_at").defaultNow(),
});

// User reputation and expert status
export const userReputation = pgTable("user_reputation", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").references(() => users.id).unique().notNull(),
  totalPoints: integer("total_points").default(0),
  helpfulReplies: integer("helpful_replies").default(0),
  successfulIdentifications: integer("successful_identifications").default(0),
  projectsShared: integer("projects_shared").default(0),
  aiTrainingContributions: integer("ai_training_contributions").default(0),
  communityRank: text("community_rank").default("newcomer"), // newcomer, contributor, expert, master
  isVerifiedExpert: boolean("is_verified_expert").default(false),
  expertiseCategories: text("expertise_categories").array(), // Areas they're expert in
  lastActivityAt: timestamp("last_activity_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Notification system for community engagement
export const notifications = pgTable("notifications", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").references(() => users.id).notNull(),
  notificationType: text("notification_type").notNull(), // reply, like, follow, achievement, ai-feedback
  title: text("title").notNull(),
  message: text("message").notNull(),
  actionUrl: text("action_url"), // Deep link to relevant content
  // Related entities
  relatedEntityType: text("related_entity_type"), // post, project, reply, user
  relatedEntityId: integer("related_entity_id"),
  triggeredBy: varchar("triggered_by").references(() => users.id), // User who caused notification
  // Status
  isRead: boolean("is_read").default(false),
  isPushSent: boolean("is_push_sent").default(false),
  pushDeliveredAt: timestamp("push_delivered_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

// === INSERT SCHEMAS FOR COMMUNITY FEATURES ===

export const insertUserProjectSchema = createInsertSchema(userProjects).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertProjectPhotoSchema = createInsertSchema(projectPhotos).omit({
  id: true,
  uploadedAt: true,
});

export const insertCommunityPostSchema = createInsertSchema(communityPosts).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertPostReplySchema = createInsertSchema(postReplies).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertUserInteractionSchema = createInsertSchema(userInteractions).omit({
  id: true,
  createdAt: true,
});

export const insertAiTrainingDataSchema = createInsertSchema(aiTrainingData).omit({
  id: true,
  createdAt: true,
});

export const insertUserAchievementSchema = createInsertSchema(userAchievements).omit({
  id: true,
  earnedAt: true,
});

export const insertUserReputationSchema = createInsertSchema(userReputation).omit({
  id: true,
  updatedAt: true,
});

export const insertNotificationSchema = createInsertSchema(notifications).omit({
  id: true,
  createdAt: true,
});

// === INSERT SCHEMAS FOR COMMUNITY TRAINING ===

export const insertFlaggedScanSchema = createInsertSchema(flaggedScans).omit({
  id: true,
  flaggedAt: true,
  createdAt: true,
  updatedAt: true,
});

export const insertCommunityCorrectionsSchema = createInsertSchema(communityCorrections).omit({
  id: true,
  submittedAt: true,
});

export const insertCommunityContributionsSchema = createInsertSchema(communityContributions).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

// === TYPES FOR COMMUNITY TRAINING ===

export type InsertFlaggedScan = z.infer<typeof insertFlaggedScanSchema>;
export type FlaggedScan = typeof flaggedScans.$inferSelect;

export type InsertCommunityCorrections = z.infer<typeof insertCommunityCorrectionsSchema>;
export type CommunityCorrections = typeof communityCorrections.$inferSelect;

export type InsertCommunityContributions = z.infer<typeof insertCommunityContributionsSchema>;
export type CommunityContributions = typeof communityContributions.$inferSelect;

// === TYPES FOR COMMUNITY FEATURES ===

export type InsertUserProject = z.infer<typeof insertUserProjectSchema>;
export type UserProject = typeof userProjects.$inferSelect;

export type InsertProjectPhoto = z.infer<typeof insertProjectPhotoSchema>;
export type ProjectPhoto = typeof projectPhotos.$inferSelect;

export type InsertCommunityPost = z.infer<typeof insertCommunityPostSchema>;
export type CommunityPost = typeof communityPosts.$inferSelect;

export type InsertPostReply = z.infer<typeof insertPostReplySchema>;
export type PostReply = typeof postReplies.$inferSelect;

export type InsertUserInteraction = z.infer<typeof insertUserInteractionSchema>;
export type UserInteraction = typeof userInteractions.$inferSelect;

export type InsertAiTrainingData = z.infer<typeof insertAiTrainingDataSchema>;
export type AiTrainingData = typeof aiTrainingData.$inferSelect;

export type InsertUserAchievement = z.infer<typeof insertUserAchievementSchema>;
export type UserAchievement = typeof userAchievements.$inferSelect;

export type InsertUserReputation = z.infer<typeof insertUserReputationSchema>;
export type UserReputation = typeof userReputation.$inferSelect;

export type InsertNotification = z.infer<typeof insertNotificationSchema>;
export type Notification = typeof notifications.$inferSelect;

// === COMMUNITY RELATIONS ===

export const userProjectsRelations = relations(userProjects, ({ one, many }) => ({
  user: one(users, {
    fields: [userProjects.userId],
    references: [users.id],
  }),
  photos: many(projectPhotos),
  posts: many(communityPosts),
  originalProduct: one(products, {
    fields: [userProjects.originalProductId],
    references: [products.id],
  }),
  scanResult: one(aiScanResults, {
    fields: [userProjects.scanResultId],
    references: [aiScanResults.id],
  }),
}));

export const projectPhotosRelations = relations(projectPhotos, ({ one }) => ({
  project: one(userProjects, {
    fields: [projectPhotos.projectId],
    references: [userProjects.id],
  }),
  user: one(users, {
    fields: [projectPhotos.userId],
    references: [users.id],
  }),
}));

export const communityPostsRelations = relations(communityPosts, ({ one, many }) => ({
  user: one(users, {
    fields: [communityPosts.userId],
    references: [users.id],
  }),
  replies: many(postReplies),
  project: one(userProjects, {
    fields: [communityPosts.projectId],
    references: [userProjects.id],
  }),
  scanResult: one(aiScanResults, {
    fields: [communityPosts.scanResultId],
    references: [aiScanResults.id],
  }),
  product: one(products, {
    fields: [communityPosts.productId],
    references: [products.id],
  }),
}));

export const postRepliesRelations = relations(postReplies, ({ one, many }) => ({
  post: one(communityPosts, {
    fields: [postReplies.postId],
    references: [communityPosts.id],
  }),
  user: one(users, {
    fields: [postReplies.userId],
    references: [users.id],
  }),
  parentReply: one(postReplies, {
    fields: [postReplies.parentReplyId],
    references: [postReplies.id],
  }),
  childReplies: many(postReplies),
}));

export const userInteractionsRelations = relations(userInteractions, ({ one }) => ({
  user: one(users, {
    fields: [userInteractions.userId],
    references: [users.id],
  }),
}));

export const aiTrainingDataRelations = relations(aiTrainingData, ({ one }) => ({
  scanResult: one(aiScanResults, {
    fields: [aiTrainingData.scanResultId],
    references: [aiScanResults.id],
  }),
  user: one(users, {
    fields: [aiTrainingData.userId],
    references: [users.id],
  }),
  verifiedBy: one(users, {
    fields: [aiTrainingData.verifiedBy],
    references: [users.id],
  }),
}));

export const userAchievementsRelations = relations(userAchievements, ({ one }) => ({
  user: one(users, {
    fields: [userAchievements.userId],
    references: [users.id],
  }),
}));

export const userReputationRelations = relations(userReputation, ({ one }) => ({
  user: one(users, {
    fields: [userReputation.userId],
    references: [users.id],
  }),
}));

export const notificationsRelations = relations(notifications, ({ one }) => ({
  user: one(users, {
    fields: [notifications.userId],
    references: [users.id],
  }),
  triggeredByUser: one(users, {
    fields: [notifications.triggeredBy],
    references: [users.id],
  }),
}));
