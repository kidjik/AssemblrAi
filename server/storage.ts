import { users, products, reviews, sponsors, advertisements, manufacturerPartners, partnershipApplications, partnershipDocuments, type User, type InsertUser, type Product, type InsertProduct, type Review, type InsertReview, type Sponsor, type InsertSponsor, type Advertisement, type InsertAdvertisement, type ManufacturerPartner, type InsertManufacturerPartner, type PartnershipApplication, type InsertPartnershipApplication, type PartnershipDocument, type InsertPartnershipDocument } from "@shared/schema";
import { retailerManager } from "./integrations/retailer-apis";

export interface IStorage {
  // User operations
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: number, updates: Partial<User>): Promise<User | undefined>;
  
  // Product operations
  getProduct(id: number): Promise<Product | undefined>;
  getProductByQrCode(qrCode: string): Promise<Product | undefined>;
  getProductsByCategory(category: string): Promise<Product[]>;
  getAllProducts(): Promise<Product[]>;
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
  getDocumentsByType(manufacturerId: number, documentType: string): Promise<PartnershipDocument[]>;
  createPartnershipDocument(document: InsertPartnershipDocument): Promise<PartnershipDocument>;
  updateDocumentVerification(id: number, status: string, verifiedBy: number, notes?: string): Promise<PartnershipDocument | undefined>;
}

export class MemStorage implements IStorage {
  private users: Map<number, User>;
  private products: Map<number, Product>;
  private reviews: Map<number, Review>;
  private sponsors: Map<number, Sponsor>;
  private advertisements: Map<number, Advertisement>;
  private manufacturerPartners: Map<number, ManufacturerPartner>;
  private partnershipApplications: Map<number, PartnershipApplication>;
  private partnershipDocuments: Map<number, PartnershipDocument>;
  private currentUserId: number;
  private currentProductId: number;
  private currentReviewId: number;
  private currentSponsorId: number;
  private currentAdvertisementId: number;
  private currentPartnershipId: number;
  private currentApplicationId: number;
  private currentDocumentId: number;

  constructor() {
    this.users = new Map();
    this.products = new Map();
    this.reviews = new Map();
    this.sponsors = new Map();
    this.advertisements = new Map();
    this.manufacturerPartners = new Map();
    this.partnershipApplications = new Map();
    this.partnershipDocuments = new Map();
    this.currentUserId = 1;
    this.currentProductId = 1;
    this.currentReviewId = 1;
    this.currentSponsorId = 1;
    this.currentAdvertisementId = 1;
    this.currentPartnershipId = 1;
    this.currentApplicationId = 1;
    this.currentDocumentId = 1;
    
    // Initialize with some sample data
    this.initSampleData().catch(console.error);
  }

  private async initSampleUsers() {
    // Import bcrypt for hashing passwords
    const bcrypt = await import('bcryptjs');
    
    const sampleUsers = [
      {
        id: 1,
        username: "admin",
        email: "admin@example.com",
        passwordHash: await bcrypt.hash("admin123!", 12),
        role: "admin",
        isActive: true,
        emailVerified: true,
        lastLoginAt: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: 2,
        username: "manufacturer_ikea",
        email: "manufacturer@ikea.com",
        passwordHash: await bcrypt.hash("ikea123!", 12),
        role: "manufacturer",
        isActive: true,
        emailVerified: true,
        lastLoginAt: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: 3,
        username: "sponsor_wayfair",
        email: "sponsor@wayfair.com",
        passwordHash: await bcrypt.hash("wayfair123!", 12),
        role: "sponsor",
        isActive: true,
        emailVerified: true,
        lastLoginAt: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: 4,
        username: "testuser",
        email: "user@example.com",
        passwordHash: await bcrypt.hash("user123!", 12),
        role: "user",
        isActive: true,
        emailVerified: true,
        lastLoginAt: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      }
    ];

    sampleUsers.forEach(user => {
      this.users.set(user.id, user);
      this.currentUserId = Math.max(this.currentUserId, user.id + 1);
    });
  }

