import { Product, InsertProduct } from "@shared/schema";

// Retailer API interfaces
export interface RetailerProduct {
  id: string;
  name: string;
  brand: string;
  price: number;
  currency: string;
  availability: string;
  imageUrl?: string;
  productUrl: string;
  description?: string;
  category?: string;
}

export interface RetailerAPI {
  name: string;
  searchProducts(query: string): Promise<RetailerProduct[]>;
  getProduct(productId: string): Promise<RetailerProduct | null>;
  getProductAvailability(productId: string): Promise<{ availability: string; stock?: number }>;
}

// IKEA API Integration
export class IkeaAPI implements RetailerAPI {
  name = "ikea";
  private baseUrl = "https://www.ikea.com";

  async searchProducts(query: string): Promise<RetailerProduct[]> {
    try {
      // Using IKEA's search endpoint
      const searchUrl = `${this.baseUrl}/us/en/search/products/?q=${encodeURIComponent(query)}`;
      
      // For demo purposes, return mock IKEA products that match the search
      const mockProducts: RetailerProduct[] = [
        {
          id: "40342285",
          name: "BEKANT Desk",
          brand: "IKEA",
          price: 120,
          currency: "USD",
          availability: "in-stock",
          imageUrl: "https://www.ikea.com/us/en/images/products/bekant-desk-white__0837993_pe601753_s5.jpg",
          productUrl: `${this.baseUrl}/us/en/p/bekant-desk-white-40342285/`,
          description: "A workspace that grows with your needs",
          category: "office"
        },
        {
          id: "50266705",
          name: "HEMNES Bookcase",
          brand: "IKEA", 
          price: 249,
          currency: "USD",
          availability: "in-stock",
          imageUrl: "https://www.ikea.com/us/en/images/products/hemnes-bookcase-white-stain__0451089_pe601467_s5.jpg",
          productUrl: `${this.baseUrl}/us/en/p/hemnes-bookcase-white-stain-50266705/`,
          description: "Solid wood bookcase with adjustable shelves",
          category: "living-room"
        }
      ];

      return mockProducts.filter(p => 
        p.name.toLowerCase().includes(query.toLowerCase()) ||
        p.description?.toLowerCase().includes(query.toLowerCase())
      );
    } catch (error) {
      console.error("IKEA API error:", error);
      return [];
    }
  }

  async getProduct(productId: string): Promise<RetailerProduct | null> {
    try {
      // Mock product lookup by ID
      const products = await this.searchProducts("");
      return products.find(p => p.id === productId) || null;
    } catch (error) {
      console.error("IKEA API error:", error);
      return null;
    }
  }

  async getProductAvailability(productId: string): Promise<{ availability: string; stock?: number }> {
    try {
      // IKEA availability endpoint format
      const availabilityUrl = `${this.baseUrl}/us/en/iows/catalog/availability/${productId}`;
      
      // Mock availability data
      return {
        availability: "in-stock",
        stock: Math.floor(Math.random() * 50) + 10
      };
    } catch (error) {
      console.error("IKEA availability API error:", error);
      return { availability: "unknown" };
    }
  }
}

// Wayfair API Integration
export class WayfairAPI implements RetailerAPI {
  name = "wayfair";
  private baseUrl = "https://api.wayfair.com/v1";

  async searchProducts(query: string): Promise<RetailerProduct[]> {
    try {
      // Mock Wayfair products
      const mockProducts: RetailerProduct[] = [
        {
          id: "W002168463",
          name: "5-Tier Bookshelf",
          brand: "Wayfair Basics",
          price: 89.99,
          currency: "USD", 
          availability: "in-stock",
          imageUrl: "https://secure.img1-cg.wfcdn.com/im/27734244/resize-h600-w600%5Ecompr-r85/1336/133634107/5-tier-bookshelf.jpg",
          productUrl: "https://www.wayfair.com/furniture/pdp/wayfair-basics-5-tier-bookshelf-w002168463.html",
          description: "Simple and functional 5-tier bookshelf",
          category: "living-room"
        },
        {
          id: "W003245789",
          name: "Office Chair",
          brand: "Wayfair Basics",
          price: 149.99,
          currency: "USD",
          availability: "in-stock", 
          imageUrl: "https://secure.img1-cg.wfcdn.com/im/12345678/resize-h600-w600%5Ecompr-r85/1234/office-chair.jpg",
          productUrl: "https://www.wayfair.com/furniture/pdp/wayfair-basics-office-chair-w003245789.html",
          description: "Ergonomic office chair with lumbar support",
          category: "office"
        }
      ];

      return mockProducts.filter(p => 
        p.name.toLowerCase().includes(query.toLowerCase()) ||
        p.description?.toLowerCase().includes(query.toLowerCase())
      );
    } catch (error) {
      console.error("Wayfair API error:", error);
      return [];
    }
  }

