import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { Request, Response, NextFunction } from 'express';
import { storage } from './storage';

// Extend Express Request interface to include our user type
declare global {
  namespace Express {
    interface User {
      id?: string;
      username?: string;
      email?: string;
      role?: string;
      isActive?: boolean;
      authProvider?: string;
      claims?: any; // For Replit Auth
    }
  }
}

export interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    username?: string;
    email: string;
    role: string;
    isActive: boolean;
    authProvider: string;
  };
}

const JWT_SECRET = process.env.JWT_SECRET || 'your-super-secret-key-change-in-production';
const JWT_EXPIRES_IN = '7d'; // Extended to 7 days for better user experience

// Hash password
export const hashPassword = async (password: string): Promise<string> => {
  const saltRounds = 12;
  return bcrypt.hash(password, saltRounds);
};

// Verify password
export const verifyPassword = async (password: string, hash: string): Promise<boolean> => {
  return bcrypt.compare(password, hash);
};

// Generate JWT token
export const generateToken = (user: { id: string; username?: string; email: string; role: string; authProvider: string }): string => {
  return jwt.sign(
    {
      id: user.id,
      username: user.username,
      email: user.email,
      role: user.role,
      authProvider: user.authProvider,
    },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN }
  );
};

// Verify JWT token
export const verifyToken = (token: string): any => {
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch (error) {
    return null;
  }
};

// Unified authentication middleware supporting JWT, Replit Auth, and local sessions
export const isAuthenticated = async (req: any, res: Response, next: NextFunction) => {
  try {
    let userId = null;
    
    // Method 1: Try JWT authentication first
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.substring(7);
      const decoded = verifyToken(token);
      if (decoded) {
        userId = decoded.id;
        console.log('🔐 JWT authentication successful for user:', userId);
      }
    }
    
    // Method 2: Check for Replit Auth session
    if (!userId && req.user && req.user.claims) {
      userId = req.user.claims.sub;
      console.log('🔐 Replit Auth session found for user:', userId);
    }
    
    // Method 3: Fall back to simple session authentication
    if (!userId && req.session && req.session.userId) {
      userId = req.session.userId;
      console.log('🔐 Session authentication successful for user:', userId);
    }
    
    if (!userId) {
      console.log('❌ No authentication found (no JWT, Replit session, or local session)');
      return res.status(401).json({ message: 'Authentication required' });
    }

    // Get user from database to ensure they exist, are active, and get their role
    const user = await storage.getUser(userId);
    if (!user || !user.isActive) {
      console.log('❌ User not found or inactive:', userId);
      return res.status(401).json({ message: 'Authentication required' });
    }

    console.log('✅ Authentication successful for:', user.email, 'Role:', user.role);

    // Attach user data to request for use by other middleware
    req.user = {
      id: user.id,
      username: user.username || undefined,
      email: user.email || '',
      role: user.role,
      isActive: user.isActive,
      authProvider: user.authProvider,
    };

    next();
  } catch (error) {
    console.error('Authentication middleware error:', error);
    return res.status(500).json({ message: 'Authentication failed' });
  }
};

// Legacy authenticate function - now just calls isAuthenticated
export const authenticate = isAuthenticated;

// Authorization middleware compatible with Express types
export const authorize = (roles: string[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ message: 'Authentication required' });
    }

    if (!roles.includes(req.user.role || '')) {
      return res.status(403).json({ message: 'Insufficient permissions' });
    }

    next();
  };
};

// Optional authentication (for endpoints that can work with or without auth)
export const optionalAuthenticate = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.substring(7);
      const decoded = verifyToken(token);
      
      if (decoded) {
        const user = await storage.getUser(decoded.id);
        if (user && user.isActive) {
          req.user = {
            id: user.id,
            username: user.username || undefined,
            email: user.email || '',
            role: user.role,
            isActive: user.isActive,
            authProvider: user.authProvider,
          };
        }
      }
    }
    next();
  } catch (error) {
    // Continue without authentication if optional
    next();
  }
};

// User roles
export const USER_ROLES = {
  USER: 'user',
  EMPLOYEE: 'employee',
  BUSINESS: 'business', // Changed from manufacturer to business
  MANUFACTURER: 'business', // Legacy alias for backward compatibility
  SPONSOR: 'sponsor',
  ADMIN: 'admin',
  SUPER_ADMIN: 'super-admin',
} as const;

// Role hierarchy for permission checking
export const hasPermission = (userRole: string, requiredRole: string): boolean => {
  const roleHierarchy = {
    [USER_ROLES.USER]: 1,
    [USER_ROLES.EMPLOYEE]: 2,
    [USER_ROLES.BUSINESS]: 3,
    [USER_ROLES.SPONSOR]: 4,
    [USER_ROLES.ADMIN]: 5,
    [USER_ROLES.SUPER_ADMIN]: 6,
  };
  // Handle legacy alias
  if (userRole === USER_ROLES.MANUFACTURER) {
    userRole = USER_ROLES.BUSINESS;
  }
  if (requiredRole === USER_ROLES.MANUFACTURER) {
    requiredRole = USER_ROLES.BUSINESS;
  }

  return (roleHierarchy[userRole as keyof typeof roleHierarchy] || 0) >= 
         (roleHierarchy[requiredRole as keyof typeof roleHierarchy] || 0);
};