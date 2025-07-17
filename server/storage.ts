import { users, products, reviews, type User, type InsertUser, type Product, type InsertProduct, type Review, type InsertReview } from "@shared/schema";
import { retailerManager } from "./integrations/retailer-apis";

export interface IStorage {
  // User operations
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Product operations
  getProduct(id: number): Promise<Product | undefined>;
  getProductByQrCode(qrCode: string): Promise<Product | undefined>;
  getProductsByCategory(category: string): Promise<Product[]>;
  getAllProducts(): Promise<Product[]>;
  createProduct(product: InsertProduct): Promise<Product>;
  
  // Review operations
  getReview(id: number): Promise<Review | undefined>;
  getReviewsByProduct(productId: number): Promise<Review[]>;
  getRecentReviews(limit?: number): Promise<Review[]>;
  createReview(review: InsertReview): Promise<Review>;
  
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
}

export class MemStorage implements IStorage {
  private users: Map<number, User>;
  private products: Map<number, Product>;
  private reviews: Map<number, Review>;
  private currentUserId: number;
  private currentProductId: number;
  private currentReviewId: number;

  constructor() {
    this.users = new Map();
    this.products = new Map();
    this.reviews = new Map();
    this.currentUserId = 1;
    this.currentProductId = 1;
    this.currentReviewId = 1;
    
    // Initialize with some sample data
    this.initSampleData();
  }

  private initSampleData() {
    // Sample products with retailer integration
    const sampleProducts: Product[] = [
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
        createdAt: new Date(),
      }
    ];

    sampleProducts.forEach(product => {
      this.products.set(product.id, product);
      this.currentProductId = Math.max(this.currentProductId, product.id + 1);
    });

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
  }

  async getUser(id: number): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.username === username);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = this.currentUserId++;
    const user: User = { ...insertUser, id, createdAt: new Date() };
    this.users.set(id, user);
    return user;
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
      lastSynced: insertProduct.lastSynced ?? null
    };
    this.products.set(id, product);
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
}

export const storage = new MemStorage();
