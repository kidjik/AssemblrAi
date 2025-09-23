import { users, products, reviews, sponsors, advertisements, manufacturerPartners, partnershipApplications, partnershipDocuments, affiliatePrograms, affiliateClicks, aiScanResults, imageCacheEntries, scanQualityFlags, identificationFeedback, feedbackAlternatives, feedbackConsensus, scanHistory, flaggedScans, communityCorrections, communityContributions, userProjects, projectPhotos, communityPosts, postReplies, userInteractions, aiTrainingData, userAchievements, userReputation, notifications, passwordResetTokens, aiPcSystems, employees, localInventory, vilsScanRequests, productSourcingRules, supplyOrders, salesHistory, discountCodes, discountCodeUsage, squarePaymentTransactions, squareWebhookEvents, type User, type InsertUser, type UpsertUser, type Product, type InsertProduct, type Review, type InsertReview, type Sponsor, type InsertSponsor, type Advertisement, type InsertAdvertisement, type ManufacturerPartner, type InsertManufacturerPartner, type PartnershipApplication, type InsertPartnershipApplication, type PartnershipDocument, type InsertPartnershipDocument, type AffiliateProgram, type InsertAffiliateProgram, type AffiliateClick, type InsertAffiliateClick, type AiScanResult, type InsertAiScanResult, type ScanQualityFlag, type InsertScanQualityFlag, type IdentificationFeedback, type InsertIdentificationFeedback, type FeedbackAlternatives, type InsertFeedbackAlternatives, type FeedbackConsensus, type InsertFeedbackConsensus, type ScanHistory, type InsertScanHistory, type FlaggedScan, type InsertFlaggedScan, type CommunityCorrections, type InsertCommunityCorrections, type CommunityContributions, type InsertCommunityContributions, type UserProject, type InsertUserProject, type ProjectPhoto, type InsertProjectPhoto, type CommunityPost, type InsertCommunityPost, type PostReply, type InsertPostReply, type UserInteraction, type InsertUserInteraction, type AiTrainingData, type InsertAiTrainingData, type UserAchievement, type InsertUserAchievement, type UserReputation, type InsertUserReputation, type Notification, type InsertNotification, type PasswordResetToken, type InsertPasswordResetToken, type AiPcSystem, type InsertAiPcSystem, type Employee, type InsertEmployee, type LocalInventory, type InsertLocalInventory, type VilsScanRequest, type InsertVilsScanRequest, type DiscountCode, type InsertDiscountCode, type DiscountCodeUsage, type InsertDiscountCodeUsage, type SalesHistory, type InsertSalesHistory, type ProductSourcingRule, type InsertProductSourcingRule, type SupplyOrder, type InsertSupplyOrder, type SquarePaymentTransaction, type InsertSquarePaymentTransaction, type SquareWebhookEvent, type InsertSquareWebhookEvent } from "@shared/schema";
import { retailerManager } from "./integrations/retailer-apis";
import { db } from "./db";
import { eq, desc, and, sql, isNotNull, or } from "drizzle-orm";

