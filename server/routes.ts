import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertProductSchema, insertReviewSchema, insertSponsorSchema, insertAdvertisementSchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Product routes
  app.get("/api/products", async (req, res) => {
    try {
      const { category } = req.query;
      let products;
      
      if (category && typeof category === 'string') {
        products = await storage.getProductsByCategory(category);
      } else {
        products = await storage.getAllProducts();
      }
      
      res.json(products);
    } catch (error) {
      console.error("Error fetching products:", error);
      res.status(500).json({ message: "Failed to fetch products" });
    }
  });

  app.get("/api/products/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const product = await storage.getProduct(id);
      
      if (!product) {
        return res.status(404).json({ message: "Product not found" });
      }
      
      res.json(product);
    } catch (error) {
      console.error("Error fetching product:", error);
      res.status(500).json({ message: "Failed to fetch product" });
    }
  });

  app.get("/api/products/qr/:qrCode", async (req, res) => {
    try {
      const { qrCode } = req.params;
      const product = await storage.getProductByQrCode(qrCode);
      
      if (!product) {
        return res.status(404).json({ message: "Product not found for QR code" });
      }
      
      res.json(product);
    } catch (error) {
      console.error("Error fetching product by QR code:", error);
      res.status(500).json({ message: "Failed to fetch product" });
    }
  });

  app.post("/api/products", async (req, res) => {
    try {
      const validatedData = insertProductSchema.parse(req.body);
      const product = await storage.createProduct(validatedData);
      res.status(201).json(product);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid product data", errors: error.errors });
      }
      console.error("Error creating product:", error);
      res.status(500).json({ message: "Failed to create product" });
    }
  });

  // Review routes
  app.get("/api/reviews", async (req, res) => {
    try {
      const { productId, recent } = req.query;
      let reviews;
      
      if (productId && typeof productId === 'string') {
        reviews = await storage.getReviewsByProduct(parseInt(productId));
      } else if (recent === 'true') {
        reviews = await storage.getRecentReviews(10);
      } else {
        reviews = await storage.getRecentReviews();
      }
      
      res.json(reviews);
    } catch (error) {
      console.error("Error fetching reviews:", error);
      res.status(500).json({ message: "Failed to fetch reviews" });
    }
  });

  app.post("/api/reviews", async (req, res) => {
    try {
      const validatedData = insertReviewSchema.parse(req.body);
      const review = await storage.createReview(validatedData);
      res.status(201).json(review);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid review data", errors: error.errors });
      }
      console.error("Error creating review:", error);
      res.status(500).json({ message: "Failed to create review" });
    }
  });

  // Analytics routes
  app.get("/api/products/:id/stats", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const stats = await storage.getProductStats(id);
      res.json(stats);
    } catch (error) {
      console.error("Error fetching product stats:", error);
      res.status(500).json({ message: "Failed to fetch product stats" });
    }
  });

  // Retailer integration routes
  app.get("/api/retailers/search", async (req, res) => {
    try {
      const { query, retailer } = req.query;
      if (!query || typeof query !== 'string') {
        return res.status(400).json({ message: "Query parameter is required" });
      }

      const products = await storage.searchRetailerProducts(
        query, 
        retailer as string
      );
      res.json(products);
    } catch (error) {
      console.error("Error searching retailer products:", error);
      res.status(500).json({ message: "Failed to search retailer products" });
    }
  });

  app.post("/api/retailers/import", async (req, res) => {
    try {
      const { retailerName, retailerId } = req.body;
      if (!retailerName || !retailerId) {
        return res.status(400).json({ 
          message: "retailerName and retailerId are required" 
        });
      }

      const product = await storage.importProductFromRetailer(retailerName, retailerId);
      res.status(201).json(product);
    } catch (error) {
      console.error("Error importing product from retailer:", error);
      res.status(500).json({ message: "Failed to import product from retailer" });
    }
  });

  app.post("/api/products/:id/sync", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const product = await storage.syncProductWithRetailer(id);
      if (!product) {
        return res.status(404).json({ message: "Product not found or not linked to retailer" });
      }
      res.json(product);
    } catch (error) {
      console.error("Error syncing product with retailer:", error);
      res.status(500).json({ message: "Failed to sync product with retailer" });
    }
  });

  app.get("/api/retailers", async (req, res) => {
    try {
      const retailers = [
        { id: "ikea", name: "IKEA", logo: "🛋️" },
        { id: "wayfair", name: "Wayfair", logo: "🏠" },
        { id: "homedepot", name: "Home Depot", logo: "🔨" }
      ];
      res.json(retailers);
    } catch (error) {
      console.error("Error fetching retailers:", error);
      res.status(500).json({ message: "Failed to fetch retailers" });
    }
  });

  // Sponsored content routes
  app.get("/api/sponsored-products", async (req, res) => {
    try {
      const products = await storage.getSponsoredProducts();
      res.json(products);
    } catch (error) {
      console.error("Error fetching sponsored products:", error);
      res.status(500).json({ message: "Failed to fetch sponsored products" });
    }
  });

  // Sponsor management routes
  app.get("/api/sponsors", async (req, res) => {
    try {
      const sponsors = await storage.getAllSponsors();
      res.json(sponsors);
    } catch (error) {
      console.error("Error fetching sponsors:", error);
      res.status(500).json({ message: "Failed to fetch sponsors" });
    }
  });

  app.post("/api/sponsors", async (req, res) => {
    try {
      const validatedData = insertSponsorSchema.parse(req.body);
      const sponsor = await storage.createSponsor(validatedData);
      res.status(201).json(sponsor);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid sponsor data", errors: error.errors });
      }
      console.error("Error creating sponsor:", error);
      res.status(500).json({ message: "Failed to create sponsor" });
    }
  });

  // Advertisement management routes
  app.get("/api/advertisements", async (req, res) => {
    try {
      const { active, productId } = req.query;
      let advertisements;
      
      if (active === 'true') {
        advertisements = await storage.getActiveAdvertisements();
      } else if (productId) {
        advertisements = await storage.getAdvertisementsByProduct(parseInt(productId as string));
      } else {
        // Return all advertisements (you might want to add this method to storage)
        advertisements = await storage.getActiveAdvertisements();
      }
      
      res.json(advertisements);
    } catch (error) {
      console.error("Error fetching advertisements:", error);
      res.status(500).json({ message: "Failed to fetch advertisements" });
    }
  });

  app.post("/api/advertisements", async (req, res) => {
    try {
      const validatedData = insertAdvertisementSchema.parse(req.body);
      const advertisement = await storage.createAdvertisement(validatedData);
      res.status(201).json(advertisement);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid advertisement data", errors: error.errors });
      }
      console.error("Error creating advertisement:", error);
      res.status(500).json({ message: "Failed to create advertisement" });
    }
  });

  // Track advertisement interactions
  app.post("/api/advertisements/:id/view", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      await storage.recordAdView(id);
      res.status(200).json({ message: "View recorded" });
    } catch (error) {
      console.error("Error recording ad view:", error);
      res.status(500).json({ message: "Failed to record view" });
    }
  });

  app.post("/api/advertisements/:id/click", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      await storage.recordAdClick(id);
      res.status(200).json({ message: "Click recorded" });
    } catch (error) {
      console.error("Error recording ad click:", error);
      res.status(500).json({ message: "Failed to record click" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
