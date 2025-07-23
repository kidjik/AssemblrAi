import type { Express } from "express";
import express from "express";
import { createServer, type Server } from "http";
import multer from "multer";
import path from "path";
import fs from "fs/promises";
import { storage } from "./storage";
import { 
  insertProductSchema, 
  insertReviewSchema, 
  insertSponsorSchema, 
  insertAdvertisementSchema,
  registerSchema,
  loginSchema 
} from "@shared/schema";
import { z } from "zod";
import { 
  authenticate, 
  authorize, 
  optionalAuthenticate, 
  generateToken, 
  hashPassword, 
  verifyPassword,
  USER_ROLES,
  type AuthenticatedRequest 
} from "./auth";

// Configure multer for video uploads
const uploadDir = 'uploads/videos';
const storage_disk = multer.diskStorage({
  destination: async (req, file, cb) => {
    try {
      await fs.mkdir(uploadDir, { recursive: true });
      cb(null, uploadDir);
    } catch (error) {
      cb(error as Error, uploadDir);
    }
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage: storage_disk,
  limits: {
    fileSize: 100 * 1024 * 1024, // 100MB limit
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('video/')) {
      cb(null, true);
    } else {
      cb(new Error('Only video files are allowed'));
    }
  }
});

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Video upload endpoint
  app.post("/api/upload-video", (req, res) => {
    console.log('Upload endpoint hit, setting up multer middleware...');
    
    upload.single('video')(req, res, (err) => {
      try {
        if (err) {
          console.error('Multer error:', err.message);
          return res.status(400).json({ error: err.message });
        }
        
        console.log('File received:', req.file ? req.file.filename : 'No file');
        
        if (!req.file) {
          return res.status(400).json({ error: 'No video file provided' });
        }

        // Create a deployment-friendly video URL
        const videoUrl = `/uploads/videos/${req.file.filename}`;
        
        console.log('File upload successful:', videoUrl);
        
        // In deployment, we recommend uploading to cloud storage (S3, Cloudinary, etc.)
        // For demo purposes, we'll use local storage with proper serving
        res.json({ 
          message: 'Video uploaded successfully',
          videoUrl,
          filename: req.file.filename,
          size: req.file.size,
          deploymentNote: 'Note: Uploaded videos may not persist in deployed environment. Consider using YouTube links for permanent videos.',
          recommendation: 'For production, use cloud storage (AWS S3, Cloudinary) for video hosting'
        });
      } catch (error) {
        console.error('Video upload error:', error);
        res.status(500).json({ error: 'Failed to upload video' });
      }
    });
  });

  // Serve uploaded videos with proper headers for deployment
  app.use('/uploads', express.static('uploads', {
    setHeaders: (res, path) => {
      if (path.endsWith('.mp4') || path.endsWith('.webm') || path.endsWith('.avi')) {
        res.setHeader('Content-Type', 'video/mp4');
        res.setHeader('Accept-Ranges', 'bytes');
      }
    }
  }));
  
  // Authentication routes
  app.post("/api/auth/register", async (req, res) => {
    try {
      const validatedData = registerSchema.parse(req.body);
      
      // Check if user already exists
      const existingUser = await storage.getUserByEmail(validatedData.email);
      if (existingUser) {
        return res.status(409).json({ message: "User already exists" });
      }

      const existingUsername = await storage.getUserByUsername(validatedData.username);
      if (existingUsername) {
        return res.status(409).json({ message: "Username already taken" });
      }

      // Hash password
      const passwordHash = await hashPassword(validatedData.password);
      
      // Create user
      const user = await storage.createUser({
        username: validatedData.username,
        email: validatedData.email,
        passwordHash,
        role: validatedData.role,
      });

      // Generate token
      const token = generateToken(user);

      // Return user without password hash
      const { passwordHash: _, ...userWithoutPassword } = user;
      
      res.status(201).json({
        message: "User created successfully",
        user: userWithoutPassword,
        token,
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ 
          message: "Invalid registration data", 
          errors: error.errors 
        });
      }
      console.error("Registration error:", error);
      res.status(500).json({ message: "Registration failed" });
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    try {
      const validatedData = loginSchema.parse(req.body);
      
      // Find user by email
      const user = await storage.getUserByEmail(validatedData.email);
      if (!user || !user.isActive) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      // Verify password
      const isValidPassword = await verifyPassword(validatedData.password, user.passwordHash);
      if (!isValidPassword) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      // Update last login
      await storage.updateUser(user.id, { lastLoginAt: new Date() });

      // Generate token
      const token = generateToken(user);

      // Return user without password hash
      const { passwordHash: _, ...userWithoutPassword } = user;
      
      res.json({
        message: "Login successful",
        user: userWithoutPassword,
        token,
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ 
          message: "Invalid login data", 
          errors: error.errors 
        });
      }
      console.error("Login error:", error);
      res.status(500).json({ message: "Login failed" });
    }
  });

  app.get("/api/auth/me", authenticate, async (req: AuthenticatedRequest, res) => {
    try {
      const user = await storage.getUser(req.user!.id);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      
      const { passwordHash: _, ...userWithoutPassword } = user;
      res.json(userWithoutPassword);
    } catch (error) {
      console.error("Get user error:", error);
      res.status(500).json({ message: "Failed to get user data" });
    }
  });

  app.post("/api/auth/logout", authenticate, async (req, res) => {
    // In a real implementation, you'd invalidate the token server-side
    // For JWT, client-side deletion is sufficient for basic security
    res.json({ message: "Logout successful" });
  });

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

  // Temporarily allow product creation without authentication for demo purposes
  app.post("/api/products", async (req, res) => {
    try {
      const validatedData = insertProductSchema.parse(req.body);
      const product = await storage.createProduct(validatedData);
      console.log("Product created successfully:", product.name);
      res.status(201).json(product);
    } catch (error) {
      if (error instanceof z.ZodError) {
        console.error("Validation error:", error.errors);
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

  app.post("/api/reviews", authenticate, async (req: AuthenticatedRequest, res) => {
    try {
      const validatedData = insertReviewSchema.parse(req.body);
      // Associate review with authenticated user
      const reviewData = {
        ...validatedData,
        userId: req.user!.id
      };
      const review = await storage.createReview(reviewData);
      res.status(201).json(review);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid review data", errors: error.errors });
      }
      console.error("Error creating review:", error);
      res.status(500).json({ message: "Internal server error" });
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

  app.post("/api/sponsors", 
    authenticate, 
    authorize([USER_ROLES.ADMIN]), 
    async (req: AuthenticatedRequest, res) => {
      try {
        const validatedData = insertSponsorSchema.parse(req.body);
        const sponsor = await storage.createSponsor(validatedData);
        res.status(201).json(sponsor);
      } catch (error) {
        if (error instanceof z.ZodError) {
          return res.status(400).json({ message: "Invalid sponsor data", errors: error.errors });
        }
        console.error("Error creating sponsor:", error);
        res.status(500).json({ message: "Internal server error" });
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

  app.post("/api/advertisements", 
    authenticate, 
    authorize([USER_ROLES.SPONSOR, USER_ROLES.ADMIN]), 
    async (req: AuthenticatedRequest, res) => {
      try {
        const validatedData = insertAdvertisementSchema.parse(req.body);
        const advertisement = await storage.createAdvertisement(validatedData);
        res.status(201).json(advertisement);
      } catch (error) {
        if (error instanceof z.ZodError) {
          return res.status(400).json({ message: "Invalid advertisement data", errors: error.errors });
        }
        console.error("Error creating advertisement:", error);
        res.status(500).json({ message: "Internal server error" });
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

  // Manufacturer Partnership routes (Protected)
  app.get('/api/manufacturer-partners', 
    authenticate, 
    authorize([USER_ROLES.ADMIN, USER_ROLES.MANUFACTURER, USER_ROLES.SPONSOR]), 
    async (req: AuthenticatedRequest, res) => {
    try {
      const { status } = req.query;
      let partners;
      
      if (status) {
        partners = await storage.getPartnersByStatus(status as string);
      } else {
        partners = await storage.getAllManufacturerPartners();
      }
      
      res.json(partners);
    } catch (error) {
      console.error('Error fetching manufacturer partners:', error);
      res.status(500).json({ message: 'Failed to fetch manufacturer partners' });
    }
  });

  app.post('/api/manufacturer-partners', 
    authenticate, 
    authorize([USER_ROLES.ADMIN, USER_ROLES.MANUFACTURER, USER_ROLES.SPONSOR]), 
    async (req: AuthenticatedRequest, res) => {
    try {
      const partner = await storage.createManufacturerPartner(req.body);
      res.json(partner);
    } catch (error) {
      console.error('Error creating manufacturer partner:', error);
      res.status(500).json({ message: 'Failed to create manufacturer partner' });
    }
  });

  app.get('/api/manufacturer-partners/:id', 
    authenticate, 
    authorize([USER_ROLES.ADMIN, USER_ROLES.MANUFACTURER, USER_ROLES.SPONSOR]), 
    async (req: AuthenticatedRequest, res) => {
    try {
      const id = parseInt(req.params.id);
      const partner = await storage.getManufacturerPartner(id);
      
      if (!partner) {
        return res.status(404).json({ message: 'Manufacturer partner not found' });
      }
      
      res.json(partner);
    } catch (error) {
      console.error('Error fetching manufacturer partner:', error);
      res.status(500).json({ message: 'Failed to fetch manufacturer partner' });
    }
  });

  app.patch('/api/manufacturer-partners/:id', 
    authenticate, 
    authorize([USER_ROLES.ADMIN, USER_ROLES.MANUFACTURER, USER_ROLES.SPONSOR]), 
    async (req: AuthenticatedRequest, res) => {
    try {
      const id = parseInt(req.params.id);
      const partner = await storage.updateManufacturerPartner(id, req.body);
      
      if (!partner) {
        return res.status(404).json({ message: 'Manufacturer partner not found' });
      }
      
      res.json(partner);
    } catch (error) {
      console.error('Error updating manufacturer partner:', error);
      res.status(500).json({ message: 'Failed to update manufacturer partner' });
    }
  });

  // Partnership Application routes
  app.get('/api/partnership-applications', 
    authenticate, 
    authorize([USER_ROLES.ADMIN, USER_ROLES.MANUFACTURER, USER_ROLES.SPONSOR]), 
    async (req: AuthenticatedRequest, res) => {
    try {
      const { manufacturerId, retailerName } = req.query;
      let applications;
      
      if (manufacturerId) {
        applications = await storage.getApplicationsByManufacturer(parseInt(manufacturerId as string));
      } else if (retailerName) {
        applications = await storage.getApplicationsByRetailer(retailerName as string);
      } else {
        applications = await storage.getAllPartnershipApplications();
      }
      
      res.json(applications);
    } catch (error) {
      console.error('Error fetching partnership applications:', error);
      res.status(500).json({ message: 'Failed to fetch partnership applications' });
    }
  });

  app.post('/api/partnership-applications', 
    authenticate, 
    authorize([USER_ROLES.ADMIN, USER_ROLES.MANUFACTURER, USER_ROLES.SPONSOR]), 
    async (req: AuthenticatedRequest, res) => {
    try {
      const application = await storage.createPartnershipApplication(req.body);
      res.json(application);
    } catch (error) {
      console.error('Error creating partnership application:', error);
      res.status(500).json({ message: 'Failed to create partnership application' });
    }
  });

  app.patch('/api/partnership-applications/:id', 
    authenticate, 
    authorize([USER_ROLES.ADMIN, USER_ROLES.MANUFACTURER, USER_ROLES.SPONSOR]), 
    async (req: AuthenticatedRequest, res) => {
    try {
      const id = parseInt(req.params.id);
      const application = await storage.updatePartnershipApplication(id, req.body);
      
      if (!application) {
        return res.status(404).json({ message: 'Partnership application not found' });
      }
      
      res.json(application);
    } catch (error) {
      console.error('Error updating partnership application:', error);
      res.status(500).json({ message: 'Failed to update partnership application' });
    }
  });

  // Partnership Document routes
  app.get('/api/partnership-documents', 
    authenticate, 
    authorize([USER_ROLES.ADMIN, USER_ROLES.MANUFACTURER, USER_ROLES.SPONSOR]), 
    async (req: AuthenticatedRequest, res) => {
    try {
      const { manufacturerId, documentType } = req.query;
      let documents;
      
      if (manufacturerId && documentType) {
        documents = await storage.getDocumentsByType(parseInt(manufacturerId as string), documentType as string);
      } else if (manufacturerId) {
        documents = await storage.getDocumentsByManufacturer(parseInt(manufacturerId as string));
      } else {
        return res.status(400).json({ message: 'manufacturerId is required' });
      }
      
      res.json(documents);
    } catch (error) {
      console.error('Error fetching partnership documents:', error);
      res.status(500).json({ message: 'Failed to fetch partnership documents' });
    }
  });

  app.post('/api/partnership-documents', 
    authenticate, 
    authorize([USER_ROLES.ADMIN, USER_ROLES.MANUFACTURER, USER_ROLES.SPONSOR]), 
    async (req: AuthenticatedRequest, res) => {
    try {
      const document = await storage.createPartnershipDocument(req.body);
      res.json(document);
    } catch (error) {
      console.error('Error creating partnership document:', error);
      res.status(500).json({ message: 'Failed to create partnership document' });
    }
  });

  app.patch('/api/partnership-documents/:id/verify', 
    authenticate, 
    authorize([USER_ROLES.ADMIN]), 
    async (req: AuthenticatedRequest, res) => {
    try {
      const id = parseInt(req.params.id);
      const { status, verifiedBy, notes } = req.body;
      
      const document = await storage.updateDocumentVerification(id, status, verifiedBy, notes);
      
      if (!document) {
        return res.status(404).json({ message: 'Partnership document not found' });
      }
      
      res.json(document);
    } catch (error) {
      console.error('Error verifying partnership document:', error);
      res.status(500).json({ message: 'Failed to verify partnership document' });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