  private async initSampleData() {
    // Initialize sample users with secure passwords
    await this.initSampleUsers();
    this.initSamplePartnershipData();
    
    // Sample products with retailer integration and sponsored content
    const sampleProducts: Product[] = [
      // Add user uploaded video (persists across restarts)
      {
        id: 3,
        name: "Test upload",
        brand: "TEST",
        category: "office",
        qrCode: "TEST-TEST-UPLOAD-1753033969522",
        videoUrl: "/uploads/videos/video-1753033969522-5363228.mp4",
        videoDuration: 600,
        thumbnailUrl: "/uploads/videos/video-1753033969522-5363228-thumbnail.jpg",
        retailerId: null,
        retailerName: null,
        price: null,
        currency: "USD",
        availability: null,
        retailerUrl: null,
        lastSynced: null,
        isSponsored: false,
        sponsorId: null,
        purchaseUrl: null,
        sponsorshipEndDate: null,
        createdAt: new Date(),
      },
      // BEKANT Office Desk - moved to non-sponsored
      {
        id: 1,
        name: "BEKANT Office Desk",
        brand: "IKEA",
        category: "office",
        qrCode: "IKEA-BEKANT-001",
        videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
        videoDuration: 765, // 12:45
        thumbnailUrl: "https://images.unsplash.com/photo-1541558869434-2840d308329a?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=200",
        retailerId: "40342285",
        retailerName: "ikea",
        price: "120.00",
        currency: "USD",
        availability: "in-stock",
        retailerUrl: "https://www.ikea.com/us/en/p/bekant-desk-white-40342285/",
        lastSynced: new Date(),
        isSponsored: false,
        sponsorId: null,
        purchaseUrl: null,
        sponsorshipEndDate: null,
        createdAt: new Date(),
      },
      {
        id: 2,
        name: "5-Tier Bookshelf",
        brand: "Wayfair",
        category: "living-room",
        qrCode: "WAYFAIR-BOOKSHELF-002",
        videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4",
        videoDuration: 512, // 8:32
        thumbnailUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=200",
        retailerId: "W002168463",
        retailerName: "wayfair",
        price: "89.99",
        currency: "USD",
        availability: "in-stock",
        retailerUrl: "https://www.wayfair.com/furniture/pdp/wayfair-basics-5-tier-bookshelf-w002168463.html",
        lastSynced: new Date(),
        isSponsored: true,
        sponsorId: 1,
        purchaseUrl: "https://www.wayfair.com/furniture/pdp/wayfair-basics-5-tier-bookshelf-w002168463.html",
        sponsorshipEndDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
        createdAt: new Date(),
      }
    ];

    sampleProducts.forEach(product => {
      this.products.set(product.id, product);
      this.currentProductId = Math.max(this.currentProductId, product.id + 1);
    });
    console.log("Initialized with", sampleProducts.length, "products including YouTube video");

    // Sample reviews
    const sampleReviews: Review[] = [
      {
        id: 1,
        productId: 1,
        userId: 1,
        rating: 4,
        difficulty: "easy",
        comment: "Instructions were clear and easy to follow. Took about 45 minutes to complete. Only issue was one screw was missing.",
        defects: ["missing-parts"],
        createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // 2 days ago
      },
      {
        id: 2,
        productId: 2,
        userId: 1,
        rating: 5,
        difficulty: "medium",
        comment: "Great video quality and step-by-step instructions. Assembly went smoothly.",
        defects: [],
        createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), // 1 day ago
      }
    ];

    sampleReviews.forEach(review => {
      this.reviews.set(review.id, review);
      this.currentReviewId = Math.max(this.currentReviewId, review.id + 1);
    });

