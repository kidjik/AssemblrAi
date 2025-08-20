# AssemblrAI - Assembly Video Tutorial Platform

## Overview
AssemblrAI is a full-stack web application that uses AI-powered product scanning to help users find and watch assembly videos for various products. It includes features like QR code scanning, content organization by room categories, user reviews, and manufacturer content management. The platform aims to be an innovative mobile solution for identifying household goods, providing purchase links, and generating step-by-step video instructions for assembly or installation, with a business model focused on affiliate commissions and sponsored content.

## User Preferences
Preferred communication style: Simple, everyday language.
Brand name: "AssemblrAI" with slogan "Scan. Shop. Build." used throughout the application. The app is an innovative mobile platform that uses advanced AI scanning through phone cameras to identify household goods (furniture, appliances, fixtures), provide purchase links, and generate step-by-step video instructions for assembly or installation. Perfect for home decorating, renovations, and furniture assembly needs.

### Social Media Presence
- **Facebook**: https://www.facebook.com/profile.php?id=61578889063697
- **Instagram**: https://www.instagram.com/assemblr_ai?igsh=aml0dW1hY2FtOW5z
- **TikTok**: https://www.tiktok.com/@assemblrai?_t=ZS-8yyvgzirkzR&_r=1

## Recent Updates (August 20, 2025)

### Super Admin System Fully Implemented and Tested (Latest)
- **COMPLETED comprehensive Super Admin portal** with role-based access control and secure permissions
- **IMPLEMENTED role hierarchy system** - User(1) → Manufacturer(2) → Sponsor(3) → Admin(4) → Super Admin(5) with cumulative permissions
- **ADDED role-based navigation** in profile page with Crown icon for Super Admin portal access
- **DEPLOYED full admin functionality** including user management, cache statistics, scan management, and system oversight
- **TESTED with super-admin user** - All authentication, permissions, and database operations working correctly
- **SECURED admin endpoints** with proper authorization middleware and role verification
- **INTEGRATED admin storage methods** for comprehensive system management capabilities
- **CONFIRMED mobile-compatible interface** with tab-based admin dashboard for all management functions

### QR Scanner Camera Permission Issues Resolved
- **FIXED camera initialization stuck on "Initializing camera..." screen** in deployed mobile browsers
- **IMPLEMENTED multiple video ready event handlers** - listens to oncanplay, oncanplaythrough, onplaying, onloadedmetadata, onloadeddata
- **ADDED forced ready states** with automatic timeout (5 seconds) to prevent infinite loading
- **ENHANCED user control** with "Start Scanning" button during initialization for manual override
- **IMPROVED error handling** with progressive camera constraint fallbacks (back → front → basic → minimal)
- **CONFIRMED working on mobile devices** - camera view displays properly with green scanning frame and QR detection active
- **TESTED manual QR input fallback** continues to work for devices without camera access
- **RESOLVED black screen detection** - Added restart camera functionality and manual override options
- **VERIFIED camera auto-launch** - Scanner reliably starts camera on first open with manual controls as backup

### Previous Updates (August 16, 2025)

### Community Features Fully Implemented and Tested
- **COMPLETED comprehensive community system** with user projects, discussion forums, and AI training feedback
- **MIGRATED database schema** for 8 new community tables with full PostgreSQL integration
- **IMPLEMENTED mobile wrapper compatibility** ensuring all community features work seamlessly in iOS/Android apps
- **DEPLOYED AI training workflows** where community helps improve scan accuracy through corrections and validation
- **ACTIVATED gamification system** with user reputation, achievements, and expert verification
- **INTEGRATED community hub** accessible via bottom navigation with Discovery, Projects, Discussions, and AI Training tabs
- **TESTED all functionality** with sample data: 2 user projects, community posts, reputation system, and user interactions
- **READY for deployment** as community features strengthen mobile app positioning and user retention

### Next Phase: Content Strategy & Growth
- **Content seeding** with example projects and assembly guides to bootstrap community activity
- **Moderation tools** for community management and content quality control
- **Push notification system** for engagement (replies, likes, achievements, featured content)
- **Expert verification program** to establish trusted community leaders
- **Partnership integrations** with manufacturers for sponsored community content

## Previous Updates (January 15, 2025)

### Enhanced Card Layout for Scan History (Latest)
- **IMPLEMENTED modern grid-based card layout** with responsive design (1-2-3 columns based on screen size)
- Added hero image sections with gradient overlays and confidence badge overlays (green/yellow/red based on AI confidence)
- **Visual correction indicators** - green gradient cards show user-corrected items vs original AI identification
- Enhanced hover effects with scaling and shadow transitions for better user interaction
- Improved mobile responsiveness with larger touch targets and better information hierarchy
- Fixed ThumbsDown icon import for correction buttons

### Thumbnail Display System - FULLY WORKING ✅
- **BREAKTHROUGH ACHIEVED**: Thumbnail system fully operational for new scans (August 15, 2025)
- **Fixed server-side thumbnail creation**: Creates proper data URLs (`data:image/jpeg;base64,...`) instead of corrupted base64 text
- **Fixed client-side rendering**: Converts binary JPEG to data URLs for browser compatibility instead of problematic blob URLs
- **Server conversion working**: Properly extracts base64 from data URLs and serves binary JPEG data
- **Legacy scan compatibility**: LAMPICK Air Purifier and older scans still display through double-encoding fixes
- **New scans confirmed working**: Recent scans (d980e0ffce41, 07378ad9bf3a, d21d1562213a) display correctly as thumbnails
- **Enhanced client-side detection**: Handles both binary JPEG signatures (FF D8) and various base64 formats seamlessly

