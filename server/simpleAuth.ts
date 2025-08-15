import type { Express, RequestHandler } from "express";
import session from "express-session";
import MemoryStore from "memorystore";
import { storage } from "./storage";

export function setupSimpleAuth(app: Express) {
  const sessionTtl = 7 * 24 * 60 * 60 * 1000; // 1 week
  
  // Use memory store for development reliability
  const MemStore = MemoryStore(session);
  const sessionStore = new MemStore({
    checkPeriod: 86400000 // prune expired entries every 24h
  });
  
  app.use(session({
    secret: process.env.SESSION_SECRET!,
    store: sessionStore,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: false, // Set to false for development (localhost)
      maxAge: sessionTtl,
    },
  }));

  // Simple login endpoint
  app.post('/api/auth/simple-login', async (req: any, res) => {
    try {
      const { email } = req.body;
      if (!email) {
        return res.status(400).json({ error: 'Email is required' });
      }

      // Find or create user
      let user = await storage.getUserByEmail(email);
      if (!user) {
        user = await storage.upsertUser({
          id: `user_${Date.now()}`,
          email: email,
          firstName: email.split('@')[0],
          lastName: null,
          profileImageUrl: null,
        });
      }

      // Set session
      req.session.userId = user.id;
      req.session.save((err: any) => {
        if (err) {
          console.error('Session save error:', err);
          return res.status(500).json({ error: 'Session save failed' });
        }
        res.json({ success: true, user });
      });
    } catch (error) {
      console.error('Login error:', error);
      res.status(500).json({ error: 'Login failed' });
    }
  });

  // Get current user - support both session and JWT auth
  app.get('/api/auth/user', async (req: any, res) => {
    try {
      let userId = null;
      
      // Try JWT authentication first
      const authHeader = req.headers.authorization;
      if (authHeader && authHeader.startsWith('Bearer ')) {
        const token = authHeader.substring(7);
        try {
          const jwt = await import('jsonwebtoken');
          const JWT_SECRET = process.env.JWT_SECRET || 'your-super-secret-key-change-in-production';
          const decoded = jwt.verify(token, JWT_SECRET) as any;
          userId = decoded.id;
          console.log('✅ JWT authentication successful for user:', userId);
        } catch (jwtError: any) {
          console.log('❌ JWT verification failed:', jwtError?.message || 'Invalid token');
          // Fall back to session auth
        }
      }
      
      // Fall back to session authentication
      if (!userId && req.session.userId) {
        userId = req.session.userId;
        console.log('✅ Session authentication successful for user:', userId);
      }
      
      if (!userId) {
        console.log('❌ No authentication found (no JWT or session)');
        return res.status(401).json({ message: 'Unauthorized' });
      }

      const user = await storage.getUser(userId);
      if (!user || !user.isActive) {
        if (req.session.userId) {
          req.session.destroy(() => {});
        }
        console.log('❌ User not found or inactive:', userId);
        return res.status(401).json({ message: 'Unauthorized' });
      }

      console.log('✅ User authentication successful:', user.email);
      res.json({
        id: user.id,
        email: user.email,
        username: user.username,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        authProvider: user.authProvider,
        isActive: user.isActive
      });
    } catch (error) {
      console.error('Get user error:', error);
      res.status(500).json({ error: 'Failed to get user' });
    }
  });

  // Logout endpoint
  app.post('/api/auth/logout', (req: any, res) => {
    req.session.destroy((err: any) => {
      if (err) {
        return res.status(500).json({ error: 'Logout failed' });
      }
      res.json({ success: true });
    });
  });
}

export const requireAuth: RequestHandler = async (req: any, res, next) => {
  if (!req.session.userId) {
    return res.status(401).json({ error: 'Authentication required' });
  }
  next();
};