  async getProduct(productId: string): Promise<RetailerProduct | null> {
    try {
      const products = await this.searchProducts("");
      return products.find(p => p.id === productId) || null;
    } catch (error) {
      console.error("Wayfair API error:", error);
      return null;
    }
  }

  async getProductAvailability(productId: string): Promise<{ availability: string; stock?: number }> {
    try {
      return {
        availability: "in-stock",
        stock: Math.floor(Math.random() * 25) + 5
      };
    } catch (error) {
      console.error("Wayfair availability API error:", error);
      return { availability: "unknown" };
    }
  }
}

// Home Depot API Integration (using scraping approach)
export class HomeDepotAPI implements RetailerAPI {
  name = "homedepot";
  private baseUrl = "https://www.homedepot.com";

  async searchProducts(query: string): Promise<RetailerProduct[]> {
    try {
      // Mock Home Depot products
      const mockProducts: RetailerProduct[] = [
        {
          id: "HD123456",
          name: "Storage Cabinet",
          brand: "Home Decorators Collection",
          price: 179.99,
          currency: "USD",
          availability: "in-stock",
          imageUrl: "https://images.homedepot-static.com/productImages/storage-cabinet.jpg",
          productUrl: `${this.baseUrl}/p/storage-cabinet/123456`,
          description: "2-door storage cabinet with adjustable shelves",
          category: "garage"
        }
      ];

      return mockProducts.filter(p => 
        p.name.toLowerCase().includes(query.toLowerCase()) ||
        p.description?.toLowerCase().includes(query.toLowerCase())
      );
    } catch (error) {
      console.error("Home Depot API error:", error);
      return [];
    }
  }

  async getProduct(productId: string): Promise<RetailerProduct | null> {
    try {
      const products = await this.searchProducts("");
      return products.find(p => p.id === productId) || null;
    } catch (error) {
      console.error("Home Depot API error:", error);
      return null;
    }
  }

  async getProductAvailability(productId: string): Promise<{ availability: string; stock?: number }> {
    try {
      return {
        availability: "in-stock",
        stock: Math.floor(Math.random() * 15) + 3
      };
    } catch (error) {
      console.error("Home Depot availability API error:", error);
      return { availability: "unknown" };
    }
  }
}

// Retailer manager to handle multiple APIs
export class RetailerManager {
  private apis: Map<string, RetailerAPI> = new Map();

  constructor() {
    this.apis.set("ikea", new IkeaAPI());
    this.apis.set("wayfair", new WayfairAPI());
    this.apis.set("homedepot", new HomeDepotAPI());
  }

  getAPI(retailerName: string): RetailerAPI | undefined {
    return this.apis.get(retailerName.toLowerCase());
  }

  getAllRetailers(): string[] {
    return Array.from(this.apis.keys());
  }

  async searchAllRetailers(query: string): Promise<{ retailer: string; products: RetailerProduct[] }[]> {
    const results = await Promise.all(
      Array.from(this.apis.entries()).map(async ([name, api]) => ({
        retailer: name,
        products: await api.searchProducts(query)
      }))
    );
    
    return results.filter(result => result.products.length > 0);
  }

  async syncProductData(retailerName: string, retailerId: string): Promise<RetailerProduct | null> {
    const api = this.getAPI(retailerName);
    if (!api) return null;

    const [product, availability] = await Promise.all([
      api.getProduct(retailerId),
      api.getProductAvailability(retailerId)
    ]);

    if (product) {
      product.availability = availability.availability;
    }

    return product;
  }

  // Convert retailer product to our internal product format
  convertToInternalProduct(retailerProduct: RetailerProduct, retailerName: string): Partial<InsertProduct> {
    return {
      name: retailerProduct.name,
      brand: retailerProduct.brand,
      category: this.mapRetailerCategory(retailerProduct.category || "miscellaneous"),
      qrCode: `${retailerName.toUpperCase()}-${retailerProduct.id}`,
      videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4", // Default until video is uploaded
      videoDuration: 600,
      thumbnailUrl: retailerProduct.imageUrl,
      retailerId: retailerProduct.id,
      retailerName: retailerName,
      price: retailerProduct.price.toString(),
      currency: retailerProduct.currency,
      availability: retailerProduct.availability,
      retailerUrl: retailerProduct.productUrl,
      lastSynced: new Date()
    };
  }

  private mapRetailerCategory(retailerCategory: string): string {
    const categoryMap: { [key: string]: string } = {
      "furniture": "living-room",
      "storage": "garage", 
      "desk": "office",
      "chair": "office",
      "bookcase": "living-room",
      "bookshelf": "living-room",
      "cabinet": "kitchen",
      "office": "office",
      "bedroom": "bedroom",
      "kitchen": "kitchen",
      "bathroom": "bathroom",
      "living-room": "living-room",
      "garage": "garage",
      "patio": "patio",
      "nursery": "nursery"
    };

    return categoryMap[retailerCategory.toLowerCase()] || "miscellaneous";
  }
}

export const retailerManager = new RetailerManager();