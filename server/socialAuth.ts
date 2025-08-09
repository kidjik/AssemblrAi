import passport from 'passport';
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';
import { Strategy as GitHubStrategy } from 'passport-github2';
import { Strategy as FacebookStrategy } from 'passport-facebook';
import { Express } from 'express';
import { storage } from './storage';
import { generateToken } from './auth';

// Configure Google OAuth Strategy
if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
  passport.use(new GoogleStrategy({
    clientID: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    callbackURL: "/api/auth/google/callback"
  },
  async (accessToken: string, refreshToken: string, profile: any, done: any) => {
    try {
      const email = profile.emails?.[0]?.value;
      if (!email) {
        return done(new Error('No email found in Google profile'), false);
      }

      // Check if user exists
      let user = await storage.getUserByEmail(email);
      
      if (!user) {
        // Create new user with Google auth
        const newUser = {
          id: `google_${profile.id}`,
          email,
          username: profile.displayName || `google_${profile.id}`,
          firstName: profile.name?.givenName || '',
          lastName: profile.name?.familyName || '',
          profileImageUrl: profile.photos?.[0]?.value || '',
          authProvider: 'google' as const,
          providerId: profile.id,
          isActive: true,
          role: 'user' as const
        };
        user = await storage.createUser(newUser);
      } else if (user.authProvider !== 'google') {
        // Update existing user with Google auth
        const updatedUser = await storage.updateUser(user.id, {
          authProvider: 'google',
          providerId: profile.id,
          profileImageUrl: profile.photos?.[0]?.value || user.profileImageUrl
        });
        user = updatedUser || user;
      }

      return done(null, user);
    } catch (error) {
      return done(error, false);
    }
  }));
}

// Configure GitHub OAuth Strategy
if (process.env.GITHUB_CLIENT_ID && process.env.GITHUB_CLIENT_SECRET) {
  passport.use(new GitHubStrategy({
    clientID: process.env.GITHUB_CLIENT_ID,
    clientSecret: process.env.GITHUB_CLIENT_SECRET,
    callbackURL: "/api/auth/github/callback"
  },
  async (accessToken: string, refreshToken: string, profile: any, done: any) => {
    try {
      const email = profile.emails?.[0]?.value;
      if (!email) {
        return done(new Error('No email found in GitHub profile'), false);
      }

      let user = await storage.getUserByEmail(email);
      
      if (!user) {
        const newUser = {
          id: `github_${profile.id}`,
          email,
          username: profile.username || `github_${profile.id}`,
          firstName: profile.displayName?.split(' ')[0] || '',
          lastName: profile.displayName?.split(' ').slice(1).join(' ') || '',
          profileImageUrl: profile.photos?.[0]?.value || '',
          authProvider: 'github' as const,
          providerId: profile.id,
          isActive: true,
          role: 'user' as const
        };
        user = await storage.createUser(newUser);
      }

      return done(null, user);
    } catch (error) {
      return done(error, false);
    }
  }));
}

// Configure Facebook OAuth Strategy  
if (process.env.FACEBOOK_APP_ID && process.env.FACEBOOK_APP_SECRET) {
  passport.use(new FacebookStrategy({
    clientID: process.env.FACEBOOK_APP_ID,
    clientSecret: process.env.FACEBOOK_APP_SECRET,
    callbackURL: "/api/auth/facebook/callback",
    profileFields: ['id', 'emails', 'name', 'picture.type(large)']
  },
  async (accessToken: string, refreshToken: string, profile: any, done: any) => {
    try {
      const email = profile.emails?.[0]?.value;
      if (!email) {
        return done(new Error('No email found in Facebook profile'), false);
      }

      let user = await storage.getUserByEmail(email);
      
      if (!user) {
        const newUser = {
          id: `facebook_${profile.id}`,
          email,
          username: `${profile.name?.givenName}_${profile.name?.familyName}` || `facebook_${profile.id}`,
          firstName: profile.name?.givenName || '',
          lastName: profile.name?.familyName || '',
          profileImageUrl: profile.photos?.[0]?.value || '',
          authProvider: 'facebook' as const,
          providerId: profile.id,
          isActive: true,
          role: 'user' as const
        };
        user = await storage.createUser(newUser);
      }

      return done(null, user);
    } catch (error) {
      return done(error, false);
    }
  }));
}

export function setupSocialAuth(app: Express) {
  // Initialize passport
  app.use(passport.initialize());

  // Google OAuth routes
  app.get('/api/auth/google', 
    passport.authenticate('google', { scope: ['profile', 'email'] })
  );

  app.get('/api/auth/google/callback',
    passport.authenticate('google', { session: false }),
    async (req, res) => {
      const user = req.user as any;
      if (user) {
        const token = generateToken(user);
        res.redirect(`/?token=${token}&provider=google`);
      } else {
        res.redirect('/?error=google_auth_failed');
      }
    }
  );

  // GitHub OAuth routes
  app.get('/api/auth/github',
    passport.authenticate('github', { scope: ['user:email'] })
  );

  app.get('/api/auth/github/callback',
    passport.authenticate('github', { session: false }),
    async (req, res) => {
      const user = req.user as any;
      if (user) {
        const token = generateToken(user);
        res.redirect(`/?token=${token}&provider=github`);
      } else {
        res.redirect('/?error=github_auth_failed');
      }
    }
  );

  // Facebook OAuth routes
  app.get('/api/auth/facebook',
    passport.authenticate('facebook', { scope: ['email'] })
  );

  app.get('/api/auth/facebook/callback',
    passport.authenticate('facebook', { session: false }),
    async (req, res) => {
      const user = req.user as any;
      if (user) {
        const token = generateToken(user);
        res.redirect(`/?token=${token}&provider=facebook`);
      } else {
        res.redirect('/?error=facebook_auth_failed');
      }
    }
  );
}