    // Sample sponsors
    const sampleSponsors: Sponsor[] = [
      {
        id: 1,
        companyName: "IKEA USA",
        contactEmail: "partnerships@ikea.com",
        website: "https://www.ikea.com",
        logoUrl: "https://upload.wikimedia.org/wikipedia/commons/c/c5/Ikea_logo.svg",
        isActive: true,
        createdAt: new Date(),
      }
    ];

    sampleSponsors.forEach(sponsor => {
      this.sponsors.set(sponsor.id, sponsor);
      this.currentSponsorId = Math.max(this.currentSponsorId, sponsor.id + 1);
    });

    // Sample advertisements
    const sampleAdvertisements: Advertisement[] = [
      {
        id: 1,
        sponsorId: 1,
        productId: 1,
        campaignName: "BEKANT Desk Spring Campaign",
        budget: "500.00",
        clickRate: "0.0250", // $0.025 per click
        viewCount: 1250,
        clickCount: 45,
        isActive: true,
        startDate: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // 7 days ago
        endDate: new Date(Date.now() + 23 * 24 * 60 * 60 * 1000), // 23 days from now
        createdAt: new Date(),
      }
    ];

    sampleAdvertisements.forEach(ad => {
      this.advertisements.set(ad.id, ad);
      this.currentAdvertisementId = Math.max(this.currentAdvertisementId, ad.id + 1);
    });
  }

  private initSamplePartnershipData() {
    // Sample manufacturer partners
    const samplePartners: ManufacturerPartner[] = [
      {
        id: 1,
        companyName: "Nordic Furniture Co.",
        contactName: "Erik Andersson",
        contactEmail: "erik@nordicfurniture.com",
        phoneNumber: "+1 (555) 123-4567",
        website: "https://nordicfurniture.com",
        logoUrl: null,
        description: "Premium Scandinavian furniture manufacturer specializing in sustainable materials and modern design.",
        partnershipStatus: "active",
        applicationDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), // 30 days ago
        approvalDate: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000), // 20 days ago
        monthlyVolume: 25,
        primaryCategory: "living-room",
        requiredDocuments: ["business-license", "insurance", "product-catalog"],
        submittedDocuments: ["business-license", "insurance", "product-catalog"],
        partnershipTier: "premium",
        commissionRate: "7.50",
        notes: "High-quality partner with excellent communication",
        createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
        updatedAt: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000),
      },
      {
        id: 2,
        companyName: "Modern Kitchen Solutions",
        contactName: "Sarah Chen",
        contactEmail: "sarah@modernkitchen.com",
        phoneNumber: "+1 (555) 987-6543",
        website: "https://modernkitchensolutions.com",
        logoUrl: null,
        description: "Innovative kitchen furniture and appliance manufacturer focused on smart home integration.",
        partnershipStatus: "pending",
        applicationDate: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // 7 days ago
        approvalDate: null,
        monthlyVolume: 15,
        primaryCategory: "kitchen",
        requiredDocuments: ["business-license", "insurance", "product-catalog"],
        submittedDocuments: ["business-license", "insurance"],
        partnershipTier: "basic",
        commissionRate: "5.00",
        notes: "New applicant, pending document verification",
        createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
        updatedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
      }
    ];

    // Sample partnership applications
    const sampleApplications: PartnershipApplication[] = [
      {
        id: 1,
        manufacturerId: 1,
        retailerName: "ikea",
        applicationStatus: "approved",
        productCategories: ["living-room", "bedroom"],
        estimatedVolume: 15,
        businessPlan: "Premium Scandinavian furniture that complements IKEA's design aesthetic while targeting the higher-end market segment.",
        sampleProducts: ["sofa-001", "bed-frame-002"],
        applicationData: null,
        submissionDate: new Date(Date.now() - 25 * 24 * 60 * 60 * 1000),
        reviewDate: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000),
        approvalDate: new Date(Date.now() - 18 * 24 * 60 * 60 * 1000),
        rejectionReason: null,
        reviewerNotes: "Strong product line and brand alignment.",
        createdAt: new Date(Date.now() - 25 * 24 * 60 * 60 * 1000),
        updatedAt: new Date(Date.now() - 18 * 24 * 60 * 60 * 1000),
      }
    ];

    // Sample partnership documents
    const sampleDocuments: PartnershipDocument[] = [
      {
        id: 1,
        manufacturerId: 1,
        documentType: "business-license",
        fileName: "nordic-furniture-business-license.pdf",
        filePath: "/uploads/documents/nordic-furniture-business-license.pdf",
        fileSize: 1024000,
        uploadDate: new Date(Date.now() - 28 * 24 * 60 * 60 * 1000),
        verificationStatus: "verified",
        verifiedBy: 1,
        verificationDate: new Date(Date.now() - 25 * 24 * 60 * 60 * 1000),
        expiryDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
        notes: "Valid business license for furniture manufacturing",
      }
    ];

    // Store sample data
    samplePartners.forEach(partner => {
      this.manufacturerPartners.set(partner.id, partner);
      this.currentPartnershipId = Math.max(this.currentPartnershipId, partner.id + 1);
    });

    sampleApplications.forEach(application => {
      this.partnershipApplications.set(application.id, application);
      this.currentApplicationId = Math.max(this.currentApplicationId, application.id + 1);
    });

    sampleDocuments.forEach(document => {
      this.partnershipDocuments.set(document.id, document);
      this.currentDocumentId = Math.max(this.currentDocumentId, document.id + 1);
    });
  }

  async getUser(id: number): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.username === username);
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.email === email);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = this.currentUserId++;
    const user: User = { 
      ...insertUser, 
      id, 
      createdAt: new Date(),
      updatedAt: new Date(),
      role: insertUser.role || 'user',
      isActive: insertUser.isActive ?? true,
      emailVerified: insertUser.emailVerified ?? false,
      lastLoginAt: null,
    };
    this.users.set(id, user);
    return user;
  }

  async updateUser(id: number, updates: Partial<User>): Promise<User | undefined> {
    const user = this.users.get(id);
    if (!user) return undefined;
    
    const updatedUser = { 
      ...user, 
      ...updates, 
      updatedAt: new Date() 
    };
    this.users.set(id, updatedUser);
    return updatedUser;
  }

  async getProduct(id: number): Promise<Product | undefined> {
    return this.products.get(id);
  }

  async getProductByQrCode(qrCode: string): Promise<Product | undefined> {
    return Array.from(this.products.values()).find(product => product.qrCode === qrCode);
  }

  async getProductsByCategory(category: string): Promise<Product[]> {
    return Array.from(this.products.values()).filter(product => product.category === category);
  }

  async getAllProducts(): Promise<Product[]> {
    return Array.from(this.products.values());
  }

  async getSponsoredProducts(): Promise<Product[]> {
    return Array.from(this.products.values()).filter(product => 
      product.isSponsored && 
      (!product.sponsorshipEndDate || product.sponsorshipEndDate > new Date())
    );
  }

  async createProduct(insertProduct: InsertProduct): Promise<Product> {
    const id = this.currentProductId++;
    const product: Product = { 
      ...insertProduct, 
      id, 
      createdAt: new Date(),
      videoDuration: insertProduct.videoDuration ?? null,
      thumbnailUrl: insertProduct.thumbnailUrl ?? null,
      retailerId: insertProduct.retailerId ?? null,
      retailerName: insertProduct.retailerName ?? null,
      price: insertProduct.price ?? null,
      currency: insertProduct.currency ?? "USD",
      availability: insertProduct.availability ?? null,
      retailerUrl: insertProduct.retailerUrl ?? null,
      lastSynced: insertProduct.lastSynced ?? null,
      isSponsored: insertProduct.isSponsored ?? false,
      sponsorId: insertProduct.sponsorId ?? null,
      purchaseUrl: insertProduct.purchaseUrl ?? null,
      sponsorshipEndDate: insertProduct.sponsorshipEndDate ?? null
    };
    this.products.set(id, product);
    console.log("Product successfully added:", product.name, "with video URL:", product.videoUrl);
    return product;
  }

  async getReview(id: number): Promise<Review | undefined> {
    return this.reviews.get(id);
  }

  async getReviewsByProduct(productId: number): Promise<Review[]> {
    return Array.from(this.reviews.values()).filter(review => review.productId === productId);
  }

  async getRecentReviews(limit: number = 10): Promise<Review[]> {
    const allReviews = Array.from(this.reviews.values());
    return allReviews
      .sort((a, b) => b.createdAt!.getTime() - a.createdAt!.getTime())
      .slice(0, limit);
  }

  async createReview(insertReview: InsertReview): Promise<Review> {
    const id = this.currentReviewId++;
    const review: Review = { 
      ...insertReview, 
      id, 
      createdAt: new Date(),
      comment: insertReview.comment ?? null,
      defects: insertReview.defects ?? null
    };
    this.reviews.set(id, review);
    return review;
  }

  // Sponsor operations
  async getSponsor(id: number): Promise<Sponsor | undefined> {
    return this.sponsors.get(id);
  }

  async getAllSponsors(): Promise<Sponsor[]> {
    return Array.from(this.sponsors.values());
  }

  async createSponsor(insertSponsor: InsertSponsor): Promise<Sponsor> {
    const id = this.currentSponsorId++;
    const sponsor: Sponsor = {
      ...insertSponsor,
      id,
      createdAt: new Date(),
      website: insertSponsor.website ?? null,
      logoUrl: insertSponsor.logoUrl ?? null,
      isActive: insertSponsor.isActive ?? true
    };
    this.sponsors.set(id, sponsor);
    return sponsor;
  }

  // Advertisement operations
  async getAdvertisement(id: number): Promise<Advertisement | undefined> {
    return this.advertisements.get(id);
  }

  async getAdvertisementsByProduct(productId: number): Promise<Advertisement[]> {
    return Array.from(this.advertisements.values()).filter(ad => ad.productId === productId);
  }

  async getActiveAdvertisements(): Promise<Advertisement[]> {
    const now = new Date();
    return Array.from(this.advertisements.values()).filter(ad => 
      ad.isActive && 
      ad.startDate <= now && 
      ad.endDate >= now
    );
  }

  async createAdvertisement(insertAdvertisement: InsertAdvertisement): Promise<Advertisement> {
    const id = this.currentAdvertisementId++;
    const advertisement: Advertisement = {
      ...insertAdvertisement,
      id,
      createdAt: new Date(),
      budget: insertAdvertisement.budget ?? null,
      clickRate: insertAdvertisement.clickRate ?? "0.0000",
      viewCount: insertAdvertisement.viewCount ?? 0,
      clickCount: insertAdvertisement.clickCount ?? 0,
      isActive: insertAdvertisement.isActive ?? true
    };
    this.advertisements.set(id, advertisement);
    return advertisement;
  }

  async recordAdView(advertisementId: number): Promise<void> {
    const ad = this.advertisements.get(advertisementId);
    if (ad) {
      ad.viewCount = (ad.viewCount || 0) + 1;
      this.advertisements.set(advertisementId, ad);
    }
  }

  async recordAdClick(advertisementId: number): Promise<void> {
    const ad = this.advertisements.get(advertisementId);
    if (ad) {
      ad.clickCount = (ad.clickCount || 0) + 1;
      this.advertisements.set(advertisementId, ad);
    }
  }

  async getProductStats(productId: number): Promise<{
    totalViews: number;
    averageRating: number;
    totalReviews: number;
  }> {
    const reviews = await this.getReviewsByProduct(productId);
    const totalReviews = reviews.length;
    const averageRating = totalReviews > 0 
      ? reviews.reduce((sum, review) => sum + review.rating, 0) / totalReviews 
      : 0;
    
    // Mock view count for demo
    const totalViews = Math.floor(Math.random() * 2000) + 500;
    
    return {
      totalViews,
      averageRating: Math.round(averageRating * 10) / 10,
      totalReviews,
    };
  }

  async syncProductWithRetailer(productId: number): Promise<Product | null> {
    const product = await this.getProduct(productId);
    if (!product || !product.retailerId || !product.retailerName) {
      return null;
    }

    const updatedData = await retailerManager.syncProductData(product.retailerName, product.retailerId);
    if (!updatedData) return product;

    // Update product with fresh retailer data
    const updatedProduct: Product = {
      ...product,
      price: updatedData.price.toString(),
      availability: updatedData.availability,
      lastSynced: new Date()
    };

    this.products.set(productId, updatedProduct);
    return updatedProduct;
  }

  async searchRetailerProducts(query: string, retailer?: string): Promise<Product[]> {
    try {
      if (retailer) {
        const api = retailerManager.getAPI(retailer);
        if (!api) return [];
        
        const retailerProducts = await api.searchProducts(query);
        return retailerProducts.map(rp => {
          const converted = retailerManager.convertToInternalProduct(rp, retailer);
          return {
            id: 0, // Temporary ID for search results
            ...converted,
            createdAt: new Date()
          } as Product;
        });
      } else {
        const allResults = await retailerManager.searchAllRetailers(query);
        const products: Product[] = [];
        
        allResults.forEach(({ retailer, products: retailerProducts }) => {
          retailerProducts.forEach(rp => {
            const converted = retailerManager.convertToInternalProduct(rp, retailer);
            products.push({
              id: 0, // Temporary ID for search results
              ...converted,
              createdAt: new Date()
            } as Product);
          });
        });
        
        return products;
      }
    } catch (error) {
      console.error("Error searching retailer products:", error);
      return [];
    }
  }

  async importProductFromRetailer(retailerName: string, retailerId: string): Promise<Product> {
    const retailerProduct = await retailerManager.syncProductData(retailerName, retailerId);
    if (!retailerProduct) {
      throw new Error(`Product not found: ${retailerName}:${retailerId}`);
    }

    const convertedProduct = retailerManager.convertToInternalProduct(retailerProduct, retailerName);
    // Ensure all required fields are present
    const productToCreate = {
      name: convertedProduct.name!,
      brand: convertedProduct.brand!,
      category: convertedProduct.category!,
      qrCode: convertedProduct.qrCode!,
      videoUrl: convertedProduct.videoUrl!,
      videoDuration: convertedProduct.videoDuration,
      thumbnailUrl: convertedProduct.thumbnailUrl,
      retailerId: convertedProduct.retailerId,
      retailerName: convertedProduct.retailerName,
      price: convertedProduct.price,
      currency: convertedProduct.currency,
      availability: convertedProduct.availability,
      retailerUrl: convertedProduct.retailerUrl,
      lastSynced: convertedProduct.lastSynced
    };
    return await this.createProduct(productToCreate);
  }

  // Manufacturer Partnership operations
  async getManufacturerPartner(id: number): Promise<ManufacturerPartner | undefined> {
    return this.manufacturerPartners.get(id);
  }

  async getManufacturerPartnerByEmail(email: string): Promise<ManufacturerPartner | undefined> {
    for (const partner of this.manufacturerPartners.values()) {
      if (partner.contactEmail === email) {
        return partner;
      }
    }
    return undefined;
  }

  async getAllManufacturerPartners(): Promise<ManufacturerPartner[]> {
    return Array.from(this.manufacturerPartners.values());
  }

  async getPartnersByStatus(status: string): Promise<ManufacturerPartner[]> {
    return Array.from(this.manufacturerPartners.values()).filter(p => p.partnershipStatus === status);
  }

  async createManufacturerPartner(partner: InsertManufacturerPartner): Promise<ManufacturerPartner> {
    const newPartner: ManufacturerPartner = {
      ...partner,
      id: this.currentPartnershipId++,
      applicationDate: new Date(),
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    
    this.manufacturerPartners.set(newPartner.id, newPartner);
    return newPartner;
  }

  async updateManufacturerPartner(id: number, updates: Partial<ManufacturerPartner>): Promise<ManufacturerPartner | undefined> {
    const partner = this.manufacturerPartners.get(id);
    if (!partner) return undefined;

    const updatedPartner: ManufacturerPartner = {
      ...partner,
      ...updates,
      updatedAt: new Date(),
    };

    this.manufacturerPartners.set(id, updatedPartner);
    return updatedPartner;
  }

  // Partnership Application operations
  async getPartnershipApplication(id: number): Promise<PartnershipApplication | undefined> {
    return this.partnershipApplications.get(id);
  }

  async getApplicationsByManufacturer(manufacturerId: number): Promise<PartnershipApplication[]> {
    return Array.from(this.partnershipApplications.values()).filter(a => a.manufacturerId === manufacturerId);
  }

  async getApplicationsByRetailer(retailerName: string): Promise<PartnershipApplication[]> {
    return Array.from(this.partnershipApplications.values()).filter(a => a.retailerName === retailerName);
  }

  async getAllPartnershipApplications(): Promise<PartnershipApplication[]> {
    return Array.from(this.partnershipApplications.values());
  }

  async createPartnershipApplication(application: InsertPartnershipApplication): Promise<PartnershipApplication> {
    const newApplication: PartnershipApplication = {
      ...application,
      id: this.currentApplicationId++,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    
    this.partnershipApplications.set(newApplication.id, newApplication);
    return newApplication;
  }

  async updatePartnershipApplication(id: number, updates: Partial<PartnershipApplication>): Promise<PartnershipApplication | undefined> {
    const application = this.partnershipApplications.get(id);
    if (!application) return undefined;

    const updatedApplication: PartnershipApplication = {
      ...application,
      ...updates,
      updatedAt: new Date(),
    };

    this.partnershipApplications.set(id, updatedApplication);
    return updatedApplication;
  }

  // Partnership Document operations
  async getPartnershipDocument(id: number): Promise<PartnershipDocument | undefined> {
    return this.partnershipDocuments.get(id);
  }

  async getDocumentsByManufacturer(manufacturerId: number): Promise<PartnershipDocument[]> {
    return Array.from(this.partnershipDocuments.values()).filter(d => d.manufacturerId === manufacturerId);
  }

  async getDocumentsByType(manufacturerId: number, documentType: string): Promise<PartnershipDocument[]> {
    return Array.from(this.partnershipDocuments.values()).filter(d => 
      d.manufacturerId === manufacturerId && d.documentType === documentType
    );
  }

  async createPartnershipDocument(document: InsertPartnershipDocument): Promise<PartnershipDocument> {
    const newDocument: PartnershipDocument = {
      ...document,
      id: this.currentDocumentId++,
      uploadDate: new Date(),
    };
    
    this.partnershipDocuments.set(newDocument.id, newDocument);
    return newDocument;
  }

  async updateDocumentVerification(id: number, status: string, verifiedBy: number, notes?: string): Promise<PartnershipDocument | undefined> {
    const document = this.partnershipDocuments.get(id);
    if (!document) return undefined;

    const updatedDocument: PartnershipDocument = {
      ...document,
      verificationStatus: status,
      verifiedBy,
      verificationDate: new Date(),
      notes: notes || document.notes,
    };

    this.partnershipDocuments.set(id, updatedDocument);
    return updatedDocument;
  }
}

export const storage = new MemStorage();