export interface IStorage {
  // User operations
  // (IMPORTANT) these user operations are mandatory for Replit Auth.
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  getUserByEmail(email: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  getAllUsers(): Promise<User[]>;
  updateUser(id: string, updates: Partial<User>): Promise<User | undefined>;
  updateUserPassword(userId: string, hashedPassword: string): Promise<User | undefined>;
  deleteUser(id: string): Promise<void>;
  updateStripeCustomerId(userId: string, customerId: string): Promise<User | undefined>;
  updateUserStripeInfo(userId: string, customerId: string, subscriptionId: string): Promise<User | undefined>;
  cancelUserSubscription(userId: string): Promise<User | undefined>;
  getUserByStripeCustomerId(customerId: string): Promise<User | undefined>;
  getUserBySquareMerchantId(merchantId: string): Promise<User | undefined>;

  // Square payment integration operations
  updateUserSquareConnection(userId: string, updates: {
    squareApplicationId?: string;
    squareAccessToken?: string;
    squareRefreshToken?: string;
    squareLocationId?: string;
    squareAccountStatus?: string;
    squareWebhookSignatureKey?: string;
    squareTokenExpiresAt?: Date;
    squareConnectedAt?: Date;
  }): Promise<User | undefined>;
  disconnectUserSquareAccount(userId: string): Promise<User | undefined>;
  getUsersWithSquareAccounts(): Promise<User[]>;

  // Square payment transaction operations
  createSquareTransaction(transaction: InsertSquarePaymentTransaction): Promise<SquarePaymentTransaction>;
  getSquareTransaction(id: number): Promise<SquarePaymentTransaction | undefined>;
  getSquareTransactionBySquareId(squareTransactionId: string): Promise<SquarePaymentTransaction | undefined>;
  getSquareTransactionsByBusiness(businessId: string): Promise<SquarePaymentTransaction[]>;
  getSquareTransactionsByDateRange(businessId: string, startDate: Date, endDate: Date): Promise<SquarePaymentTransaction[]>;
  updateSquareTransactionStatus(id: number, status: string, squarePaymentStatus?: string): Promise<SquarePaymentTransaction | undefined>;
  refundSquareTransaction(id: number, refundAmount: string, refundReason: string, refundedBy: string): Promise<SquarePaymentTransaction | undefined>;
  getSquareTransactionStats(businessId: string): Promise<{
    totalTransactions: number;
    totalAmount: string;
    averageTransactionAmount: string;
    successfulTransactions: number;
    refundedAmount: string;
  }>;

  // Square webhook event operations
  createSquareWebhookEvent(event: InsertSquareWebhookEvent): Promise<SquareWebhookEvent>;
  getSquareWebhookEvent(id: number): Promise<SquareWebhookEvent | undefined>;
  getSquareWebhookEventBySquareId(squareEventId: string): Promise<SquareWebhookEvent | undefined>;
  updateSquareWebhookEventStatus(id: number, status: string, processingNotes?: string): Promise<SquareWebhookEvent | undefined>;
  getPendingSquareWebhookEvents(): Promise<SquareWebhookEvent[]>;
  getFailedSquareWebhookEvents(): Promise<SquareWebhookEvent[]>;

  // Password reset operations
  createPasswordResetToken(token: InsertPasswordResetToken): Promise<PasswordResetToken>;
  getPasswordResetToken(token: string): Promise<PasswordResetToken | undefined>;
  markPasswordResetTokenAsUsed(token: string): Promise<void>;
  cleanupExpiredPasswordResetTokens(): Promise<void>;
  
  // Product operations
  getProduct(id: number): Promise<Product | undefined>;
  getProductByQrCode(qrCode: string): Promise<Product | undefined>;
  getProductsByCategory(category: string): Promise<Product[]>;
  getAllProducts(): Promise<Product[]>;
  getBestSellerProducts(): Promise<Product[]>;
  getTopRatedProducts(): Promise<Product[]>;
  getManufacturerHotProducts(manufacturerId?: number): Promise<Product[]>;
  createProduct(product: InsertProduct): Promise<Product>;
  getSponsoredProducts(): Promise<Product[]>;
  
  // Review operations
  getReview(id: number): Promise<Review | undefined>;
  getReviewsByProduct(productId: number): Promise<Review[]>;
  getRecentReviews(limit?: number): Promise<Review[]>;
  createReview(review: InsertReview): Promise<Review>;
  
  // Sponsor operations
  getSponsor(id: number): Promise<Sponsor | undefined>;
  getAllSponsors(): Promise<Sponsor[]>;
  createSponsor(sponsor: InsertSponsor): Promise<Sponsor>;
  
  // Advertisement operations
  getAdvertisement(id: number): Promise<Advertisement | undefined>;
  getAdvertisementsByProduct(productId: number): Promise<Advertisement[]>;
  getActiveAdvertisements(): Promise<Advertisement[]>;
  createAdvertisement(advertisement: InsertAdvertisement): Promise<Advertisement>;
  recordAdView(advertisementId: number): Promise<void>;
  recordAdClick(advertisementId: number): Promise<void>;
  
  // Analytics
  getProductStats(productId: number): Promise<{
    totalViews: number;
    averageRating: number;
    totalReviews: number;
  }>;

  // Retailer integration
  syncProductWithRetailer(productId: number): Promise<Product | null>;
  searchRetailerProducts(query: string, retailer?: string): Promise<Product[]>;
  importProductFromRetailer(retailerName: string, retailerId: string): Promise<Product>;
  
  // Manufacturer Partnership operations
  getManufacturerPartner(id: number): Promise<ManufacturerPartner | undefined>;
  getManufacturerPartnerByEmail(email: string): Promise<ManufacturerPartner | undefined>;
  getAllManufacturerPartners(): Promise<ManufacturerPartner[]>;
  getPartnersByStatus(status: string): Promise<ManufacturerPartner[]>;
  createManufacturerPartner(partner: InsertManufacturerPartner): Promise<ManufacturerPartner>;
  updateManufacturerPartner(id: number, updates: Partial<ManufacturerPartner>): Promise<ManufacturerPartner | undefined>;
  
  // Partnership Application operations
  getPartnershipApplication(id: number): Promise<PartnershipApplication | undefined>;
  getApplicationsByManufacturer(manufacturerId: number): Promise<PartnershipApplication[]>;
  getApplicationsByRetailer(retailerName: string): Promise<PartnershipApplication[]>;
  getAllPartnershipApplications(): Promise<PartnershipApplication[]>;
  createPartnershipApplication(application: InsertPartnershipApplication): Promise<PartnershipApplication>;
  updatePartnershipApplication(id: number, updates: Partial<PartnershipApplication>): Promise<PartnershipApplication | undefined>;
  
  // Partnership Document operations
  getPartnershipDocument(id: number): Promise<PartnershipDocument | undefined>;
  getDocumentsByManufacturer(manufacturerId: number): Promise<PartnershipDocument[]>;
  createPartnershipDocument(document: InsertPartnershipDocument): Promise<PartnershipDocument>;
  updateDocumentVerification(id: number, status: string, notes?: string): Promise<PartnershipDocument | undefined>;

  // Affiliate program methods
  getAffiliateProgram(id: number): Promise<AffiliateProgram | undefined>;
  getAllAffiliatePrograms(): Promise<AffiliateProgram[]>;
  getActiveAffiliatePrograms(): Promise<AffiliateProgram[]>;
  createAffiliateProgram(program: InsertAffiliateProgram): Promise<AffiliateProgram>;
  updateAffiliateProgram(id: number, updates: Partial<AffiliateProgram>): Promise<AffiliateProgram | undefined>;

  getAffiliateClick(id: number): Promise<AffiliateClick | undefined>;
  getAllAffiliateClicks(): Promise<AffiliateClick[]>;
  getAffiliateClicksByProgram(programId: number): Promise<AffiliateClick[]>;
  getAffiliateClicksByDateRange(startDate: Date, endDate: Date): Promise<AffiliateClick[]>;
  createAffiliateClick(click: InsertAffiliateClick): Promise<AffiliateClick>;

  // AI Scan Result operations - only successful scans are stored
  getAiScanResult(id: number): Promise<AiScanResult | undefined>;
  getAllAiScanResults(): Promise<AiScanResult[]>;
  getAiScanResultsByUser(userId: string): Promise<AiScanResult[]>;
  getRecentSuccessfulScans(limit?: number): Promise<AiScanResult[]>;
  createAiScanResult(scanResult: InsertAiScanResult): Promise<AiScanResult>;
  getAiScanStats(): Promise<{
    totalSuccessfulScans: number;
    averageConfidence: number;
    mostScannedBrands: { brand: string; count: number }[];
    topCategories: { category: string; count: number }[];
  }>;
  deleteAiScanResult(id: number): Promise<void>;
  bulkDeleteAiScanResults(ids: number[]): Promise<void>;
  cleanupOrphanedImageCache(): Promise<number>;
  getUserScanHistory(userId: string): Promise<AiScanResult[]>;
  updateScanResult(id: number, updates: {
    userUpdatedBrand?: string;
    userUpdatedModel?: string;
    userFoundProductUrl?: string;
    userNotes?: string;
  }): Promise<AiScanResult | undefined>;
  getImageCacheStats(): Promise<{
    totalCacheEntries: number;
    entriesWithHits: number;
    totalCacheHits: number;
    avgHitCount: number;
    maxHitCount: number;
    cacheHitRate: number;
    estimatedCostSavings: number;
  }>;

  // Active Learning operations
  createIdentificationFeedback(feedback: InsertIdentificationFeedback): Promise<IdentificationFeedback>;
  getUserFeedbackForAI(): Promise<Array<{
    aiPredictedName: string;
    aiPredictedBrand: string | null;
    userCorrectedName: string | null;
    userCorrectedBrand: string | null;
    userCorrectedCategory: string | null;
    userSubmittedTags: any;
    consensusCount: number;
    imageHash: string | null;
  }>>;
  getIdentificationFeedback(options: {
    page: number;
    limit: number;
    reviewed?: boolean;
  }): Promise<{
    data: IdentificationFeedback[];
    total: number;
    page: number;
    totalPages: number;
  }>;
  updateIdentificationFeedback(id: number, updates: Partial<IdentificationFeedback>): Promise<IdentificationFeedback | undefined>;
  getFeedbackAnalytics(): Promise<{
    totalFeedback: number;
    confirmedFeedback: number;
    rejectedFeedback: number;
    averageConfidence: number;
    reviewedFeedback: number;
    pendingReview: number;
    highQualityFeedback: number;
    topCorrectedProducts: { productName: string; correctionCount: number }[];
  }>;

  // Super Admin user management
  getAllUsers(): Promise<User[]>;
  updateUser(id: string, updates: Partial<User>): Promise<User | undefined>;
  deleteUser(id: string): Promise<void>;
  getAllScanResults(): Promise<AiScanResult[]>;
  deleteScanResult(id: string): Promise<void>;
  getAllImageCache(): Promise<any[]>;

  // Quality control operations
  createQualityFlag(flag: InsertScanQualityFlag): Promise<ScanQualityFlag>;
  getQualityFlags(options?: { pending?: boolean; limit?: number }): Promise<ScanQualityFlag[]>;
  updateQualityFlag(id: number, updates: Partial<ScanQualityFlag>): Promise<ScanQualityFlag | undefined>;
  deleteQualityFlag(id: number): Promise<void>;
  checkAndFlagForQuality(imageHash: string): Promise<void>;
  updateCacheFeedback(imageHash: string, feedbackType: 'thumbs_up' | 'thumbs_down' | 'correction'): Promise<void>;
  recordScanFeedback(data: { scanId: number; feedbackType: 'positive' | 'negative'; userId: string; timestamp: string }): Promise<{ flaggedForReview?: boolean }>;

  // === COMMUNITY TRAINING STORAGE INTERFACE ===
  
  // Flagged Scans operations - scans that need community correction
  getFlaggedScans(options?: { 
    priority?: string; 
    flagReason?: string; 
    isResolved?: boolean; 
    limit?: number; 
    offset?: number; 
  }): Promise<FlaggedScan[]>;
  getFlaggedScan(id: number): Promise<FlaggedScan | undefined>;
  createFlaggedScan(flaggedScan: InsertFlaggedScan): Promise<FlaggedScan>;
  updateFlaggedScan(id: number, updates: Partial<FlaggedScan>): Promise<FlaggedScan | undefined>;
  resolveFlaggedScan(id: number, resolvedByUserId: string): Promise<FlaggedScan | undefined>;
  
  // Community Corrections operations - user-submitted corrections
  getCommunityCorrections(flaggedScanId: number): Promise<CommunityCorrections[]>;
  createCommunityCorrection(correction: InsertCommunityCorrections): Promise<CommunityCorrections>;
  validateCommunityCorrection(id: number, validatedByUserId: string, status: 'validated' | 'rejected'): Promise<CommunityCorrections | undefined>;
  getUserCorrections(userId: string, limit?: number): Promise<CommunityCorrections[]>;
  
  // Community Contributions operations - user participation tracking
  getCommunityContributions(userId: string): Promise<CommunityContributions | undefined>;
  createOrUpdateCommunityContributions(userId: string, updates: Partial<CommunityContributions>): Promise<CommunityContributions>;
  incrementUserContributions(userId: string, actionType: 'correction_submitted' | 'correction_validated' | 'consensus_achieved'): Promise<void>;
  getTopContributors(limit?: number): Promise<Array<CommunityContributions & { user: User }>>;
  calculateUserReputation(userId: string): Promise<number>;

  // Automatic flagging based on AI confidence thresholds
  flagLowConfidenceScan(aiScanResult: AiScanResult): Promise<FlaggedScan | null>;

  // === COMMUNITY FEATURES STORAGE INTERFACE ===

  // User Projects operations
  getUserProject(id: number): Promise<UserProject | undefined>;
  getUserProjects(userId: string, options?: { category?: string; difficulty?: string; isPublic?: boolean }): Promise<UserProject[]>;
  getFeaturedProjects(limit?: number): Promise<UserProject[]>;
  getPublicProjects(options?: { page?: number; limit?: number; category?: string; sortBy?: string }): Promise<{ data: UserProject[]; total: number }>;
  createUserProject(project: InsertUserProject): Promise<UserProject>;
  updateUserProject(id: number, updates: Partial<UserProject>): Promise<UserProject | undefined>;
  deleteUserProject(id: number): Promise<void>;
  incrementProjectViews(id: number): Promise<void>;

  // Project Photos operations
  getProjectPhotos(projectId: number): Promise<ProjectPhoto[]>;
  createProjectPhoto(photo: InsertProjectPhoto): Promise<ProjectPhoto>;
  deleteProjectPhoto(id: number): Promise<void>;

  // Community Posts operations
  getCommunityPost(id: number): Promise<CommunityPost | undefined>;
  getCommunityPosts(options?: { 
    category?: string; 
    postType?: string; 
    userId?: string;
    page?: number; 
    limit?: number; 
    sortBy?: string;
  }): Promise<{ data: CommunityPost[]; total: number }>;
  createCommunityPost(post: InsertCommunityPost): Promise<CommunityPost>;
  updateCommunityPost(id: number, updates: Partial<CommunityPost>): Promise<CommunityPost | undefined>;
  deleteCommunityPost(id: number): Promise<void>;
  incrementPostViews(id: number): Promise<void>;

  // Post Replies operations
  getPostReplies(postId: number): Promise<PostReply[]>;
  createPostReply(reply: InsertPostReply): Promise<PostReply>;
  updatePostReply(id: number, updates: Partial<PostReply>): Promise<PostReply | undefined>;
  deletePostReply(id: number): Promise<void>;

  // User Interactions operations
  getUserInteraction(userId: string, targetType: string, targetId: number, interactionType: string): Promise<UserInteraction | undefined>;
  createUserInteraction(interaction: InsertUserInteraction): Promise<UserInteraction>;
  deleteUserInteraction(userId: string, targetType: string, targetId: number, interactionType: string): Promise<void>;
  
  // VILS Inventory operations
  updateLocalInventoryQuantity(id: number, quantityChange: number): Promise<LocalInventory | undefined>;
  createSalesHistory(salesRecord: InsertSalesHistory): Promise<SalesHistory>;
  
  // === VILS (Visual Intelligence & Logistics System) OPERATIONS ===
  
  // AI PC System management
  getAiPcSystem(id: number): Promise<AiPcSystem | undefined>;
  getAiPcSystemByApiKey(apiKey: string): Promise<AiPcSystem | undefined>;
  getAiPcSystemsByBusiness(businessId: string): Promise<AiPcSystem[]>;
  createAiPcSystem(system: InsertAiPcSystem): Promise<AiPcSystem>;
  updateAiPcSystem(id: number, updates: Partial<AiPcSystem>): Promise<AiPcSystem | undefined>;
  updateAiPcHeartbeat(id: number): Promise<void>;
  
  // Employee Management - Business-created employee accounts
  getEmployee(id: number): Promise<Employee | undefined>;
  getEmployeeByEmployeeId(employeeId: string): Promise<Employee | undefined>;
  getEmployeeByEmail(email: string): Promise<Employee | undefined>;
  getEmployeesByBusiness(businessId: string): Promise<Employee[]>;
  getEmployeesByAiPcSystem(aiPcSystemId: number): Promise<Employee[]>;
  createEmployee(employee: InsertEmployee): Promise<Employee>;
  updateEmployee(id: number, updates: Partial<Employee>): Promise<Employee | undefined>;
  deleteEmployee(id: number): Promise<void>;
  assignEmployeeToAiPc(employeeId: number, aiPcSystemId: number): Promise<void>;
  removeEmployeeFromAiPc(employeeId: number, aiPcSystemId: number): Promise<void>;
  markEmployeeInvitationSent(id: number): Promise<void>;
  markEmployeeInvitationAccepted(id: number, userId: string): Promise<void>;
  getEmployeeActivity(employeeId: number, days?: number): Promise<any[]>;
  
  // Local Inventory management
  getLocalInventory(id: number): Promise<LocalInventory | undefined>;
  getInventoryByAiPcSystem(aiPcSystemId: number): Promise<LocalInventory[]>;
  getInventoryByProduct(productId: number): Promise<LocalInventory[]>;
  getInventoryBySku(aiPcSystemId: number, sku: string): Promise<LocalInventory | undefined>;
  getInventoryByProductDetails(businessId: string, productName: string, brand: string, category: string): Promise<LocalInventory | undefined>;
  createLocalInventory(inventory: InsertLocalInventory): Promise<LocalInventory>;
  updateLocalInventory(id: number, updates: Partial<LocalInventory>): Promise<LocalInventory | undefined>;
  updateInventoryQuantity(id: number, quantityChange: number): Promise<LocalInventory | undefined>;
  deleteLocalInventory(id: number): Promise<void>;
  getLowStockItems(aiPcSystemId: number): Promise<LocalInventory[]>;
  
  // Sales History management
  getSalesHistory(businessId: string): Promise<SalesHistory[]>;
  getSalesHistoryByProduct(businessId: string, productName: string): Promise<SalesHistory[]>;
  createSalesRecord(sale: InsertSalesHistory): Promise<SalesHistory>;
  getTotalSalesRevenue(businessId: string, startDate?: Date, endDate?: Date): Promise<number>;
  
  // VILS Scan Request management
  getVilsScanRequest(id: number): Promise<VilsScanRequest | undefined>;
  getVilsScanRequestsByUser(userId: string): Promise<VilsScanRequest[]>;
  getVilsScanRequestsByAiPc(aiPcSystemId: number): Promise<VilsScanRequest[]>;
  getPendingVilsRequests(aiPcSystemId: number): Promise<VilsScanRequest[]>;
  createVilsScanRequest(request: InsertVilsScanRequest): Promise<VilsScanRequest>;
  updateVilsScanRequest(id: number, updates: Partial<VilsScanRequest>): Promise<VilsScanRequest | undefined>;
  completeVilsScanRequest(id: number, response: any): Promise<VilsScanRequest | undefined>;
  
  // Product Sourcing Rules management
  getProductSourcingRule(id: number): Promise<ProductSourcingRule | undefined>;
  getSourcingRulesByAiPc(aiPcSystemId: number): Promise<ProductSourcingRule[]>;
  getSourcingRulesByCategory(aiPcSystemId: number, category: string): Promise<ProductSourcingRule[]>;
  createProductSourcingRule(rule: InsertProductSourcingRule): Promise<ProductSourcingRule>;
  updateProductSourcingRule(id: number, updates: Partial<ProductSourcingRule>): Promise<ProductSourcingRule | undefined>;
  
  // Supply Order management
  getSupplyOrder(id: number): Promise<SupplyOrder | undefined>;
  getSupplyOrdersByAiPc(aiPcSystemId: number): Promise<SupplyOrder[]>;
  getSupplyOrdersByStatus(aiPcSystemId: number, status: string): Promise<SupplyOrder[]>;
  createSupplyOrder(order: InsertSupplyOrder): Promise<SupplyOrder>;
  updateSupplyOrder(id: number, updates: Partial<SupplyOrder>): Promise<SupplyOrder | undefined>;
  getInteractionCounts(targetType: string, targetId: number): Promise<{ [key: string]: number }>;

  // AI Training Data operations
  getAiTrainingData(scanResultId: number): Promise<AiTrainingData[]>;
  createAiTrainingData(trainingData: InsertAiTrainingData): Promise<AiTrainingData>;
  getTrainingDataForReview(limit?: number): Promise<AiTrainingData[]>;
  updateTrainingDataVerification(id: number, isVerified: boolean, verifiedBy: string): Promise<AiTrainingData | undefined>;

  // User Achievements operations
  getUserAchievements(userId: string): Promise<UserAchievement[]>;
  createUserAchievement(achievement: InsertUserAchievement): Promise<UserAchievement>;

  // User Reputation operations
  getUserReputation(userId: string): Promise<UserReputation | undefined>;
  createUserReputation(reputation: InsertUserReputation): Promise<UserReputation>;
  updateUserReputation(userId: string, updates: Partial<UserReputation>): Promise<UserReputation | undefined>;
  getTopContributors(limit?: number): Promise<UserReputation[]>;

  // Notifications operations
  getUserNotifications(userId: string, options?: { unreadOnly?: boolean; limit?: number }): Promise<Notification[]>;
  createNotification(notification: InsertNotification): Promise<Notification>;
  markNotificationAsRead(id: number): Promise<void>;
  markAllNotificationsAsRead(userId: string): Promise<void>;
  deleteNotification(id: number): Promise<void>;

  // Discount Code operations
  getDiscountCode(id: number): Promise<DiscountCode | undefined>;
  getDiscountCodeByCode(code: string): Promise<DiscountCode | undefined>;
  getAllDiscountCodes(): Promise<DiscountCode[]>;
  getActiveDiscountCodes(): Promise<DiscountCode[]>;
  createDiscountCode(discountCode: InsertDiscountCode): Promise<DiscountCode>;
  updateDiscountCode(id: number, updates: Partial<DiscountCode>): Promise<DiscountCode | undefined>;
  validateDiscountCode(code: string, userId: string): Promise<{ valid: boolean; discountCode?: DiscountCode; error?: string }>;
  incrementDiscountCodeUsage(codeId: number): Promise<void>;
  recordDiscountCodeUsage(codeId: number, userId: string, subscriptionId?: string): Promise<DiscountCodeUsage>;
  getDiscountCodeUsage(codeId: number): Promise<DiscountCodeUsage[]>;
  getUserDiscountCodeUsage(userId: string): Promise<DiscountCodeUsage[]>;
  deactivateDiscountCode(id: number): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  // (IMPORTANT) these user operations are mandatory for Replit Auth.

  async getUser(id: string): Promise<User | undefined> {
    try {
      const [user] = await db.select().from(users).where(eq(users.id, id));
      return user;
    } catch (error) {
      console.error("Database error in getUser:", error);
      throw error;
    }
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    // Generate unique ID for new user
    const userId = `local_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    const [user] = await db
      .insert(users)
      .values({
        ...insertUser,
        id: userId,
      })
      .returning();
    return user;
  }

  async getAllUsers(): Promise<User[]> {
    try {
      return await db.select().from(users).orderBy(desc(users.createdAt));
    } catch (error) {
      console.error("Database error in getAllUsers:", error);
      throw error;
    }
  }

  async updateUser(id: string, updates: Partial<User>): Promise<User | undefined> {
    const [user] = await db
      .update(users)
      .set({
        ...updates,
        updatedAt: new Date(),
      })
      .where(eq(users.id, id))
      .returning();
    return user || undefined;
  }

  async updateStripeCustomerId(userId: string, customerId: string): Promise<User | undefined> {
    const [user] = await db
      .update(users)
      .set({
        stripeCustomerId: customerId,
        updatedAt: new Date(),
      })
      .where(eq(users.id, userId))
      .returning();
    return user || undefined;
  }

  async updateUserStripeInfo(userId: string, customerId: string, subscriptionId: string): Promise<User | undefined> {
    const [user] = await db
      .update(users)
      .set({
        stripeCustomerId: customerId,
        stripeSubscriptionId: subscriptionId,
        updatedAt: new Date(),
      })
      .where(eq(users.id, userId))
      .returning();
    return user || undefined;
  }

  async cancelUserSubscription(userId: string): Promise<User | undefined> {
    const [user] = await db
      .update(users)
      .set({
        subscriptionStatus: "cancelled",
        updatedAt: new Date(),
      })
      .where(eq(users.id, userId))
      .returning();
    return user || undefined;
  }

  async getUserByStripeCustomerId(customerId: string): Promise<User | undefined> {
    try {
      const [user] = await db
        .select()
        .from(users)
        .where(eq(users.stripeCustomerId, customerId))
        .limit(1);
      return user || undefined;
    } catch (error) {
      console.error('Error getting user by Stripe customer ID:', error);
      return undefined;
    }
  }

  async getUserBySquareMerchantId(merchantId: string): Promise<User | undefined> {
    try {
      const [user] = await db
        .select()
        .from(users)
        .where(eq(users.squareMerchantId, merchantId))
        .limit(1);
      return user || undefined;
    } catch (error) {
      console.error('Error getting user by Square merchant ID:', error);
      return undefined;
    }
  }

  // Square payment integration implementations
  async updateUserSquareConnection(userId: string, updates: {
    squareApplicationId?: string;
    squareAccessToken?: string;
    squareRefreshToken?: string;
    squareLocationId?: string;
    squareAccountStatus?: string;
    squareWebhookSignatureKey?: string;
    squareTokenExpiresAt?: Date;
    squareConnectedAt?: Date;
  }): Promise<User | undefined> {
    try {
      const updateData: any = { ...updates, updatedAt: new Date() };
      if (updates.squareAccessToken || updates.squareLocationId) {
        updateData.squareAccountConnected = true;
      }
      
      const [updatedUser] = await db
        .update(users)
        .set(updateData)
        .where(eq(users.id, userId))
        .returning();
      return updatedUser || undefined;
    } catch (error) {
      console.error('Error updating user Square connection:', error);
      return undefined;
    }
  }

  async disconnectUserSquareAccount(userId: string): Promise<User | undefined> {
    try {
      const [updatedUser] = await db
        .update(users)
        .set({
          squareApplicationId: null,
          squareAccessToken: null,
          squareRefreshToken: null,
          squareLocationId: null,
          squareAccountConnected: false,
          squareAccountStatus: 'disconnected',
          squareWebhookSignatureKey: null,
          squareTokenExpiresAt: null,
          updatedAt: new Date()
        })
        .where(eq(users.id, userId))
        .returning();
      return updatedUser || undefined;
    } catch (error) {
      console.error('Error disconnecting user Square account:', error);
      return undefined;
    }
  }

  async getUsersWithSquareAccounts(): Promise<User[]> {
    try {
      return await db
        .select()
        .from(users)
        .where(eq(users.squareAccountConnected, true));
    } catch (error) {
      console.error('Error getting users with Square accounts:', error);
      return [];
    }
  }

  // Square payment transaction implementations
  async createSquareTransaction(transaction: InsertSquarePaymentTransaction): Promise<SquarePaymentTransaction> {
    try {
      const [createdTransaction] = await db
        .insert(squarePaymentTransactions)
        .values(transaction)
        .returning();
      return createdTransaction;
    } catch (error) {
      console.error('Error creating Square transaction:', error);
      throw error;
    }
  }

  async getSquareTransaction(id: number): Promise<SquarePaymentTransaction | undefined> {
    try {
      const [transaction] = await db
        .select()
        .from(squarePaymentTransactions)
        .where(eq(squarePaymentTransactions.id, id))
        .limit(1);
      return transaction || undefined;
    } catch (error) {
      console.error('Error getting Square transaction:', error);
      return undefined;
    }
  }

  async getSquareTransactionBySquareId(squareTransactionId: string): Promise<SquarePaymentTransaction | undefined> {
    try {
      const [transaction] = await db
        .select()
        .from(squarePaymentTransactions)
        .where(eq(squarePaymentTransactions.squareTransactionId, squareTransactionId))
        .limit(1);
      return transaction || undefined;
    } catch (error) {
      console.error('Error getting Square transaction by Square ID:', error);
      return undefined;
    }
  }

  async getSquareTransactionsByBusiness(businessId: string): Promise<SquarePaymentTransaction[]> {
    try {
      return await db
        .select()
        .from(squarePaymentTransactions)
        .where(eq(squarePaymentTransactions.businessId, businessId))
        .orderBy(desc(squarePaymentTransactions.createdAt));
    } catch (error) {
      console.error('Error getting Square transactions by business:', error);
      return [];
    }
  }

  async getSquareTransactionsByDateRange(businessId: string, startDate: Date, endDate: Date): Promise<SquarePaymentTransaction[]> {
    try {
      return await db
        .select()
        .from(squarePaymentTransactions)
        .where(
          and(
            eq(squarePaymentTransactions.businessId, businessId),
            sql`${squarePaymentTransactions.createdAt} >= ${startDate}`,
            sql`${squarePaymentTransactions.createdAt} <= ${endDate}`
          )
        )
        .orderBy(desc(squarePaymentTransactions.createdAt));
    } catch (error) {
      console.error('Error getting Square transactions by date range:', error);
      return [];
    }
  }

  async updateSquareTransactionStatus(id: number, status: string, squarePaymentStatus?: string): Promise<SquarePaymentTransaction | undefined> {
    try {
      const updateData: any = { status, updatedAt: new Date() };
      if (squarePaymentStatus) {
        updateData.squarePaymentStatus = squarePaymentStatus;
      }
      
      const [updatedTransaction] = await db
        .update(squarePaymentTransactions)
        .set(updateData)
        .where(eq(squarePaymentTransactions.id, id))
        .returning();
      return updatedTransaction || undefined;
    } catch (error) {
      console.error('Error updating Square transaction status:', error);
      return undefined;
    }
  }

  async refundSquareTransaction(id: number, refundAmount: string, refundReason: string, refundedBy: string): Promise<SquarePaymentTransaction | undefined> {
    try {
      const [updatedTransaction] = await db
        .update(squarePaymentTransactions)
        .set({
          refundedAmount: refundAmount,
          refundReason,
          refundedAt: new Date(),
          refundedBy,
          status: 'refunded',
          updatedAt: new Date()
        })
        .where(eq(squarePaymentTransactions.id, id))
        .returning();
      return updatedTransaction || undefined;
    } catch (error) {
      console.error('Error refunding Square transaction:', error);
      return undefined;
    }
  }

  async getSquareTransactionStats(businessId: string): Promise<{
    totalTransactions: number;
    totalAmount: string;
    averageTransactionAmount: string;
    successfulTransactions: number;
    refundedAmount: string;
  }> {
    try {
      const stats = await db
        .select({
          totalTransactions: sql<number>`count(*)`,
          totalAmount: sql<string>`coalesce(sum(${squarePaymentTransactions.totalAmount}), 0)`,
          successfulTransactions: sql<number>`count(case when ${squarePaymentTransactions.status} = 'completed' then 1 end)`,
          refundedAmount: sql<string>`coalesce(sum(${squarePaymentTransactions.refundedAmount}), 0)`
        })
        .from(squarePaymentTransactions)
        .where(eq(squarePaymentTransactions.businessId, businessId));

      const result = stats[0];
      const avgAmount = result.totalTransactions > 0 
        ? (parseFloat(result.totalAmount) / result.totalTransactions).toFixed(2)
        : '0.00';

      return {
        totalTransactions: result.totalTransactions,
        totalAmount: result.totalAmount,
        averageTransactionAmount: avgAmount,
        successfulTransactions: result.successfulTransactions,
        refundedAmount: result.refundedAmount
      };
    } catch (error) {
      console.error('Error getting Square transaction stats:', error);
      return {
        totalTransactions: 0,
        totalAmount: '0.00',
        averageTransactionAmount: '0.00',
        successfulTransactions: 0,
        refundedAmount: '0.00'
      };
    }
  }

  // Square webhook event implementations
  async createSquareWebhookEvent(event: InsertSquareWebhookEvent): Promise<SquareWebhookEvent> {
    try {
      const [createdEvent] = await db
        .insert(squareWebhookEvents)
        .values(event)
        .returning();
      return createdEvent;
    } catch (error) {
      console.error('Error creating Square webhook event:', error);
      throw error;
    }
  }

  async getSquareWebhookEvent(id: number): Promise<SquareWebhookEvent | undefined> {
    try {
      const [event] = await db
        .select()
        .from(squareWebhookEvents)
        .where(eq(squareWebhookEvents.id, id))
        .limit(1);
      return event || undefined;
    } catch (error) {
      console.error('Error getting Square webhook event:', error);
      return undefined;
    }
  }

  async getSquareWebhookEventBySquareId(squareEventId: string): Promise<SquareWebhookEvent | undefined> {
    try {
      const [event] = await db
        .select()
        .from(squareWebhookEvents)
        .where(eq(squareWebhookEvents.squareEventId, squareEventId))
        .limit(1);
      return event || undefined;
    } catch (error) {
      console.error('Error getting Square webhook event by Square ID:', error);
      return undefined;
    }
  }

  async updateSquareWebhookEventStatus(id: number, status: string, processingNotes?: string): Promise<SquareWebhookEvent | undefined> {
    try {
      const updateData: any = { status, processedAt: new Date() };
      if (processingNotes) {
        updateData.processingNotes = processingNotes;
      }
      
      const [updatedEvent] = await db
        .update(squareWebhookEvents)
        .set(updateData)
        .where(eq(squareWebhookEvents.id, id))
        .returning();
      return updatedEvent || undefined;
    } catch (error) {
      console.error('Error updating Square webhook event status:', error);
      return undefined;
    }
  }

  async getPendingSquareWebhookEvents(): Promise<SquareWebhookEvent[]> {
    try {
      return await db
        .select()
        .from(squareWebhookEvents)
        .where(eq(squareWebhookEvents.status, 'pending'))
        .orderBy(squareWebhookEvents.receivedAt);
    } catch (error) {
      console.error('Error getting pending Square webhook events:', error);
      return [];
    }
  }

  async getFailedSquareWebhookEvents(): Promise<SquareWebhookEvent[]> {
    try {
      return await db
        .select()
        .from(squareWebhookEvents)
        .where(eq(squareWebhookEvents.status, 'failed'))
        .orderBy(desc(squareWebhookEvents.receivedAt));
    } catch (error) {
      console.error('Error getting failed Square webhook events:', error);
      return [];
    }
  }

  async updateUserPassword(userId: string, hashedPassword: string): Promise<User | undefined> {
    const [user] = await db
      .update(users)
      .set({
        password: hashedPassword,
        updatedAt: new Date(),
      })
      .where(eq(users.id, userId))
      .returning();
    return user || undefined;
  }

  // Analytics tracking methods for ChatGPT-4 inventory analysis
  async checkAnalyticsLimit(userId: string): Promise<{ canUseAnalytics: boolean; remainingCalls: number; resetDate: Date }> {
    const user = await this.getUser(userId);
    if (!user) {
      throw new Error('User not found');
    }

    const now = new Date();
    const lastReset = user.lastAnalyticsReset || new Date();
    const weeksSinceReset = Math.floor((now.getTime() - lastReset.getTime()) / (7 * 24 * 60 * 60 * 1000));

    // Set analytics limits based on subscription tier
    let callsLimit: number;
    const businessLiteTiers = ['business_lite'];
    const businessTier1Tiers = ['business_tier1', 'tier1-small-business'];
    const hasAdminAccess = user.role === 'admin' || user.role === 'super_admin';
    
    if (hasAdminAccess) {
      callsLimit = 999; // Unlimited for admin roles
    } else if (businessLiteTiers.includes(user.subscriptionTier || '')) {
      callsLimit = 1; // 1 call per week for Business Lite
    } else if (businessTier1Tiers.includes(user.subscriptionTier || '')) {
      callsLimit = 7; // 7 calls per week (1 per day) for Business Tier 1
    } else {
      callsLimit = user.analyticsCallsLimit || 1; // Default to 1 for other tiers
    }

    // Reset weekly counters if a week has passed
    if (weeksSinceReset >= 1) {
      await this.resetAnalyticsUsage(userId);
      return { 
        canUseAnalytics: true, 
        remainingCalls: callsLimit - 1,
        resetDate: new Date(now.getTime() + (7 * 24 * 60 * 60 * 1000))
      };
    }

    const callsUsed = user.analyticsCallsUsed || 0;
    
    const hasUnlimitedAnalytics = hasAdminAccess;
    
    if (hasUnlimitedAnalytics) {
      return { 
        canUseAnalytics: true, 
        remainingCalls: 999,
        resetDate: new Date(lastReset.getTime() + (7 * 24 * 60 * 60 * 1000))
      };
    }

    const canUse = callsUsed < callsLimit;
    return { 
      canUseAnalytics: canUse, 
      remainingCalls: Math.max(0, callsLimit - callsUsed),
      resetDate: new Date(lastReset.getTime() + (7 * 24 * 60 * 60 * 1000))
    };
  }

  async incrementAnalyticsUsage(userId: string): Promise<User | undefined> {
    const user = await this.getUser(userId);
    if (!user) {
      throw new Error('User not found');
    }

    const newUsage = (user.analyticsCallsUsed || 0) + 1;
    
    return await this.updateUser(userId, {
      analyticsCallsUsed: newUsage
    });
  }

  async resetAnalyticsUsage(userId: string): Promise<User | undefined> {
    return await this.updateUser(userId, {
      analyticsCallsUsed: 0,
      lastAnalyticsReset: new Date()
    });
  }

  async deleteUser(id: string): Promise<void> {
    try {
      await db.delete(users).where(eq(users.id, id));
    } catch (error) {
      console.error("Database error in deleteUser:", error);
      throw error;
    }
  }

  async getProduct(id: number): Promise<Product | undefined> {
    const [product] = await db.select().from(products).where(eq(products.id, id));
    return product || undefined;
  }

  async getProductByQrCode(qrCode: string): Promise<Product | undefined> {
    const [product] = await db.select().from(products).where(eq(products.qrCode, qrCode));
    return product || undefined;
  }

  async getProductsByCategory(category: string): Promise<Product[]> {
    return await db.select().from(products).where(eq(products.category, category));
  }

  async getAllProducts(): Promise<Product[]> {
    try {
      return await db.select().from(products);
    } catch (error) {
      console.error("Database error in getAllProducts:", error);
      throw error;
    }
  }

  async createProduct(product: InsertProduct): Promise<Product> {
    const [newProduct] = await db
      .insert(products)
      .values(product)
      .returning();
    return newProduct;
  }

  async getSponsoredProducts(): Promise<Product[]> {
    return await db.select().from(products).where(eq(products.isSponsored, true));
  }

  async getBestSellerProducts(): Promise<Product[]> {
    return await db.select().from(products)
      .where(eq(products.isBestSeller, true))
      .orderBy(desc(products.salesRank))
      .limit(10);
  }

  async getTopRatedProducts(): Promise<Product[]> {
    return await db.select().from(products)
      .where(eq(products.isTopRated, true))
      .orderBy(desc(products.monthlyViews))
      .limit(10);
  }

  async getManufacturerHotProducts(manufacturerId?: number): Promise<Product[]> {
    const baseQuery = db.select().from(products);
    
    if (manufacturerId) {
      return await baseQuery
        .where(
          and(
            eq(products.manufacturerPartnerId, manufacturerId),
            sql`(${products.isBestSeller} = true OR ${products.isTopRated} = true OR ${products.monthlyViews} > 1000)`
          )
        )
        .orderBy(desc(products.monthlyViews), desc(products.salesRank))
        .limit(12);
    }
    
    // Get hot products: bestsellers, top-rated, or high-view products
    return await baseQuery
      .where(
        sql`(${products.isBestSeller} = true OR ${products.isTopRated} = true OR ${products.monthlyViews} > 1000)`
      )
      .orderBy(desc(products.monthlyViews), desc(products.salesRank))
      .limit(12);
  }

  async getReview(id: number): Promise<Review | undefined> {
    const [review] = await db.select().from(reviews).where(eq(reviews.id, id));
    return review || undefined;
  }

  async getReviewsByProduct(productId: number): Promise<Review[]> {
    return await db.select().from(reviews).where(eq(reviews.productId, productId));
  }

  async getRecentReviews(limit: number = 10): Promise<any[]> {
    return await db
      .select({
        id: reviews.id,
        productId: reviews.productId,
        userId: reviews.userId,
        rating: reviews.rating,
        difficulty: reviews.difficulty,
        comment: reviews.comment,
        defects: reviews.defects,
        createdAt: reviews.createdAt,
        productName: products.name,
        productBrand: products.brand,
        productThumbnail: products.thumbnailUrl,
        productVideoUrl: products.videoUrl,
        userEmail: users.email,
        userName: users.firstName,
      })
      .from(reviews)
      .innerJoin(products, eq(reviews.productId, products.id))
      .innerJoin(users, eq(reviews.userId, users.id))
      .orderBy(desc(reviews.createdAt))
      .limit(limit);
  }

  async createReview(review: InsertReview): Promise<Review> {
    const [newReview] = await db
      .insert(reviews)
      .values(review)
      .returning();
    return newReview;
  }

  async getSponsor(id: number): Promise<Sponsor | undefined> {
    const [sponsor] = await db.select().from(sponsors).where(eq(sponsors.id, id));
    return sponsor || undefined;
  }

  async getAllSponsors(): Promise<Sponsor[]> {
    return await db.select().from(sponsors);
  }

  async createSponsor(sponsor: InsertSponsor): Promise<Sponsor> {
    const [newSponsor] = await db
      .insert(sponsors)
      .values(sponsor)
      .returning();
    return newSponsor;
  }

  async getAdvertisement(id: number): Promise<Advertisement | undefined> {
    const [ad] = await db.select().from(advertisements).where(eq(advertisements.id, id));
    return ad || undefined;
  }

  async getAdvertisementsByProduct(productId: number): Promise<Advertisement[]> {
    return await db.select().from(advertisements).where(eq(advertisements.productId, productId));
  }

  async getActiveAdvertisements(): Promise<Advertisement[]> {
    return await db.select().from(advertisements).where(eq(advertisements.isActive, true));
  }

  async createAdvertisement(advertisement: InsertAdvertisement): Promise<Advertisement> {
    const [newAd] = await db
      .insert(advertisements)
      .values(advertisement)
      .returning();
    return newAd;
  }

  async recordAdView(advertisementId: number): Promise<void> {
    await db
      .update(advertisements)
      .set({ viewCount: sql`${advertisements.viewCount} + 1` })
      .where(eq(advertisements.id, advertisementId));
  }

  async recordAdClick(advertisementId: number): Promise<void> {
    await db
      .update(advertisements)
      .set({ clickCount: sql`${advertisements.clickCount} + 1` })
      .where(eq(advertisements.id, advertisementId));
  }

  async getProductStats(productId: number): Promise<{
    totalViews: number;
    averageRating: number;
    totalReviews: number;
  }> {
    const productReviews = await db.select().from(reviews).where(eq(reviews.productId, productId));
    const totalReviews = productReviews.length;
    const averageRating = totalReviews > 0 
      ? productReviews.reduce((sum, review) => sum + review.rating, 0) / totalReviews 
      : 0;

    const productAds = await db.select().from(advertisements).where(eq(advertisements.productId, productId));
    const totalViews = productAds.reduce((sum, ad) => sum + (ad.viewCount || 0), 0);

    return {
      totalViews,
      averageRating,
      totalReviews,
    };
  }

  async syncProductWithRetailer(productId: number): Promise<Product | null> {
    const product = await this.getProduct(productId);
    if (!product || !product.retailerName || !product.retailerId) {
      return null;
    }

    try {
      const retailerData = await retailerManager.syncProductData(
        product.retailerName,
        product.retailerId
      );

      if (retailerData) {
        const [updatedProduct] = await db
          .update(products)
          .set({
            price: retailerData.price?.toString(),
            availability: retailerData.availability,
            lastSynced: new Date(),
          })
          .where(eq(products.id, productId))
          .returning();
        return updatedProduct;
      }
    } catch (error) {
      console.error(`Failed to sync product ${productId}:`, error);
    }
    
    return null;
  }

  async searchRetailerProducts(query: string, retailer?: string): Promise<Product[]> {
    try {
      // Placeholder for retailer search - return empty array for now
      console.log(`Searching for "${query}" in retailer: ${retailer || 'all'}`);
      return [];
    } catch (error) {
      console.error('Failed to search retailer products:', error);
      return [];
    }
  }

  async importProductFromRetailer(retailerName: string, retailerId: string): Promise<Product> {
    // Placeholder for retailer import - create a basic product for now
    const productData: InsertProduct = {
      name: `${retailerName} Product ${retailerId}`,
      brand: retailerName,
      category: "miscellaneous",
      qrCode: `${retailerName.toUpperCase()}-${retailerId}-${Date.now()}`,
      videoUrl: '',
      videoDuration: null,
      thumbnailUrl: null,
      retailerId: retailerId,
      retailerName: retailerName,
      price: null,
      currency: 'USD',
      availability: null,
      retailerUrl: null,
      lastSynced: new Date(),
      isSponsored: false,
      sponsorId: null,
      purchaseUrl: null,
      sponsorshipEndDate: null,
    };

    return await this.createProduct(productData);
  }

  async getManufacturerPartner(id: number): Promise<ManufacturerPartner | undefined> {
    const [partner] = await db.select().from(manufacturerPartners).where(eq(manufacturerPartners.id, id));
    return partner || undefined;
  }

  async getManufacturerPartnerByEmail(email: string): Promise<ManufacturerPartner | undefined> {
    const [partner] = await db.select().from(manufacturerPartners).where(eq(manufacturerPartners.contactEmail, email));
    return partner || undefined;
  }

  async getAllManufacturerPartners(): Promise<ManufacturerPartner[]> {
    return await db.select().from(manufacturerPartners);
  }

  async getPartnersByStatus(status: string): Promise<ManufacturerPartner[]> {
    return await db.select().from(manufacturerPartners).where(eq(manufacturerPartners.partnershipStatus, status));
  }

  async createManufacturerPartner(partner: InsertManufacturerPartner): Promise<ManufacturerPartner> {
    const [newPartner] = await db
      .insert(manufacturerPartners)
      .values(partner)
      .returning();
    return newPartner;
  }

  async updateManufacturerPartner(id: number, updates: Partial<ManufacturerPartner>): Promise<ManufacturerPartner | undefined> {
    const [partner] = await db
      .update(manufacturerPartners)
      .set(updates)
      .where(eq(manufacturerPartners.id, id))
      .returning();
    return partner || undefined;
  }

  async getPartnershipApplication(id: number): Promise<PartnershipApplication | undefined> {
    const [application] = await db.select().from(partnershipApplications).where(eq(partnershipApplications.id, id));
    return application || undefined;
  }

  async getApplicationsByManufacturer(manufacturerId: number): Promise<PartnershipApplication[]> {
    return await db.select().from(partnershipApplications).where(eq(partnershipApplications.manufacturerId, manufacturerId));
  }

  async getApplicationsByRetailer(retailerName: string): Promise<PartnershipApplication[]> {
    return await db.select().from(partnershipApplications).where(eq(partnershipApplications.retailerName, retailerName));
  }

  async getAllPartnershipApplications(): Promise<PartnershipApplication[]> {
    return await db.select().from(partnershipApplications);
  }

  async createPartnershipApplication(application: InsertPartnershipApplication): Promise<PartnershipApplication> {
    const [newApplication] = await db
      .insert(partnershipApplications)
      .values(application)
      .returning();
    return newApplication;
  }

  async updatePartnershipApplication(id: number, updates: Partial<PartnershipApplication>): Promise<PartnershipApplication | undefined> {
    const [application] = await db
      .update(partnershipApplications)
      .set(updates)
      .where(eq(partnershipApplications.id, id))
      .returning();
    return application || undefined;
  }

  async getPartnershipDocument(id: number): Promise<PartnershipDocument | undefined> {
    const [document] = await db.select().from(partnershipDocuments).where(eq(partnershipDocuments.id, id));
    return document || undefined;
  }

  async getDocumentsByManufacturer(manufacturerId: number): Promise<PartnershipDocument[]> {
    return await db.select().from(partnershipDocuments).where(eq(partnershipDocuments.manufacturerId, manufacturerId));
  }

  async getDocumentsByType(manufacturerId: number, documentType: string): Promise<PartnershipDocument[]> {
    return await db
      .select()
      .from(partnershipDocuments)
      .where(and(
        eq(partnershipDocuments.manufacturerId, manufacturerId),
        eq(partnershipDocuments.documentType, documentType)
      ));
  }

  async createPartnershipDocument(document: InsertPartnershipDocument): Promise<PartnershipDocument> {
    const [newDocument] = await db
      .insert(partnershipDocuments)
      .values(document)
      .returning();
    return newDocument;
  }

  async updateDocumentVerification(id: number, status: string, notes?: string): Promise<PartnershipDocument | undefined> {
    const [document] = await db
      .update(partnershipDocuments)
      .set({
        verificationStatus: status,
        verificationDate: new Date(),
        notes: notes || null,
      })
      .where(eq(partnershipDocuments.id, id))
      .returning();
    return document || undefined;
  }

  // Affiliate program methods
  async getAffiliateProgram(id: number): Promise<AffiliateProgram | undefined> {
    const [program] = await db.select().from(affiliatePrograms).where(eq(affiliatePrograms.id, id));
    return program;
  }

  async getAllAffiliatePrograms(): Promise<AffiliateProgram[]> {
    return await db.select().from(affiliatePrograms).orderBy(desc(affiliatePrograms.createdAt));
  }

  async getActiveAffiliatePrograms(): Promise<AffiliateProgram[]> {
    return await db.select().from(affiliatePrograms).where(eq(affiliatePrograms.isActive, true));
  }

  async createAffiliateProgram(program: InsertAffiliateProgram): Promise<AffiliateProgram> {
    const [newProgram] = await db.insert(affiliatePrograms).values(program).returning();
    return newProgram;
  }

  async updateAffiliateProgram(id: number, updates: Partial<AffiliateProgram>): Promise<AffiliateProgram | undefined> {
    const [program] = await db
      .update(affiliatePrograms)
      .set(updates)
      .where(eq(affiliatePrograms.id, id))
      .returning();
    return program;
  }

  async getAffiliateClick(id: number): Promise<AffiliateClick | undefined> {
    const [click] = await db.select().from(affiliateClicks).where(eq(affiliateClicks.id, id));
    return click;
  }

  async getAllAffiliateClicks(): Promise<AffiliateClick[]> {
    return await db.select().from(affiliateClicks).orderBy(desc(affiliateClicks.clickedAt));
  }

  async getAffiliateClicksByProgram(programId: number): Promise<AffiliateClick[]> {
    return await db.select().from(affiliateClicks).where(eq(affiliateClicks.affiliateProgramId, programId));
  }

  async getAffiliateClicksByDateRange(startDate: Date, endDate: Date): Promise<AffiliateClick[]> {
    return await db.select().from(affiliateClicks).where(
      and(
        sql`${affiliateClicks.clickedAt} >= ${startDate}`,
        sql`${affiliateClicks.clickedAt} <= ${endDate}`
      )
    );
  }

  async createAffiliateClick(click: InsertAffiliateClick): Promise<AffiliateClick> {
    const [newClick] = await db.insert(affiliateClicks).values(click).returning();
    return newClick;
  }

  // AI Scan Result operations - only successful scans are stored
  async getAiScanResult(id: number): Promise<AiScanResult | undefined> {
    const [scanResult] = await db.select().from(aiScanResults).where(eq(aiScanResults.id, id));
    return scanResult;
  }

  async getAllAiScanResults(): Promise<AiScanResult[]> {
    return await db.select().from(aiScanResults).orderBy(desc(aiScanResults.createdAt));
  }

  async getAiScanResultsByUser(userId: string): Promise<AiScanResult[]> {
    return await db.select().from(aiScanResults).where(eq(aiScanResults.userId, userId)).orderBy(desc(aiScanResults.createdAt));
  }

  async getRecentSuccessfulScans(limit: number = 50): Promise<AiScanResult[]> {
    return await db.select().from(aiScanResults)
      .where(eq(aiScanResults.isSuccessfulScan, true))
      .orderBy(desc(aiScanResults.createdAt))
      .limit(limit);
  }

  async createAiScanResult(scanResult: InsertAiScanResult): Promise<AiScanResult> {
    const [newScanResult] = await db.insert(aiScanResults).values(scanResult).returning();
    return newScanResult;
  }

  async getAiScanStats(): Promise<{
    totalSuccessfulScans: number;
    averageConfidence: number;
    mostScannedBrands: { brand: string; count: number }[];
    topCategories: { category: string; count: number }[];
  }> {
    // Get total successful scans
    const totalScansResult = await db.select({ count: sql<number>`count(*)` })
      .from(aiScanResults)
      .where(eq(aiScanResults.isSuccessfulScan, true));
    
    const totalSuccessfulScans = totalScansResult[0]?.count || 0;

    // Get average confidence
    const avgConfidenceResult = await db.select({ 
      avg: sql<string>`avg(${aiScanResults.confidence})` 
    }).from(aiScanResults).where(eq(aiScanResults.isSuccessfulScan, true));
    
    const averageConfidence = parseFloat(avgConfidenceResult[0]?.avg || "0");

    // Get most scanned brands
    const brandStats = await db.select({
      brand: aiScanResults.identifiedBrand,
      count: sql<number>`count(*)`
    })
    .from(aiScanResults)
    .where(and(
      eq(aiScanResults.isSuccessfulScan, true),
      sql`${aiScanResults.identifiedBrand} IS NOT NULL`
    ))
    .groupBy(aiScanResults.identifiedBrand)
    .orderBy(desc(sql`count(*)`))
    .limit(10);

    const mostScannedBrands = brandStats.map(stat => ({
      brand: stat.brand || 'Unknown',
      count: stat.count
    }));

    // Get top categories
    const categoryStats = await db.select({
      category: aiScanResults.category,
      count: sql<number>`count(*)`
    })
    .from(aiScanResults)
    .where(eq(aiScanResults.isSuccessfulScan, true))
    .groupBy(aiScanResults.category)
    .orderBy(desc(sql`count(*)`))
    .limit(10);

    const topCategories = categoryStats.map(stat => ({
      category: stat.category,
      count: stat.count
    }));

    return {
      totalSuccessfulScans,
      averageConfidence,
      mostScannedBrands,
      topCategories
    };
  }

  async deleteAiScanResult(id: number): Promise<void> {
    // First get the image hash to delete the associated cache entry
    const scanResult = await db.select({ imageHash: aiScanResults.imageHash })
      .from(aiScanResults)
      .where(eq(aiScanResults.id, id))
      .limit(1);
    
    // Delete the scan result
    await db.delete(aiScanResults).where(eq(aiScanResults.id, id));
    
    // Delete the associated image cache entry if it exists
    if (scanResult[0]?.imageHash) {
      await db.delete(imageCacheEntries).where(eq(imageCacheEntries.imageHash, scanResult[0].imageHash));
      console.log(`🗑️ Deleted scan result ${id} and associated image cache for hash: ${scanResult[0].imageHash.substring(0, 12)}...`);
    }
  }

  async bulkDeleteAiScanResults(ids: number[]): Promise<void> {
    if (ids.length === 0) return;
    
    // First get all image hashes for the scan results we're about to delete
    const imageHashes = await db.select({ imageHash: aiScanResults.imageHash })
      .from(aiScanResults)
      .where(sql`${aiScanResults.id} IN (${sql.join(ids.map(id => sql`${id}`), sql`, `)})`);
    
    // Delete scan results in batches to avoid query length limits
    const batchSize = 100;
    for (let i = 0; i < ids.length; i += batchSize) {
      const batch = ids.slice(i, i + batchSize);
      await db.delete(aiScanResults).where(
        sql`${aiScanResults.id} IN (${sql.join(batch.map(id => sql`${id}`), sql`, `)})`
      );
    }
    
    // Delete associated image cache entries
    const validHashes = imageHashes.map(h => h.imageHash).filter(Boolean);
    if (validHashes.length > 0) {
      for (let i = 0; i < validHashes.length; i += batchSize) {
        const hashBatch = validHashes.slice(i, i + batchSize);
        await db.delete(imageCacheEntries).where(
          sql`${imageCacheEntries.imageHash} IN (${sql.join(hashBatch.map(hash => sql`${hash}`), sql`, `)})`
        );
      }
      console.log(`🗑️ Bulk deleted ${ids.length} scan results and ${validHashes.length} associated image cache entries`);
    }
  }

  async cleanupOrphanedImageCache(): Promise<number> {
    // Find image cache entries that have no corresponding scan results
    const orphanedEntries = await db
      .select({ imageHash: imageCacheEntries.imageHash })
      .from(imageCacheEntries)
      .leftJoin(aiScanResults, eq(imageCacheEntries.imageHash, aiScanResults.imageHash))
      .where(sql`${aiScanResults.imageHash} IS NULL`);

    if (orphanedEntries.length === 0) {
      console.log('🧹 No orphaned image cache entries found');
      return 0;
    }

    // Delete orphaned cache entries
    const orphanedHashes = orphanedEntries.map(entry => entry.imageHash);
    const batchSize = 100;
    
    for (let i = 0; i < orphanedHashes.length; i += batchSize) {
      const hashBatch = orphanedHashes.slice(i, i + batchSize);
      await db.delete(imageCacheEntries).where(
        sql`${imageCacheEntries.imageHash} IN (${sql.join(hashBatch.map(hash => sql`${hash}`), sql`, `)})`
      );
    }

    console.log(`🧹 Cleaned up ${orphanedEntries.length} orphaned image cache entries`);
    return orphanedEntries.length;
  }

  async getUserScanHistory(userId: string): Promise<AiScanResult[]> {
    const scans = await db
      .select()
      .from(aiScanResults)
      .where(eq(aiScanResults.userId, userId))
      .orderBy(desc(aiScanResults.createdAt))
      .limit(50); // Last 50 scans
    
    return scans;
  }

  async updateScanResult(id: number, updates: {
    userUpdatedBrand?: string;
    userUpdatedModel?: string;
    userUpdatedProductType?: string;
    userUpdatedCategory?: string;
    userUpdatedDescription?: string;
    userFoundProductUrl?: string;
    userNotes?: string;
  }): Promise<AiScanResult | undefined> {
    const [updated] = await db
      .update(aiScanResults)
      .set({
        ...updates,
        updatedAt: new Date(),
      })
      .where(eq(aiScanResults.id, id))
      .returning();
    
    return updated;
  }

  async getImageCacheStats(): Promise<{
    totalCacheEntries: number;
    entriesWithHits: number;
    totalCacheHits: number;
    avgHitCount: number;
    maxHitCount: number;
    cacheHitRate: number;
    estimatedCostSavings: number;
  }> {
    const results = await db.select({
      totalCacheEntries: sql<number>`COUNT(*)::integer`,
      entriesWithHits: sql<number>`COUNT(CASE WHEN hit_count > 1 THEN 1 END)::integer`,
      totalCacheHits: sql<number>`COALESCE(SUM(hit_count), 0)::integer`,
      avgHitCount: sql<number>`COALESCE(AVG(hit_count), 0)`,
      maxHitCount: sql<number>`COALESCE(MAX(hit_count), 0)::integer`
    }).from(imageCacheEntries);

    const stats = results[0];
    
    // Calculate cache hit rate (hits beyond the first scan)
    const additionalHits = Math.max(0, stats.totalCacheHits - stats.totalCacheEntries);
    const cacheHitRate = stats.totalCacheHits > 0 ? (additionalHits / stats.totalCacheHits) * 100 : 0;
    
    // Estimate cost savings (assuming $0.003 per API call saved)
    const estimatedCostSavings = additionalHits * 0.003;

    return {
      totalCacheEntries: stats.totalCacheEntries,
      entriesWithHits: stats.entriesWithHits,
      totalCacheHits: stats.totalCacheHits,
      avgHitCount: parseFloat(stats.avgHitCount.toString()) || 0,
      maxHitCount: stats.maxHitCount,
      cacheHitRate: Math.round(cacheHitRate * 100) / 100,
      estimatedCostSavings: Math.round(estimatedCostSavings * 10000) / 10000
    };
  }

  // ================================
  // ACTIVE LEARNING STORAGE METHODS
  // ================================

  async createIdentificationFeedback(feedback: InsertIdentificationFeedback): Promise<IdentificationFeedback> {
    try {
      const [result] = await db
        .insert(identificationFeedback)
        .values(feedback)
        .returning();
      return result;
    } catch (error) {
      console.error("Database error in createIdentificationFeedback:", error);
      throw error;
    }
  }

  // Get user feedback for improving AI predictions
  async getUserFeedbackForAI(): Promise<Array<{
    aiPredictedName: string;
    aiPredictedBrand: string | null;
    userCorrectedName: string | null;
    userCorrectedBrand: string | null;
    userCorrectedCategory: string | null;
    userSubmittedTags: any;
    consensusCount: number;
    imageHash: string | null;
  }>> {
    // Get validated feedback with user corrections
    const feedback = await db
      .select({
        aiPredictedName: identificationFeedback.aiPredictedName,
        aiPredictedBrand: identificationFeedback.aiPredictedBrand,
        userCorrectedName: identificationFeedback.userCorrectedName,
        userCorrectedBrand: identificationFeedback.userCorrectedBrand,
        userCorrectedCategory: identificationFeedback.userCorrectedCategory,
        userSubmittedTags: identificationFeedback.userSubmittedTags,
        consensusCount: identificationFeedback.consensusCount,
        imageHash: identificationFeedback.imageHash,
      })
      .from(identificationFeedback)
      .where(
        and(
          eq(identificationFeedback.userConfirmation, 'REJECTED'),
          isNotNull(identificationFeedback.userCorrectedCategory)
        )
      )
      .orderBy(identificationFeedback.consensusCount)
      .limit(50); // Get top 50 corrections for context
    
    return feedback;
  }

  // Get recent user corrections for a specific user (for applying to similar scans)
  async getRecentUserCorrections(userId: string, limit: number = 5) {
    console.log(`📝 Fetching recent corrections for user: ${userId}`);
    
    const corrections = await db
      .select({
        aiPredictedName: identificationFeedback.aiPredictedName,
        aiPredictedBrand: identificationFeedback.aiPredictedBrand,
        userCorrectedName: identificationFeedback.userCorrectedName,
        userCorrectedBrand: identificationFeedback.userCorrectedBrand,
        userCorrectedCategory: identificationFeedback.userCorrectedCategory,
        userSubmittedTags: identificationFeedback.userSubmittedTags,
        feedbackTimestamp: identificationFeedback.feedbackTimestamp,
        id: identificationFeedback.id
      })
      .from(identificationFeedback)
      .where(
        and(
          eq(identificationFeedback.userId, userId),
          eq(identificationFeedback.userConfirmation, 'REJECTED'),
          or(
            isNotNull(identificationFeedback.userCorrectedBrand),
            isNotNull(identificationFeedback.userCorrectedName),
            isNotNull(identificationFeedback.userCorrectedCategory)
          )
        )
      )
      .orderBy(desc(identificationFeedback.feedbackTimestamp))
      .limit(limit);
    
    console.log(`📝 Found ${corrections.length} recent corrections for user ${userId}`);
    return corrections;
  }

  async getIdentificationFeedback(options: {
    page: number;
    limit: number;
    reviewed?: boolean;
  }): Promise<{
    data: IdentificationFeedback[];
    total: number;
    page: number;
    totalPages: number;
  }> {
    try {
      const { page, limit, reviewed } = options;
      const offset = (page - 1) * limit;

      // Build conditions
      let conditions = [];
      if (reviewed !== undefined) {
        conditions.push(eq(identificationFeedback.adminReviewed, reviewed));
      }

      // Get total count
      const [totalResult] = await db
        .select({ count: sql<number>`count(*)` })
        .from(identificationFeedback)
        .where(conditions.length > 0 ? and(...conditions) : undefined);

      const total = totalResult.count;

      // Get data
      const data = await db
        .select()
        .from(identificationFeedback)
        .where(conditions.length > 0 ? and(...conditions) : undefined)
        .orderBy(desc(identificationFeedback.createdAt))
        .limit(limit)
        .offset(offset);

      return {
        data,
        total,
        page,
        totalPages: Math.ceil(total / limit),
      };
    } catch (error) {
      console.error("Database error in getIdentificationFeedback:", error);
      throw error;
    }
  }

  async updateIdentificationFeedback(id: number, updates: Partial<IdentificationFeedback>): Promise<IdentificationFeedback | undefined> {
    try {
      const [result] = await db
        .update(identificationFeedback)
        .set({
          ...updates,
          updatedAt: new Date(),
        })
        .where(eq(identificationFeedback.id, id))
        .returning();
      return result;
    } catch (error) {
      console.error("Database error in updateIdentificationFeedback:", error);
      throw error;
    }
  }

  async getFeedbackAnalytics(): Promise<{
    totalFeedback: number;
    confirmedFeedback: number;
    rejectedFeedback: number;
    averageConfidence: number;
    reviewedFeedback: number;
    pendingReview: number;
    highQualityFeedback: number;
    topCorrectedProducts: { productName: string; correctionCount: number }[];
  }> {
    try {
      // Get basic stats
      const [basicStats] = await db
        .select({
          totalFeedback: sql<number>`count(*)`,
          confirmedFeedback: sql<number>`count(case when user_confirmation = 'CONFIRMED' then 1 end)`,
          rejectedFeedback: sql<number>`count(case when user_confirmation = 'REJECTED' then 1 end)`,
          averageConfidence: sql<number>`avg(ai_confidence_score)`,
          reviewedFeedback: sql<number>`count(case when admin_reviewed = true then 1 end)`,
          pendingReview: sql<number>`count(case when admin_reviewed = false then 1 end)`,
          highQualityFeedback: sql<number>`count(case when is_high_quality = true then 1 end)`,
        })
        .from(identificationFeedback);

      // Get top corrected products
      const topCorrectedProducts = await db
        .select({
          productName: identificationFeedback.userCorrectedName,
          correctionCount: sql<number>`count(*)`,
        })
        .from(identificationFeedback)
        .where(and(
          sql`user_corrected_name IS NOT NULL`,
          sql`user_confirmation = 'REJECTED'`
        ))
        .groupBy(identificationFeedback.userCorrectedName)
        .orderBy(sql<number>`count(*) DESC`)
        .limit(10);

      return {
        totalFeedback: basicStats.totalFeedback,
        confirmedFeedback: basicStats.confirmedFeedback,
        rejectedFeedback: basicStats.rejectedFeedback,
        averageConfidence: Number(basicStats.averageConfidence?.toFixed(3) || 0),
        reviewedFeedback: basicStats.reviewedFeedback,
        pendingReview: basicStats.pendingReview,
        highQualityFeedback: basicStats.highQualityFeedback,
        topCorrectedProducts: topCorrectedProducts.map(item => ({
          productName: item.productName || 'Unknown',
          correctionCount: item.correctionCount,
        })),
      };
    } catch (error) {
      console.error("Database error in getFeedbackAnalytics:", error);
      throw error;
    }
  }

  // AI Scan Results operations  
  // Removed duplicate AI scan result methods - already implemented above

  // Scan History operations (legacy support)
  async createScanHistory(scanHistoryData: InsertScanHistory): Promise<ScanHistory> {
    try {
      const [newScanHistory] = await db
        .insert(scanHistory)
        .values(scanHistoryData)
        .returning();
      return newScanHistory;
    } catch (error) {
      console.error("Database error in createScanHistory:", error);
      throw error;
    }
  }

  async getScanHistoryByUser(userId: string): Promise<ScanHistory[]> {
    try {
      return await db
        .select()
        .from(scanHistory)
        .where(eq(scanHistory.userId, userId))
        .orderBy(desc(scanHistory.createdAt));
    } catch (error) {
      console.error("Database error in getScanHistoryByUser:", error);
      throw error;
    }
  }

  // === COMMUNITY FEATURES IMPLEMENTATION ===

  // User Projects operations
  async getUserProject(id: number): Promise<UserProject | undefined> {
    try {
      const [project] = await db.select().from(userProjects).where(eq(userProjects.id, id));
      return project;
    } catch (error) {
      console.error("Database error in getUserProject:", error);
      throw error;
    }
  }

  async getUserProjects(userId: string, options?: { category?: string; difficulty?: string; isPublic?: boolean }): Promise<UserProject[]> {
    try {
      const conditions = [eq(userProjects.userId, userId)];
      
      if (options?.category) {
        conditions.push(eq(userProjects.category, options.category));
      }
      if (options?.difficulty) {
        conditions.push(eq(userProjects.difficulty, options.difficulty));
      }
      if (options?.isPublic !== undefined) {
        conditions.push(eq(userProjects.isPublic, options.isPublic));
      }

      return await db.select().from(userProjects)
        .where(and(...conditions))
        .orderBy(desc(userProjects.createdAt));
    } catch (error) {
      console.error("Database error in getUserProjects:", error);
      throw error;
    }
  }

  async getFeaturedProjects(limit = 10): Promise<UserProject[]> {
    try {
      return await db.select().from(userProjects)
        .where(and(eq(userProjects.isFeatured, true), eq(userProjects.isPublic, true)))
        .orderBy(desc(userProjects.viewCount))
        .limit(limit);
    } catch (error) {
      console.error("Database error in getFeaturedProjects:", error);
      throw error;
    }
  }

  async getPublicProjects(options?: { page?: number; limit?: number; category?: string; sortBy?: string }): Promise<{ data: UserProject[]; total: number }> {
    try {
      const page = options?.page || 1;
      const limit = options?.limit || 20;
      const offset = (page - 1) * limit;

      const conditions = [eq(userProjects.isPublic, true)];
      
      if (options?.category) {
        conditions.push(eq(userProjects.category, options.category));
      }

      const orderBy = options?.sortBy === 'likes' ? desc(userProjects.likeCount) :
                     options?.sortBy === 'views' ? desc(userProjects.viewCount) :
                     desc(userProjects.createdAt);

      const data = await db.select().from(userProjects)
        .where(and(...conditions))
        .orderBy(orderBy)
        .limit(limit)
        .offset(offset);
      
      const [countResult] = await db.select({ count: sql`count(*)` }).from(userProjects)
        .where(and(...conditions));
      const total = Number(countResult.count);

      return { data, total };
    } catch (error) {
      console.error("Database error in getPublicProjects:", error);
      throw error;
    }
  }

  async createUserProject(project: InsertUserProject): Promise<UserProject> {
    try {
      const [created] = await db.insert(userProjects).values(project).returning();
      return created;
    } catch (error) {
      console.error("Database error in createUserProject:", error);
      throw error;
    }
  }

  async updateUserProject(id: number, updates: Partial<UserProject>): Promise<UserProject | undefined> {
    try {
      const [updated] = await db.update(userProjects)
        .set({ ...updates, updatedAt: new Date() })
        .where(eq(userProjects.id, id))
        .returning();
      return updated;
    } catch (error) {
      console.error("Database error in updateUserProject:", error);
      throw error;
    }
  }

  async deleteUserProject(id: number): Promise<void> {
    try {
      await db.delete(userProjects).where(eq(userProjects.id, id));
    } catch (error) {
      console.error("Database error in deleteUserProject:", error);
      throw error;
    }
  }

  async incrementProjectViews(id: number): Promise<void> {
    try {
      await db.update(userProjects)
        .set({ viewCount: sql`${userProjects.viewCount} + 1` })
        .where(eq(userProjects.id, id));
    } catch (error) {
      console.error("Database error in incrementProjectViews:", error);
      throw error;
    }
  }

  // Community Posts operations
  async getCommunityPost(id: number): Promise<CommunityPost | undefined> {
    try {
      const [post] = await db.select().from(communityPosts).where(eq(communityPosts.id, id));
      return post;
    } catch (error) {
      console.error("Database error in getCommunityPost:", error);
      throw error;
    }
  }

  async getCommunityPosts(options?: { 
    category?: string; 
    postType?: string; 
    userId?: string;
    page?: number; 
    limit?: number; 
    sortBy?: string;
  }): Promise<{ data: CommunityPost[]; total: number }> {
    try {
      const page = options?.page || 1;
      const limit = options?.limit || 20;
      const offset = (page - 1) * limit;

      const conditions = [eq(communityPosts.isPublic, true)];
      
      if (options?.category) {
        conditions.push(eq(communityPosts.category, options.category));
      }
      if (options?.postType) {
        conditions.push(eq(communityPosts.postType, options.postType));
      }
      if (options?.userId) {
        conditions.push(eq(communityPosts.userId, options.userId));
      }

      const orderBy = options?.sortBy === 'likes' ? desc(communityPosts.likeCount) :
                     options?.sortBy === 'replies' ? desc(communityPosts.replyCount) :
                     desc(communityPosts.createdAt);

      const data = await db.select().from(communityPosts)
        .where(and(...conditions))
        .orderBy(orderBy)
        .limit(limit)
        .offset(offset);
      
      const [countResult] = await db.select({ count: sql`count(*)` }).from(communityPosts)
        .where(and(...conditions));
      const total = Number(countResult.count);

      return { data, total };
    } catch (error) {
      console.error("Database error in getCommunityPosts:", error);
      throw error;
    }
  }

  async createCommunityPost(post: InsertCommunityPost): Promise<CommunityPost> {
    try {
      const [created] = await db.insert(communityPosts).values(post).returning();
      return created;
    } catch (error) {
      console.error("Database error in createCommunityPost:", error);
      throw error;
    }
  }

  async updateCommunityPost(id: number, updates: Partial<CommunityPost>): Promise<CommunityPost | undefined> {
    try {
      const [updated] = await db.update(communityPosts)
        .set({ ...updates, updatedAt: new Date() })
        .where(eq(communityPosts.id, id))
        .returning();
      return updated;
    } catch (error) {
      console.error("Database error in updateCommunityPost:", error);
      throw error;
    }
  }

  async deleteCommunityPost(id: number): Promise<void> {
    try {
      await db.delete(communityPosts).where(eq(communityPosts.id, id));
    } catch (error) {
      console.error("Database error in deleteCommunityPost:", error);
      throw error;
    }
  }

  async incrementPostViews(id: number): Promise<void> {
    try {
      await db.update(communityPosts)
        .set({ viewCount: sql`${communityPosts.viewCount} + 1` })
        .where(eq(communityPosts.id, id));
    } catch (error) {
      console.error("Database error in incrementPostViews:", error);
      throw error;
    }
  }

  // User Interactions operations
  async getUserInteraction(userId: string, targetType: string, targetId: number, interactionType: string): Promise<UserInteraction | undefined> {
    try {
      const [interaction] = await db.select().from(userInteractions)
        .where(and(
          eq(userInteractions.userId, userId),
          eq(userInteractions.targetType, targetType),
          eq(userInteractions.targetId, targetId),
          eq(userInteractions.interactionType, interactionType)
        ));
      return interaction;
    } catch (error) {
      console.error("Database error in getUserInteraction:", error);
      throw error;
    }
  }

  async createUserInteraction(interaction: InsertUserInteraction): Promise<UserInteraction> {
    try {
      const [created] = await db.insert(userInteractions).values(interaction).returning();
      return created;
    } catch (error) {
      console.error("Database error in createUserInteraction:", error);
      throw error;
    }
  }

  async deleteUserInteraction(userId: string, targetType: string, targetId: number, interactionType: string): Promise<void> {
    try {
      await db.delete(userInteractions)
        .where(and(
          eq(userInteractions.userId, userId),
          eq(userInteractions.targetType, targetType),
          eq(userInteractions.targetId, targetId),
          eq(userInteractions.interactionType, interactionType)
        ));
    } catch (error) {
      console.error("Database error in deleteUserInteraction:", error);
      throw error;
    }
  }

  async getInteractionCounts(targetType: string, targetId: number): Promise<{ [key: string]: number }> {
    try {
      const interactions = await db.select().from(userInteractions)
        .where(and(
          eq(userInteractions.targetType, targetType),
          eq(userInteractions.targetId, targetId)
        ));

      const counts: { [key: string]: number } = {};
      interactions.forEach(interaction => {
        counts[interaction.interactionType] = (counts[interaction.interactionType] || 0) + 1;
      });

      return counts;
    } catch (error) {
      console.error("Database error in getInteractionCounts:", error);
      throw error;
    }
  }

  // User Reputation operations
  async getUserReputation(userId: string): Promise<UserReputation | undefined> {
    try {
      const [reputation] = await db.select().from(userReputation).where(eq(userReputation.userId, userId));
      return reputation;
    } catch (error) {
      console.error("Database error in getUserReputation:", error);
      throw error;
    }
  }

  async createUserReputation(reputation: InsertUserReputation): Promise<UserReputation> {
    try {
      const [created] = await db.insert(userReputation).values(reputation).returning();
      return created;
    } catch (error) {
      console.error("Database error in createUserReputation:", error);
      throw error;
    }
  }

  async updateUserReputation(userId: string, updates: Partial<UserReputation>): Promise<UserReputation | undefined> {
    try {
      const [updated] = await db.update(userReputation)
        .set({ ...updates, updatedAt: new Date() })
        .where(eq(userReputation.userId, userId))
        .returning();
      return updated;
    } catch (error) {
      console.error("Database error in updateUserReputation:", error);
      throw error;
    }
  }

  async getTopContributors(limit = 10): Promise<UserReputation[]> {
    try {
      return await db.select().from(userReputation)
        .orderBy(desc(userReputation.totalPoints))
        .limit(limit);
    } catch (error) {
      console.error("Database error in getTopContributors:", error);
      throw error;
    }
  }

  // Project Photos operations
  async getProjectPhotos(projectId: number): Promise<ProjectPhoto[]> {
    try {
      return await db.select().from(projectPhotos).where(eq(projectPhotos.projectId, projectId));
    } catch (error) {
      console.error("Database error in getProjectPhotos:", error);
      throw error;
    }
  }

  async createProjectPhoto(photo: InsertProjectPhoto): Promise<ProjectPhoto> {
    try {
      const [created] = await db.insert(projectPhotos).values(photo).returning();
      return created;
    } catch (error) {
      console.error("Database error in createProjectPhoto:", error);
      throw error;
    }
  }

  async deleteProjectPhoto(id: number): Promise<void> {
    try {
      await db.delete(projectPhotos).where(eq(projectPhotos.id, id));
    } catch (error) {
      console.error("Database error in deleteProjectPhoto:", error);
      throw error;
    }
  }

  // Post Replies operations
  async getPostReplies(postId: number): Promise<PostReply[]> {
    try {
      return await db.select().from(postReplies).where(eq(postReplies.postId, postId));
    } catch (error) {
      console.error("Database error in getPostReplies:", error);
      throw error;
    }
  }

  async createPostReply(reply: InsertPostReply): Promise<PostReply> {
    try {
      const [created] = await db.insert(postReplies).values(reply).returning();
      return created;
    } catch (error) {
      console.error("Database error in createPostReply:", error);
      throw error;
    }
  }

  async updatePostReply(id: number, updates: Partial<PostReply>): Promise<PostReply | undefined> {
    try {
      const [updated] = await db.update(postReplies)
        .set({ ...updates, updatedAt: new Date() })
        .where(eq(postReplies.id, id))
        .returning();
      return updated;
    } catch (error) {
      console.error("Database error in updatePostReply:", error);
      throw error;
    }
  }

  async deletePostReply(id: number): Promise<void> {
    try {
      await db.delete(postReplies).where(eq(postReplies.id, id));
    } catch (error) {
      console.error("Database error in deletePostReply:", error);
      throw error;
    }
  }

  // AI Training Data operations
  async getAiTrainingData(scanResultId: number): Promise<AiTrainingData[]> {
    try {
      return await db.select().from(aiTrainingData).where(eq(aiTrainingData.scanResultId, scanResultId));
    } catch (error) {
      console.error("Database error in getAiTrainingData:", error);
      throw error;
    }
  }

  async createAiTrainingData(trainingData: InsertAiTrainingData): Promise<AiTrainingData> {
    try {
      const [created] = await db.insert(aiTrainingData).values(trainingData).returning();
      return created;
    } catch (error) {
      console.error("Database error in createAiTrainingData:", error);
      throw error;
    }
  }

  async getTrainingDataForReview(limit = 20): Promise<AiTrainingData[]> {
    try {
      return await db.select().from(aiTrainingData)
        .where(eq(aiTrainingData.isVerified, false))
        .orderBy(desc(aiTrainingData.validationCount))
        .limit(limit);
    } catch (error) {
      console.error("Database error in getTrainingDataForReview:", error);
      throw error;
    }
  }

  async updateTrainingDataVerification(id: number, isVerified: boolean, verifiedBy: string): Promise<AiTrainingData | undefined> {
    try {
      const [updated] = await db.update(aiTrainingData)
        .set({ 
          isVerified, 
          verifiedBy, 
          verificationDate: new Date() 
        })
        .where(eq(aiTrainingData.id, id))
        .returning();
      return updated;
    } catch (error) {
      console.error("Database error in updateTrainingDataVerification:", error);
      throw error;
    }
  }

  // User Achievements operations
  async getUserAchievements(userId: string): Promise<UserAchievement[]> {
    try {
      return await db.select().from(userAchievements).where(eq(userAchievements.userId, userId));
    } catch (error) {
      console.error("Database error in getUserAchievements:", error);
      throw error;
    }
  }

  async createUserAchievement(achievement: InsertUserAchievement): Promise<UserAchievement> {
    try {
      const [created] = await db.insert(userAchievements).values(achievement).returning();
      return created;
    } catch (error) {
      console.error("Database error in createUserAchievement:", error);
      throw error;
    }
  }

  // Notifications operations
  async getUserNotifications(userId: string, options?: { unreadOnly?: boolean; limit?: number }): Promise<Notification[]> {
    try {
      const conditions = [eq(notifications.userId, userId)];
      
      if (options?.unreadOnly) {
        conditions.push(eq(notifications.isRead, false));
      }

      return await db.select().from(notifications)
        .where(and(...conditions))
        .orderBy(desc(notifications.createdAt))
        .limit(options?.limit || 50);
    } catch (error) {
      console.error("Database error in getUserNotifications:", error);
      throw error;
    }
  }

  async createNotification(notification: InsertNotification): Promise<Notification> {
    try {
      const [created] = await db.insert(notifications).values(notification).returning();
      return created;
    } catch (error) {
      console.error("Database error in createNotification:", error);
      throw error;
    }
  }

  async markNotificationAsRead(id: number): Promise<void> {
    try {
      await db.update(notifications)
        .set({ isRead: true })
        .where(eq(notifications.id, id));
    } catch (error) {
      console.error("Database error in markNotificationAsRead:", error);
      throw error;
    }
  }

  async markAllNotificationsAsRead(userId: string): Promise<void> {
    try {
      await db.update(notifications)
        .set({ isRead: true })
        .where(eq(notifications.userId, userId));
    } catch (error) {
      console.error("Database error in markAllNotificationsAsRead:", error);
      throw error;
    }
  }

  async deleteNotification(id: number): Promise<void> {
    try {
      await db.delete(notifications).where(eq(notifications.id, id));
    } catch (error) {
      console.error("Database error in deleteNotification:", error);
      throw error;
    }
  }

  // Super Admin user management (removed duplicate implementations)

  async getAllScanResults(): Promise<AiScanResult[]> {
    try {
      const scans = await db
        .select()
        .from(aiScanResults)
        .orderBy(desc(aiScanResults.createdAt));
      return scans;
    } catch (error) {
      console.error("Database error in getAllScanResults:", error);
      throw error;
    }
  }

  async deleteScanResult(id: string): Promise<void> {
    try {
      const numId = parseInt(id);
      if (isNaN(numId)) {
        throw new Error("Invalid scan ID");
      }
      await db.delete(aiScanResults).where(eq(aiScanResults.id, numId));
    } catch (error) {
      console.error("Database error in deleteScanResult:", error);
      throw error;
    }
  }

  async getAllImageCache(): Promise<any[]> {
    try {
      const cacheEntries = await db.select().from(imageCacheEntries);
      return cacheEntries;
    } catch (error) {
      console.error("Database error in getAllImageCache:", error);
      throw error;
    }
  }

  // Quality control operations
  async createQualityFlag(flag: InsertScanQualityFlag): Promise<ScanQualityFlag> {
    try {
      const [createdFlag] = await db.insert(scanQualityFlags).values(flag).returning();
      return createdFlag;
    } catch (error) {
      console.error("Database error in createQualityFlag:", error);
      throw error;
    }
  }

  async getQualityFlags(options?: { pending?: boolean; limit?: number }): Promise<ScanQualityFlag[]> {
    try {
      // Build query based on options
      if (options?.pending && options?.limit) {
        return await db.select()
          .from(scanQualityFlags)
          .where(eq(scanQualityFlags.reviewStatus, 'pending'))
          .orderBy(desc(scanQualityFlags.id))
          .limit(options.limit);
      } else if (options?.pending) {
        return await db.select()
          .from(scanQualityFlags)
          .where(eq(scanQualityFlags.reviewStatus, 'pending'))
          .orderBy(desc(scanQualityFlags.id));
      } else if (options?.limit) {
        return await db.select()
          .from(scanQualityFlags)
          .orderBy(desc(scanQualityFlags.id))
          .limit(options.limit);
      } else {
        return await db.select()
          .from(scanQualityFlags)
          .orderBy(desc(scanQualityFlags.id));
      }
    } catch (error) {
      console.error("Database error in getQualityFlags:", error);
      throw error;
    }
  }

  async updateQualityFlag(id: number, updates: Partial<ScanQualityFlag>): Promise<ScanQualityFlag | undefined> {
    try {
      const [updatedFlag] = await db
        .update(scanQualityFlags)
        .set(updates)
        .where(eq(scanQualityFlags.id, id))
        .returning();
      return updatedFlag;
    } catch (error) {
      console.error("Database error in updateQualityFlag:", error);
      throw error;
    }
  }

  async deleteQualityFlag(id: number): Promise<void> {
    try {
      await db.delete(scanQualityFlags).where(eq(scanQualityFlags.id, id));
    } catch (error) {
      console.error("Database error in deleteQualityFlag:", error);
      throw error;
    }
  }

  async checkAndFlagForQuality(imageHash: string): Promise<void> {
    try {
      // Get current cache entry
      const [cacheEntry] = await db
        .select()
        .from(imageCacheEntries)
        .where(eq(imageCacheEntries.imageHash, imageHash));

      if (!cacheEntry) {
        return; // No cache entry found
      }

      const NEGATIVE_THRESHOLD = 3; // Flag if 3 or more thumbs down
      const NEGATIVE_RATIO_THRESHOLD = 0.7; // Flag if 70% of votes are negative
      
      const totalVotes = (cacheEntry.thumbsUpCount || 0) + (cacheEntry.thumbsDownCount || 0);
      const negativeRatio = totalVotes > 0 ? (cacheEntry.thumbsDownCount || 0) / totalVotes : 0;

      // Check if should be flagged
      const shouldFlag = 
        (cacheEntry.thumbsDownCount || 0) >= NEGATIVE_THRESHOLD ||
        (totalVotes >= 5 && negativeRatio >= NEGATIVE_RATIO_THRESHOLD);

      if (shouldFlag && !cacheEntry.isFlaggedForReview) {
        // Flag the cache entry
        await db
          .update(imageCacheEntries)
          .set({
            isFlaggedForReview: true,
            flaggedAt: new Date(),
            flaggedReason: `Excessive negative feedback: ${cacheEntry.thumbsDownCount} thumbs down out of ${totalVotes} total votes`
          })
          .where(eq(imageCacheEntries.imageHash, imageHash));

        // Create quality flag record
        await this.createQualityFlag({
          imageHash,
          flagType: 'excessive_negative_votes',
          flagReason: `This scan received ${cacheEntry.thumbsDownCount} thumbs down votes out of ${totalVotes} total votes (${Math.round(negativeRatio * 100)}% negative)`,
          negativeVoteCount: cacheEntry.thumbsDownCount,
          positiveVoteCount: cacheEntry.thumbsUpCount,
          totalVoteCount: totalVotes,
          reviewStatus: 'pending',
          isResolved: false
        });

        // === NEW: Create flagged scan for community training ===
        // Only create flagged scan if the shouldFlag condition was met
        
        // Find the related AI scan result
        const lastAiScans = await db
          .select()
          .from(aiScanResults)
          .where(eq(aiScanResults.imageHash, imageHash))
          .orderBy(desc(aiScanResults.createdAt))
          .limit(1);

        if (lastAiScans.length > 0) {
          const aiScan = lastAiScans[0];
          
          // Check if already flagged for community training
          const existingCommunityFlag = await db
            .select()
            .from(flaggedScans)
            .where(eq(flaggedScans.aiScanResultId, aiScan.id));

          if (existingCommunityFlag.length === 0) {
            // Determine priority based on feedback severity (aligned with 3+ thumbs down policy)
            let priority = 'medium';
            if ((cacheEntry.thumbsDownCount || 0) >= 10 || negativeRatio >= 0.9) {
              priority = 'urgent'; // Extremely severe feedback
            } else if ((cacheEntry.thumbsDownCount || 0) >= 5 || negativeRatio >= 0.8) {
              priority = 'high'; // Very severe feedback
            }

            // Convert AI scan confidence from string to number with NaN guard
            const originalConfidence = parseFloat(aiScan.confidence);
            const numericConfidence = isNaN(originalConfidence) ? 0 : originalConfidence;

            // Create flagged scan for community correction
            const flaggedScan = await this.createFlaggedScan({
              aiScanResultId: aiScan.id,
              flagReason: 'community_feedback',
              priority,
              correctionCount: 0,
              isResolved: false,
              flaggedByUserId: null, // System-generated flag (use null instead of 'system')
              metadata: {
                negativeFeedbackCount: cacheEntry.thumbsDownCount,
                negativeRatio: Math.round(negativeRatio * 100),
                totalVotes,
                imageHash,
                originalConfidence: numericConfidence,
                flagTrigger: 'negative_feedback_threshold',
                aiPredictedName: aiScan.identifiedName,
                aiPredictedBrand: aiScan.identifiedBrand,
                aiPredictedModel: aiScan.identifiedModel,
                aiPredictedCategory: aiScan.category
              }
            });

            console.log(`✅ Created community training flagged scan #${flaggedScan.id} for AI scan #${aiScan.id} (${priority} priority)`);
          }
        }
      }
    } catch (error) {
      console.error("Database error in checkAndFlagForQuality:", error);
      throw error;
    }
  }

  async updateCacheFeedback(imageHash: string, feedbackType: 'thumbs_up' | 'thumbs_down' | 'correction'): Promise<void> {
    try {
      const updateData: any = {};
      
      if (feedbackType === 'thumbs_up') {
        updateData.thumbsUpCount = sql`${imageCacheEntries.thumbsUpCount} + 1`;
      } else if (feedbackType === 'thumbs_down') {
        updateData.thumbsDownCount = sql`${imageCacheEntries.thumbsDownCount} + 1`;
      } else if (feedbackType === 'correction') {
        updateData.correctionCount = sql`${imageCacheEntries.correctionCount} + 1`;
      }

      await db
        .update(imageCacheEntries)
        .set(updateData)
        .where(eq(imageCacheEntries.imageHash, imageHash));

      // Check if this should trigger quality flagging
      if (feedbackType === 'thumbs_down') {
        await this.checkAndFlagForQuality(imageHash);
      }
    } catch (error) {
      console.error("Database error in updateCacheFeedback:", error);
      throw error;
    }
  }

  async recordScanFeedback(data: { scanId: number; feedbackType: 'positive' | 'negative'; userId: string; timestamp: string }): Promise<{ flaggedForReview?: boolean }> {
    try {
      // First, get the scan to find its image hash
      const scan = await db
        .select()
        .from(aiScanResults)
        .where(eq(aiScanResults.id, data.scanId))
        .limit(1);

      if (scan.length === 0) {
        throw new Error(`Scan with ID ${data.scanId} not found`);
      }

      const scanRecord = scan[0];
      
      // Update cache feedback based on the feedback type
      const feedbackType = data.feedbackType === 'positive' ? 'thumbs_up' : 'thumbs_down';
      
      if (scanRecord.imageHash) {
        await this.updateCacheFeedback(scanRecord.imageHash, feedbackType);
        
        // Check if this scan should be flagged for review (only for negative feedback)
        let flaggedForReview = false;
        if (data.feedbackType === 'negative') {
          // Get current feedback stats for this image
          const cacheEntry = await db
            .select()
            .from(imageCacheEntries)
            .where(eq(imageCacheEntries.imageHash, scanRecord.imageHash))
            .limit(1);
          
          if (cacheEntry.length > 0) {
            const entry = cacheEntry[0];
            const totalFeedback = (entry.thumbsUpCount || 0) + (entry.thumbsDownCount || 0);
            const negativeRatio = (entry.thumbsDownCount || 0) / Math.max(totalFeedback, 1);
            
            // Flag if we have at least 3 total feedback entries and more than 60% negative
            if (totalFeedback >= 3 && negativeRatio > 0.6) {
              // Check if already flagged
              const existingFlag = await db
                .select()
                .from(scanQualityFlags)
                .where(eq(scanQualityFlags.scanId, data.scanId))
                .limit(1);
              
              if (existingFlag.length === 0) {
                await this.createQualityFlag({
                  scanId: data.scanId,
                  imageHash: scanRecord.imageHash,
                  flagType: 'excessive_negative_feedback',
                  flagReason: 'excessive_negative_feedback',
                  reviewStatus: 'pending',
                  negativeVoteCount: entry.thumbsDownCount || 0,
                  totalVoteCount: totalFeedback,
                  isResolved: false
                });
                
                flaggedForReview = true;
                console.log(`🚩 Scan ${data.scanId} flagged for quality review due to excessive negative feedback`);
              }
            }
          }
        }
        
        return { flaggedForReview };
      }
      
      return {};
    } catch (error) {
      console.error("Database error in recordScanFeedback:", error);
      throw error;
    }
  }

  // Password reset operations
  async createPasswordResetToken(token: InsertPasswordResetToken): Promise<PasswordResetToken> {
    const [newToken] = await db
      .insert(passwordResetTokens)
      .values(token)
      .returning();
    return newToken;
  }

  async getPasswordResetToken(token: string): Promise<PasswordResetToken | undefined> {
    const [resetToken] = await db
      .select()
      .from(passwordResetTokens)
      .where(and(
        eq(passwordResetTokens.token, token),
        eq(passwordResetTokens.used, false),
        sql`${passwordResetTokens.expiresAt} > NOW()`
      ));
    return resetToken || undefined;
  }

  async markPasswordResetTokenAsUsed(token: string): Promise<void> {
    await db
      .update(passwordResetTokens)
      .set({ used: true })
      .where(eq(passwordResetTokens.token, token));
  }

  async cleanupExpiredPasswordResetTokens(): Promise<void> {
    await db
      .delete(passwordResetTokens)
      .where(sql`${passwordResetTokens.expiresAt} <= NOW()`);
  }

  // === VILS (Visual Intelligence & Logistics System) IMPLEMENTATIONS ===
  
  // AI PC System management
  async getAiPcSystem(id: number): Promise<AiPcSystem | undefined> {
    const [system] = await db.select().from(aiPcSystems).where(eq(aiPcSystems.id, id));
    return system;
  }

  async getAiPcSystemByApiKey(apiKey: string): Promise<AiPcSystem | undefined> {
    const [system] = await db.select().from(aiPcSystems).where(eq(aiPcSystems.apiKey, apiKey));
    return system;
  }

  async getAiPcSystemsByBusiness(businessId: string): Promise<AiPcSystem[]> {
    return await db.select().from(aiPcSystems).where(eq(aiPcSystems.businessId, businessId));
  }

  async createAiPcSystem(system: InsertAiPcSystem): Promise<AiPcSystem> {
    // Generate secure API key for the AI PC system
    const apiKey = `aipc_${Date.now()}_${Math.random().toString(36).substr(2, 16)}`;
    
    const [newSystem] = await db.insert(aiPcSystems).values({
      ...system,
      apiKey,
      createdAt: new Date(),
      updatedAt: new Date()
    }).returning();
    return newSystem;
  }

  async updateAiPcSystem(id: number, updates: Partial<AiPcSystem>): Promise<AiPcSystem | undefined> {
    const [updatedSystem] = await db
      .update(aiPcSystems)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(aiPcSystems.id, id))
      .returning();
    return updatedSystem;
  }

  async updateAiPcHeartbeat(id: number): Promise<void> {
    await db
      .update(aiPcSystems)
      .set({ lastHeartbeat: new Date() })
      .where(eq(aiPcSystems.id, id));
  }
  
  // Employee Management - Business-created employee accounts
  async getEmployee(id: number): Promise<Employee | undefined> {
    const [employee] = await db.select().from(employees).where(eq(employees.id, id));
    return employee;
  }

  async getEmployeeByEmployeeId(employeeId: string): Promise<Employee | undefined> {
    const [employee] = await db.select().from(employees).where(eq(employees.employeeId, employeeId));
    return employee;
  }

  async getEmployeeByEmail(email: string): Promise<Employee | undefined> {
    const [employee] = await db.select().from(employees).where(eq(employees.email, email));
    return employee;
  }

  async getEmployeesByBusiness(businessId: string): Promise<Employee[]> {
    return await db.select().from(employees)
      .where(eq(employees.businessId, businessId))
      .orderBy(employees.createdAt);
  }

  async getEmployeesByAiPcSystem(aiPcSystemId: number): Promise<Employee[]> {
    return await db.select().from(employees)
      .where(sql`${aiPcSystemId} = ANY(${employees.assignedAiPcIds})`);
  }

  async createEmployee(employee: InsertEmployee): Promise<Employee> {
    // Generate unique employee ID if not provided
    const employeeId = `EMP-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    
    const [newEmployee] = await db.insert(employees).values({
      ...employee,
      employeeId: employeeId
    }).returning();
    return newEmployee;
  }

  async updateEmployee(id: number, updates: Partial<Employee>): Promise<Employee | undefined> {
    const [updatedEmployee] = await db
      .update(employees)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(employees.id, id))
      .returning();
    return updatedEmployee;
  }

  async deleteEmployee(id: number): Promise<void> {
    await db.delete(employees).where(eq(employees.id, id));
  }

  async assignEmployeeToAiPc(employeeId: number, aiPcSystemId: number): Promise<void> {
    // Add AI PC to employee's assigned list
    await db
      .update(employees)
      .set({ 
        assignedAiPcIds: sql`array_append(${employees.assignedAiPcIds}, ${aiPcSystemId})`,
        updatedAt: new Date()
      })
      .where(eq(employees.id, employeeId));
    
    // Add employee to AI PC's assigned list
    await db
      .update(aiPcSystems)
      .set({ 
        assignedEmployeeIds: sql`array_append(${aiPcSystems.assignedEmployeeIds}, ${employeeId})`,
        updatedAt: new Date()
      })
      .where(eq(aiPcSystems.id, aiPcSystemId));
  }

  async removeEmployeeFromAiPc(employeeId: number, aiPcSystemId: number): Promise<void> {
    // Remove AI PC from employee's assigned list
    await db
      .update(employees)
      .set({ 
        assignedAiPcIds: sql`array_remove(${employees.assignedAiPcIds}, ${aiPcSystemId})`,
        updatedAt: new Date()
      })
      .where(eq(employees.id, employeeId));
    
    // Remove employee from AI PC's assigned list
    await db
      .update(aiPcSystems)
      .set({ 
        assignedEmployeeIds: sql`array_remove(${aiPcSystems.assignedEmployeeIds}, ${employeeId})`,
        updatedAt: new Date()
      })
      .where(eq(aiPcSystems.id, aiPcSystemId));
  }

  async markEmployeeInvitationSent(id: number): Promise<void> {
    await db
      .update(employees)
      .set({ invitationSent: true, updatedAt: new Date() })
      .where(eq(employees.id, id));
  }

  async markEmployeeInvitationAccepted(id: number, userId: string): Promise<void> {
    await db
      .update(employees)
      .set({ 
        invitationAccepted: true, 
        userId: userId,
        lastActivity: new Date(),
        updatedAt: new Date() 
      })
      .where(eq(employees.id, id));
  }

  async getEmployeeActivity(employeeId: number, days: number = 30): Promise<any[]> {
    const employee = await this.getEmployee(employeeId);
    if (!employee?.userId) return [];
    
    // Get scan requests made by this employee
    const scanRequests = await db.select().from(vilsScanRequests)
      .where(and(
        eq(vilsScanRequests.mobileUserId, employee.userId),
        sql`${vilsScanRequests.createdAt} > NOW() - INTERVAL '${days} days'`
      ))
      .orderBy(desc(vilsScanRequests.createdAt));
    
    return scanRequests;
  }

  // Local Inventory management
  async getLocalInventory(id: number): Promise<LocalInventory | undefined> {
    const [inventory] = await db.select().from(localInventory).where(eq(localInventory.id, id));
    return inventory;
  }

  async getInventoryByAiPcSystem(aiPcSystemId: number): Promise<LocalInventory[]> {
    return await db.select().from(localInventory).where(eq(localInventory.aiPcSystemId, aiPcSystemId));
  }

  async getInventoryByProduct(productId: number): Promise<LocalInventory[]> {
    return await db.select().from(localInventory).where(eq(localInventory.productId, productId));
  }

  async getInventoryByBusiness(businessId: string): Promise<LocalInventory[]> {
    return await db.select().from(localInventory).where(eq(localInventory.businessId, businessId)).orderBy(desc(localInventory.createdAt));
  }

  async getInventoryBySku(aiPcSystemId: number, sku: string): Promise<LocalInventory | undefined> {
    const [inventory] = await db
      .select()
      .from(localInventory)
      .where(and(eq(localInventory.aiPcSystemId, aiPcSystemId), eq(localInventory.sku, sku)));
    return inventory;
  }

  async getInventoryByProductDetails(businessId: string, productName: string, brand: string, category: string): Promise<LocalInventory | undefined> {
    const [inventory] = await db
      .select()
      .from(localInventory)
      .where(and(
        eq(localInventory.businessId, businessId),
        eq(localInventory.productName, productName),
        eq(localInventory.brand, brand || 'Unknown'),
        eq(localInventory.category, category)
      ));
    return inventory;
  }

  async createLocalInventory(inventory: InsertLocalInventory): Promise<LocalInventory> {
    const [newInventory] = await db.insert(localInventory).values(inventory).returning();
    return newInventory;
  }

  async updateLocalInventory(id: number, updates: Partial<LocalInventory>): Promise<LocalInventory | undefined> {
    // Ensure updatedAt is a proper Date object and filter out undefined values
    const updateData = { 
      ...updates, 
      updatedAt: new Date() 
    };
    
    // Remove any undefined values that could cause timestamp issues
    Object.keys(updateData).forEach(key => {
      if (updateData[key as keyof typeof updateData] === undefined) {
        delete updateData[key as keyof typeof updateData];
      }
    });

    const [updatedInventory] = await db
      .update(localInventory)
      .set(updateData)
      .where(eq(localInventory.id, id))
      .returning();
    return updatedInventory;
  }

  async updateInventoryQuantity(id: number, quantityChange: number): Promise<LocalInventory | undefined> {
    const [updatedInventory] = await db
      .update(localInventory)
      .set({ 
        quantityOnHand: sql`${localInventory.quantityOnHand} + ${quantityChange}`,
        updatedAt: new Date()
      })
      .where(eq(localInventory.id, id))
      .returning();
    return updatedInventory;
  }

  async deleteLocalInventory(id: number): Promise<void> {
    await db.delete(localInventory).where(eq(localInventory.id, id));
  }

  // Alias for backward compatibility
  async updateLocalInventoryQuantity(id: number, quantityChange: number): Promise<LocalInventory | undefined> {
    return this.updateInventoryQuantity(id, quantityChange);
  }

  // Alias for backward compatibility  
  async createSalesHistory(salesRecord: InsertSalesHistory): Promise<SalesHistory> {
    return this.createSalesRecord(salesRecord);
  }

  async getLowStockItems(aiPcSystemId: number): Promise<LocalInventory[]> {
    return await db
      .select()
      .from(localInventory)
      .where(and(
        eq(localInventory.aiPcSystemId, aiPcSystemId),
        sql`${localInventory.quantityOnHand} <= ${localInventory.reorderPoint}`
      ));
  }

  // Sales History management
  async getSalesHistory(businessId: string): Promise<SalesHistory[]> {
    return await db
      .select()
      .from(salesHistory)
      .where(eq(salesHistory.businessId, businessId))
      .orderBy(desc(salesHistory.createdAt));
  }

  async getSalesHistoryByProduct(businessId: string, productName: string): Promise<SalesHistory[]> {
    return await db
      .select()
      .from(salesHistory)
      .where(and(
        eq(salesHistory.businessId, businessId),
        eq(salesHistory.productName, productName)
      ))
      .orderBy(desc(salesHistory.createdAt));
  }

  async createSalesRecord(sale: InsertSalesHistory): Promise<SalesHistory> {
    const [newSale] = await db.insert(salesHistory).values(sale).returning();
    return newSale;
  }

  async getTotalSalesRevenue(businessId: string, startDate?: Date, endDate?: Date): Promise<number> {
    let whereConditions = [eq(salesHistory.businessId, businessId)];

    if (startDate && endDate) {
      whereConditions.push(sql`${salesHistory.createdAt} >= ${startDate}`);
      whereConditions.push(sql`${salesHistory.createdAt} <= ${endDate}`);
    }

    const [result] = await db
      .select({ total: sql<number>`COALESCE(SUM(${salesHistory.totalAmount}), 0)` })
      .from(salesHistory)
      .where(and(...whereConditions));

    return result?.total || 0;
  }

  // VILS Scan Request management
  async getVilsScanRequest(id: number): Promise<VilsScanRequest | undefined> {
    const [request] = await db.select().from(vilsScanRequests).where(eq(vilsScanRequests.id, id));
    return request;
  }

  async getVilsScanRequestsByUser(userId: string): Promise<VilsScanRequest[]> {
    return await db.select().from(vilsScanRequests).where(eq(vilsScanRequests.mobileUserId, userId));
  }

  async getVilsScanRequestsByAiPc(aiPcSystemId: number): Promise<VilsScanRequest[]> {
    return await db.select().from(vilsScanRequests).where(eq(vilsScanRequests.aiPcSystemId, aiPcSystemId));
  }

  async getPendingVilsRequests(aiPcSystemId: number): Promise<VilsScanRequest[]> {
    return await db
      .select()
      .from(vilsScanRequests)
      .where(and(
        eq(vilsScanRequests.aiPcSystemId, aiPcSystemId),
        eq(vilsScanRequests.status, 'pending')
      ));
  }

  async createVilsScanRequest(request: InsertVilsScanRequest): Promise<VilsScanRequest> {
    const [newRequest] = await db.insert(vilsScanRequests).values(request).returning();
    return newRequest;
  }

  async updateVilsScanRequest(id: number, updates: Partial<VilsScanRequest>): Promise<VilsScanRequest | undefined> {
    const [updatedRequest] = await db
      .update(vilsScanRequests)
      .set(updates)
      .where(eq(vilsScanRequests.id, id))
      .returning();
    return updatedRequest;
  }

  async completeVilsScanRequest(id: number, response: any): Promise<VilsScanRequest | undefined> {
    const [completedRequest] = await db
      .update(vilsScanRequests)
      .set({
        status: 'completed',
        response: response,
        processingCompleted: new Date()
      })
      .where(eq(vilsScanRequests.id, id))
      .returning();
    return completedRequest;
  }

  // Product Sourcing Rules management
  async getProductSourcingRule(id: number): Promise<ProductSourcingRule | undefined> {
    const [rule] = await db.select().from(productSourcingRules).where(eq(productSourcingRules.id, id));
    return rule;
  }

  async getSourcingRulesByAiPc(aiPcSystemId: number): Promise<ProductSourcingRule[]> {
    return await db.select().from(productSourcingRules).where(eq(productSourcingRules.aiPcSystemId, aiPcSystemId));
  }

  async getSourcingRulesByCategory(aiPcSystemId: number, category: string): Promise<ProductSourcingRule[]> {
    return await db
      .select()
      .from(productSourcingRules)
      .where(and(
        eq(productSourcingRules.aiPcSystemId, aiPcSystemId),
        eq(productSourcingRules.productCategory, category)
      ));
  }

  async createProductSourcingRule(rule: InsertProductSourcingRule): Promise<ProductSourcingRule> {
    const [newRule] = await db.insert(productSourcingRules).values(rule).returning();
    return newRule;
  }

  async updateProductSourcingRule(id: number, updates: Partial<ProductSourcingRule>): Promise<ProductSourcingRule | undefined> {
    const [updatedRule] = await db
      .update(productSourcingRules)
      .set(updates)
      .where(eq(productSourcingRules.id, id))
      .returning();
    return updatedRule;
  }

  // Supply Order management
  async getSupplyOrder(id: number): Promise<SupplyOrder | undefined> {
    const [order] = await db.select().from(supplyOrders).where(eq(supplyOrders.id, id));
    return order;
  }

  async getSupplyOrdersByAiPc(aiPcSystemId: number): Promise<SupplyOrder[]> {
    return await db.select().from(supplyOrders).where(eq(supplyOrders.aiPcSystemId, aiPcSystemId));
  }

  async getSupplyOrdersByStatus(aiPcSystemId: number, status: string): Promise<SupplyOrder[]> {
    return await db
      .select()
      .from(supplyOrders)
      .where(and(
        eq(supplyOrders.aiPcSystemId, aiPcSystemId),
        eq(supplyOrders.orderStatus, status)
      ));
  }

  async createSupplyOrder(order: InsertSupplyOrder): Promise<SupplyOrder> {
    const [newOrder] = await db.insert(supplyOrders).values(order).returning();
    return newOrder;
  }

  async updateSupplyOrder(id: number, updates: Partial<SupplyOrder>): Promise<SupplyOrder | undefined> {
    const [updatedOrder] = await db
      .update(supplyOrders)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(supplyOrders.id, id))
      .returning();
    return updatedOrder;
  }

  // Discount Code operations
  async getDiscountCode(id: number): Promise<DiscountCode | undefined> {
    const [discountCode] = await db.select().from(discountCodes).where(eq(discountCodes.id, id));
    return discountCode;
  }

  async getDiscountCodeByCode(code: string): Promise<DiscountCode | undefined> {
    const [discountCode] = await db.select().from(discountCodes).where(eq(discountCodes.code, code));
    return discountCode;
  }

  async getAllDiscountCodes(): Promise<DiscountCode[]> {
    return await db.select().from(discountCodes).orderBy(desc(discountCodes.createdAt));
  }

  async getActiveDiscountCodes(): Promise<DiscountCode[]> {
    const now = new Date();
    return await db.select()
      .from(discountCodes)
      .where(and(
        eq(discountCodes.isActive, true),
        sql`(${discountCodes.validUntil} IS NULL OR ${discountCodes.validUntil} > ${now})`,
        sql`${discountCodes.validFrom} <= ${now}`
      ))
      .orderBy(desc(discountCodes.createdAt));
  }

  async createDiscountCode(discountCode: InsertDiscountCode): Promise<DiscountCode> {
    const [newDiscountCode] = await db.insert(discountCodes).values(discountCode).returning();
    return newDiscountCode;
  }

  async updateDiscountCode(id: number, updates: Partial<DiscountCode>): Promise<DiscountCode | undefined> {
    const [updatedCode] = await db
      .update(discountCodes)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(discountCodes.id, id))
      .returning();
    return updatedCode;
  }

  async validateDiscountCode(code: string, userId: string): Promise<{ valid: boolean; discountCode?: DiscountCode; error?: string }> {
    const discountCode = await this.getDiscountCodeByCode(code);
    
    if (!discountCode) {
      return { valid: false, error: "Discount code not found" };
    }

    if (!discountCode.isActive) {
      return { valid: false, error: "Discount code is not active" };
    }

    const now = new Date();
    
    // Check if code is not yet valid
    if (discountCode.validFrom && discountCode.validFrom > now) {
      return { valid: false, error: "Discount code is not yet valid" };
    }

    // Check if code has expired
    if (discountCode.validUntil && discountCode.validUntil < now) {
      return { valid: false, error: "Discount code has expired" };
    }

    // Check usage limits
    if (discountCode.maxUses && (discountCode.currentUses ?? 0) >= discountCode.maxUses) {
      return { valid: false, error: "Discount code has reached its usage limit" };
    }

    // Check if user has already used this code (for new customer restrictions)
    if (discountCode.restrictToNewCustomers) {
      const user = await this.getUser(userId);
      if (user?.stripeCustomerId || user?.stripeSubscriptionId) {
        return { valid: false, error: "This discount code is only available for new customers" };
      }
    }

    // Check if user already used this specific code
    const existingUsage = await db.select()
      .from(discountCodeUsage)
      .where(and(
        eq(discountCodeUsage.codeId, discountCode.id),
        eq(discountCodeUsage.userId, userId)
      ));

    if (existingUsage.length > 0) {
      return { valid: false, error: "You have already used this discount code" };
    }

    return { valid: true, discountCode };
  }

  async incrementDiscountCodeUsage(codeId: number): Promise<void> {
    await db
      .update(discountCodes)
      .set({ currentUses: sql`${discountCodes.currentUses} + 1` })
      .where(eq(discountCodes.id, codeId));
  }

  async recordDiscountCodeUsage(codeId: number, userId: string, subscriptionId?: string): Promise<DiscountCodeUsage> {
    const [usage] = await db.insert(discountCodeUsage).values({
      codeId,
      userId,
      subscriptionId
    }).returning();
    
    // Increment the usage count
    await this.incrementDiscountCodeUsage(codeId);
    
    return usage;
  }

  async getDiscountCodeUsage(codeId: number): Promise<DiscountCodeUsage[]> {
    return await db.select()
      .from(discountCodeUsage)
      .where(eq(discountCodeUsage.codeId, codeId))
      .orderBy(desc(discountCodeUsage.appliedAt));
  }

  async getUserDiscountCodeUsage(userId: string): Promise<DiscountCodeUsage[]> {
    return await db.select()
      .from(discountCodeUsage)
      .where(eq(discountCodeUsage.userId, userId))
      .orderBy(desc(discountCodeUsage.appliedAt));
  }

  async deactivateDiscountCode(id: number): Promise<void> {
    await db
      .update(discountCodes)
      .set({ isActive: false, updatedAt: new Date() })
      .where(eq(discountCodes.id, id));
  }

  // === COMMUNITY TRAINING STORAGE IMPLEMENTATION ===

  // Flagged Scans operations - scans that need community correction
  async getFlaggedScans(options?: { 
    priority?: string; 
    flagReason?: string; 
    isResolved?: boolean; 
    limit?: number; 
    offset?: number; 
  }): Promise<FlaggedScan[]> {
    try {
      let query = db.select().from(flaggedScans);
      
      const conditions = [];
      
      if (options?.priority) {
        conditions.push(eq(flaggedScans.priority, options.priority));
      }
      
      if (options?.flagReason) {
        conditions.push(eq(flaggedScans.flagReason, options.flagReason));
      }
      
      if (options?.isResolved !== undefined) {
        conditions.push(eq(flaggedScans.isResolved, options.isResolved));
      }
      
      if (conditions.length > 0) {
        query = query.where(and(...conditions));
      }
      
      query = query.orderBy(desc(flaggedScans.flaggedAt));
      
      if (options?.limit) {
        query = query.limit(options.limit);
      }
      
      if (options?.offset) {
        query = query.offset(options.offset);
      }
      
      return await query;
    } catch (error) {
      console.error("Database error in getFlaggedScans:", error);
      throw error;
    }
  }

  async getFlaggedScan(id: number): Promise<FlaggedScan | undefined> {
    try {
      const [scan] = await db.select().from(flaggedScans).where(eq(flaggedScans.id, id));
      return scan;
    } catch (error) {
      console.error("Database error in getFlaggedScan:", error);
      throw error;
    }
  }

  async createFlaggedScan(flaggedScan: InsertFlaggedScan): Promise<FlaggedScan> {
    try {
      const [scan] = await db.insert(flaggedScans).values(flaggedScan).returning();
      return scan;
    } catch (error) {
      console.error("Database error in createFlaggedScan:", error);
      throw error;
    }
  }

  async updateFlaggedScan(id: number, updates: Partial<FlaggedScan>): Promise<FlaggedScan | undefined> {
    try {
      const [scan] = await db
        .update(flaggedScans)
        .set({ ...updates, updatedAt: new Date() })
        .where(eq(flaggedScans.id, id))
        .returning();
      return scan;
    } catch (error) {
      console.error("Database error in updateFlaggedScan:", error);
      throw error;
    }
  }

  async resolveFlaggedScan(id: number, resolvedByUserId: string): Promise<FlaggedScan | undefined> {
    try {
      const [scan] = await db
        .update(flaggedScans)
        .set({
          isResolved: true,
          resolvedAt: new Date(),
          resolvedByUserId,
          updatedAt: new Date()
        })
        .where(eq(flaggedScans.id, id))
        .returning();
      return scan;
    } catch (error) {
      console.error("Database error in resolveFlaggedScan:", error);
      throw error;
    }
  }

  // Community Corrections operations - user-submitted corrections
  async getCommunityCorrections(flaggedScanId: number): Promise<CommunityCorrections[]> {
    try {
      return await db
        .select()
        .from(communityCorrections)
        .where(eq(communityCorrections.flaggedScanId, flaggedScanId))
        .orderBy(desc(communityCorrections.submittedAt));
    } catch (error) {
      console.error("Database error in getCommunityCorrections:", error);
      throw error;
    }
  }

  async createCommunityCorrection(correction: InsertCommunityCorrections): Promise<CommunityCorrections> {
    try {
      const [result] = await db.insert(communityCorrections).values(correction).returning();
      
      // Increment user contributions
      await this.incrementUserContributions(correction.userId, 'correction_submitted');
      
      // Update flagged scan correction count
      await db
        .update(flaggedScans)
        .set({ 
          correctionCount: sql`${flaggedScans.correctionCount} + 1`,
          updatedAt: new Date()
        })
        .where(eq(flaggedScans.id, correction.flaggedScanId));
      
      return result;
    } catch (error) {
      console.error("Database error in createCommunityCorrection:", error);
      throw error;
    }
  }

  async validateCommunityCorrection(id: number, validatedByUserId: string, status: 'validated' | 'rejected'): Promise<CommunityCorrections | undefined> {
    try {
      const [correction] = await db
        .update(communityCorrections)
        .set({
          status,
          validatedAt: new Date(),
          validatedByUserId
        })
        .where(eq(communityCorrections.id, id))
        .returning();

      if (correction && status === 'validated') {
        // Increment user contributions for validated correction
        await this.incrementUserContributions(correction.userId, 'correction_validated');
      }

      return correction;
    } catch (error) {
      console.error("Database error in validateCommunityCorrection:", error);
      throw error;
    }
  }

  async getUserCorrections(userId: string, limit: number = 50): Promise<CommunityCorrections[]> {
    try {
      return await db
        .select()
        .from(communityCorrections)
        .where(eq(communityCorrections.userId, userId))
        .orderBy(desc(communityCorrections.submittedAt))
        .limit(limit);
    } catch (error) {
      console.error("Database error in getUserCorrections:", error);
      throw error;
    }
  }

  // Community Contributions operations - user participation tracking
  async getCommunityContributions(userId: string): Promise<CommunityContributions | undefined> {
    try {
      const [contributions] = await db
        .select()
        .from(communityContributions)
        .where(eq(communityContributions.userId, userId));
      return contributions;
    } catch (error) {
      console.error("Database error in getCommunityContributions:", error);
      throw error;
    }
  }

  async createOrUpdateCommunityContributions(userId: string, updates: Partial<CommunityContributions>): Promise<CommunityContributions> {
    try {
      // Try to update existing record
      const [existing] = await db
        .update(communityContributions)
        .set({ ...updates, updatedAt: new Date() })
        .where(eq(communityContributions.userId, userId))
        .returning();

      if (existing) {
        return existing;
      }

      // Create new record if none exists
      const [newRecord] = await db
        .insert(communityContributions)
        .values({ userId, ...updates })
        .returning();
      return newRecord;
    } catch (error) {
      console.error("Database error in createOrUpdateCommunityContributions:", error);
      throw error;
    }
  }

  async incrementUserContributions(userId: string, actionType: 'correction_submitted' | 'correction_validated' | 'consensus_achieved'): Promise<void> {
    try {
      const existing = await this.getCommunityContributions(userId);
      
      const updates: Partial<CommunityContributions> = {
        lastContributionAt: new Date()
      };

      if (!existing?.firstContributionAt) {
        updates.firstContributionAt = new Date();
      }

      switch (actionType) {
        case 'correction_submitted':
          updates.correctionsSubmitted = (existing?.correctionsSubmitted || 0) + 1;
          updates.reputationPoints = (existing?.reputationPoints || 0) + 5; // +5 points for submission
          break;
        case 'correction_validated':
          updates.correctionsValidated = (existing?.correctionsValidated || 0) + 1;
          updates.reputationPoints = (existing?.reputationPoints || 0) + 10; // +10 points for validation
          break;
        case 'consensus_achieved':
          updates.consensusAchieved = (existing?.consensusAchieved || 0) + 1;
          updates.reputationPoints = (existing?.reputationPoints || 0) + 25; // +25 points for consensus
          break;
      }

      // Update contribution level based on points
      const totalPoints = updates.reputationPoints || 0;
      if (totalPoints >= 1000) {
        updates.contributionLevel = 'master';
      } else if (totalPoints >= 500) {
        updates.contributionLevel = 'expert';
      } else if (totalPoints >= 100) {
        updates.contributionLevel = 'contributor';
      } else {
        updates.contributionLevel = 'newcomer';
      }

      await this.createOrUpdateCommunityContributions(userId, updates);
    } catch (error) {
      console.error("Database error in incrementUserContributions:", error);
      throw error;
    }
  }

  async getTopContributors(limit: number = 10): Promise<Array<CommunityContributions & { user: User }>> {
    try {
      const result = await db
        .select({
          id: communityContributions.id,
          userId: communityContributions.userId,
          correctionsSubmitted: communityContributions.correctionsSubmitted,
          correctionsValidated: communityContributions.correctionsValidated,
          correctionsRejected: communityContributions.correctionsRejected,
          consensusAchieved: communityContributions.consensusAchieved,
          averageQualityRating: communityContributions.averageQualityRating,
          accuracyScore: communityContributions.accuracyScore,
          helpfulnessRating: communityContributions.helpfulnessRating,
          reputationPoints: communityContributions.reputationPoints,
          contributionLevel: communityContributions.contributionLevel,
          badges: communityContributions.badges,
          achievements: communityContributions.achievements,
          streakDays: communityContributions.streakDays,
          longestStreak: communityContributions.longestStreak,
          lastContributionAt: communityContributions.lastContributionAt,
          firstContributionAt: communityContributions.firstContributionAt,
          currentStreakStartAt: communityContributions.currentStreakStartAt,
          createdAt: communityContributions.createdAt,
          updatedAt: communityContributions.updatedAt,
          user: users
        })
        .from(communityContributions)
        .leftJoin(users, eq(communityContributions.userId, users.id))
        .orderBy(desc(communityContributions.reputationPoints))
        .limit(limit);

      return result as Array<CommunityContributions & { user: User }>;
    } catch (error) {
      console.error("Database error in getTopContributors:", error);
      throw error;
    }
  }

  async calculateUserReputation(userId: string): Promise<number> {
    try {
      const contributions = await this.getCommunityContributions(userId);
      return contributions?.reputationPoints || 0;
    } catch (error) {
      console.error("Database error in calculateUserReputation:", error);
      throw error;
    }
  }

  // Automatic flagging based on AI confidence thresholds
  async flagLowConfidenceScan(aiScanResult: AiScanResult): Promise<FlaggedScan | null> {
    try {
      const LOW_CONFIDENCE_THRESHOLD = 0.6; // Flag scans with confidence below 60%
      
      // Convert confidence from string to number with NaN guard
      const numericConfidence = parseFloat(aiScanResult.confidence);
      if (isNaN(numericConfidence)) {
        console.warn(`Skipping flagging for scan ${aiScanResult.id}: invalid confidence value '${aiScanResult.confidence}'`);
        return null; // Skip flagging for invalid confidence
      }
      
      // Check if confidence is below threshold
      if (numericConfidence >= LOW_CONFIDENCE_THRESHOLD) {
        return null; // Confidence is acceptable, no need to flag
      }

      // Check if already flagged for community training
      const existingFlag = await db
        .select()
        .from(flaggedScans)
        .where(eq(flaggedScans.aiScanResultId, aiScanResult.id));

      if (existingFlag.length > 0) {
        return null; // Already flagged
      }

      // Determine priority based on confidence level (check most urgent first)
      let priority = 'medium';
      if (numericConfidence < 0.3) {
        priority = 'urgent'; // Extremely low confidence
      } else if (numericConfidence < 0.4) {
        priority = 'high'; // Very low confidence
      }

      // Create flagged scan for community correction
      const flaggedScan = await this.createFlaggedScan({
        aiScanResultId: aiScanResult.id,
        flagReason: 'low_confidence',
        priority,
        correctionCount: 0,
        isResolved: false,
        flaggedByUserId: 'system', // System-generated flag
        metadata: {
          originalConfidence: numericConfidence,
          confidenceThreshold: LOW_CONFIDENCE_THRESHOLD,
          flagTrigger: 'confidence_threshold',
          aiPredictedName: aiScanResult.identifiedName,
          aiPredictedBrand: aiScanResult.identifiedBrand,
          aiPredictedModel: aiScanResult.identifiedModel,
          aiPredictedCategory: aiScanResult.category,
          imageHash: aiScanResult.imageHash
        }
      });

      console.log(`🎯 Auto-flagged scan #${aiScanResult.id} for low confidence (${(numericConfidence * 100).toFixed(1)}%) - created flagged scan #${flaggedScan.id}`);
      return flaggedScan;
    } catch (error) {
      console.error("Database error in flagLowConfidenceScan:", error);
      throw error;
    }
  }

}

// Initialize storage with connection validation
let storage: DatabaseStorage;

try {
  storage = new DatabaseStorage();
  console.log("Database storage initialized successfully");
} catch (error) {
  console.error("Failed to initialize database storage:", error);
  throw error;
}

export { storage };