### Admin Cache Management System Implemented
- **RESOLVED orphaned image cache issue** - Admin deletions now properly clean up image thumbnails
- Fixed admin deletion endpoints to remove both scan history AND associated image cache entries
- Added cleanupOrphanedImageCache method to remove cache entries without scan results
- Created admin cleanup endpoint for maintenance operations
- Improved consistency between scan history and image thumbnails

### Image Hash Consistency Fixed
- **RESOLVED image hash mismatch** between scan history and image cache systems
- Fixed duplicate scan saving logic that caused conflicts and data inconsistency
- Added cacheResultWithHash method for precise hash control between scan and cache
- Ensured base64 image hash calculation matches between frontend scan saving and backend image caching

### AI Scanning System Fixed and Working
- **RESOLVED scanning pipeline issues** - New scans now save successfully to database
- Fixed image processing, base64 conversion, and API communication between frontend and backend
- Enhanced comprehensive logging system identifies and resolves scan failures
- Users can now upload images and receive AI identification results that persist in scan history
- Scan ID 50+ successfully saving with full AI analysis, purchase links, and assembly videos

### Image Display System Implemented  
- **COMPLETED visual image indicators** for scan history and admin analytics
- Added colorful gradient thumbnails with camera icons for scanned items with photos
- Enhanced both scan history page and admin analytics table with image columns
- Fixed field mapping between frontend (imageHash) and database (image_hash) 
- Visual distinction between scanned items (gradient thumbnails) and manual entries (gray icons)
- Interactive hover effects and tooltips showing image hash information

### Authentication System Fixed
- **RESOLVED JWT authentication errors** that were causing 401 "Unauthorized" responses
- Fixed conflicting authentication endpoints between JWT and session-based systems
- Consolidated authentication to support both JWT tokens and Replit Auth sessions
- Users can now authenticate successfully without backend errors
- Debugging logs show proper authentication flow for troubleshooting

### AI Price Estimation Disabled
- **DISABLED ALL AI PRICE ESTIMATIONS** to prevent expensive API costs ($0.80/day)
- Updated `estimateFurniturePrice()` function to return `null` immediately instead of making Anthropic API calls
- Frontend properly handles null price estimates by showing "Click for pricing" links to retailers
- Retailer information and purchase links still work normally - users can check pricing directly from stores
- This change affects all product types: electronics, furniture, appliances, lighting, etc.

### Legal and Business Model Updates
- Updated legal terms across the application to include upcoming premium features and in-app purchasing
- Added comprehensive sections in Terms of Service about future premium features, billing, and payment processing
- Updated Privacy Policy to address premium subscription data collection practices
- Added "Premium features coming soon" notices to all footer content and disclaimers
- Maintained commitment that all current free features will remain free (grandfathering policy)
- Removed "AssemblrAI is free to use" statements from landing page and main app footers

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript
- **Routing**: Wouter for client-side routing
- **State Management**: TanStack Query for server state management
- **UI Components**: Radix UI components with custom shadcn/ui styling
- **Styling**: Tailwind CSS with custom CSS variables for theming
- **Build Tool**: Vite

### Backend Architecture
- **Runtime**: Node.js with Express.js
- **API Design**: RESTful API endpoints
- **Database**: PostgreSQL with Drizzle ORM
- **Session Management**: Express sessions with PostgreSQL store
- **Authentication**: JWT-based with bcrypt password hashing, supporting password-based and Replit Auth. Role-based access control.

### Mobile-First Design
- Responsive design optimized for mobile devices with a bottom navigation pattern and touch-friendly interface elements.

### Core Features
- **AI-Powered Product Scanning**: Identifies household items via camera, provides purchase links, and assembly videos. Includes tag/serial number detection, geolocation services, and location-based retailer prioritization.
- **QR Code Scanning**: Simulated QR scanner for product identification.
- **Video Player**: Custom video player with fullscreen support and streaming optimization.
- **Review System**: Star ratings, difficulty assessment, and defect reporting.
- **Category Navigation**: Room-based product organization.
- **Manufacturer Panel**: Content upload interface for manufacturers, supporting YouTube URLs.
- **Retailer Integration**: Browse and import products from major and regional retailers. Includes smart product search and location-aware bestseller data.
- **Monetization**: Sponsored content and advertisement management.
- **Partnership Management**: Retailer partnership dashboard for onboarding and verification.
- **Copyright Protection**: AI-powered content screening and DMCA compliance.
- **Authentication**: Supports password-based and Replit accounts.
- **Guest Mode**: Allows browsing most features without authentication.
- **Safety Features**: Critical safety disclaimers for dangerous DIY installations.
- **Geolocation Services**: Precise location detection with reverse geocoding for accurate regional targeting.
- **Active Learning Feedback System**: Allows users to provide corrections for AI scan results via a comprehensive 5-field correction form, helping to train the AI.
- **Community Platform**: Full-featured community system with user projects, discussion forums, AI training collaboration, reputation system, and gamification elements. Optimized for mobile app distribution.

## External Dependencies

### Frontend Dependencies
- **UI Components**: Radix UI
- **Icons**: Lucide React
- **Date Handling**: date-fns
- **HTTP Client**: Native fetch with TanStack Query wrapper
- **Form Handling**: React Hook Form with Zod validation

### Backend Dependencies
- **Database**: Neon Database (PostgreSQL)
- **ORM**: Drizzle ORM
- **Validation**: Zod
- **Session Store**: connect-pg-simple for PostgreSQL session storage
- **AI API**: Anthropic Claude-4 vision API

### Development Tools
- **Build**: Vite
- **Database Migrations**: Drizzle Kit