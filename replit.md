# AssemblrAI - Assembly Video Tutorial Platform

## Overview
AssemblrAI is a full-stack web application designed to help users find and watch assembly videos for various products. It uses AI-powered product scanning with intelligent caching, QR code scanning, and organizes video content by room categories. The platform includes user reviews, manufacturer content management, user authentication, a PostgreSQL database, mobile-responsive design, and reliable thumbnail display. The business vision is to provide an innovative mobile platform that uses AI scanning through phone cameras to identify household goods, provide purchase links, and generate step-by-step video instructions for assembly or installation, perfect for home decorating, renovations, and furniture assembly needs. It generates revenue through affiliate commissions and sponsored content.

## User Preferences
Preferred communication style: Simple, everyday language.
Brand name: "AssemblrAI" with slogan "Scan. Shop. Build." used throughout the application. The app is an innovative mobile platform that uses advanced AI scanning through phone cameras to identify household goods (furniture, appliances, fixtures), provide purchase links, and generate step-by-step video instructions for assembly or installation. Perfect for home decorating, renovations, and furniture assembly needs.

## Business Model
AssemblrAI generates revenue through affiliate commissions, particularly through Amazon Canada partnership (affiliate ID: hvaiapps-20). The app uses advanced AI vision technology to identify household items and provide assembly instructions while earning commissions from purchase referrals.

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
- **Database**: PostgreSQL with Drizzle ORM (using Neon Database)
- **Session Management**: Express sessions with PostgreSQL store
- **Authentication**: JWT-based with bcrypt password hashing, supporting password-based, Google OAuth, and Replit Auth. Role-based access control.

### Mobile-First Design
- Responsive design optimized for mobile devices with a bottom navigation pattern and touch-friendly interface elements.

### Core Features
- **AI-Powered Product Scanning**: Identifies household items via camera, provides purchase links, and assembly videos. Enhanced with tag/serial number detection, precise geolocation services, and location-based retailer prioritization.
- **QR Code Scanning**: Simulated QR scanner for product identification.
- **Video Player**: Custom video player with fullscreen support, dynamic duration detection, and streaming optimization.
- **Review System**: Star ratings, difficulty assessment, and defect reporting.
- **Category Navigation**: Room-based product organization.
- **Manufacturer Panel**: Content upload interface for manufacturers, supporting YouTube URLs.
- **Retailer Integration**: Browse and import products from major retailers (IKEA, Wayfair, Home Depot, Canadian Tire, etc.) and regional retailers (Meubles RD Montreal). Includes smart product search and location-aware bestseller data.
- **Sponsored Content**: Monetization through sponsored assembly videos with purchase links.
- **Advertisement Management**: Comprehensive sponsor dashboard for campaign management and analytics.
- **Partnership Management**: Retailer partnership dashboard for manufacturer onboarding, application tracking, and document verification.

- **Copyright Protection**: AI-powered content screening, DMCA compliance, and a three-strike enforcement policy.
- **Dual Authentication**: Users can sign in with password, Google, or Replit accounts.
- **Guest Mode**: Allows users to browse and use most app features without authentication.
- **Safety Features**: Critical safety disclaimers for dangerous DIY installations (electrical, plumbing, HVAC) with links to professional help.
- **Geolocation Services**: Precise location detection using browser geolocation API with reverse geocoding for accurate city/region identification. Enhances retailer recommendations with region-specific stores (Quebec, Ontario, BC-specific retailers).

## Recent Testing Results  
- **AI Scanner Fix**: Fixed ranking algorithm that was incorrectly matching all retailers to identified brands
- **Regional Retailer Implementation**: Enhanced system to properly include Meubles RD and other local Quebec retailers in scan results
- **Prioritization Logic**: When AI identifies specific retailer (like Meubles RD), that retailer now gets highest priority in results
- **Fallback Retailers**: Added Meubles RD, Structube, Déco Découverte, and Tanguay as Canadian local options
- **Furniture Store Prioritization**: Implemented massive +500 point boost for furniture specialists vs -200 penalty for hardware stores
- **Geolocation Services**: Added precise location detection with reverse geocoding for enhanced regional retailer targeting
- **Amazon Canada Affiliate Integration**: Successfully implemented affiliate link generation with hvaiapps-20 affiliate ID
- **Revenue Generation**: AI scanner now generates Amazon affiliate links for commission tracking on furniture purchases
- **Mobile App Compatibility**: Affiliate links work across both web and Amazon mobile app for seamless commission tracking
- **Regional Optimization**: Fixed Canadian Amazon link generation to use amazon.ca domain with proper affiliate tagging
- **Location Detection Fix**: Resolved location services defaulting to Toronto - now correctly identifies Quebec users with proper regional targeting
- **GPS Enhancement**: Optimized mobile GPS functionality with high accuracy mode and 15-second timeout for satellite fix
- **Quebec Coordinate Detection**: Added specific coordinate fallback detection for Quebec region (45°-62° N, -79° to -57° W)
- **Timezone Fallback Update**: Fixed timezone-based location detection to properly identify Quebec users instead of defaulting to Ontario
- **Production Location Fix**: Set production environment to correctly default to Quebec, Canada for regional user base
- **Business Management Consolidation**: Combined sponsorship and partnership dashboards into unified Business Management Dashboard accessible only to super-admin users
- **Role System Enhancement**: Added "super-admin" role for restricted business management access
- **Dashboard Unification**: Single tabbed interface with Sponsorship Management and Partnership Management sections
- **Access Control**: Business Management features restricted to super-admin role only
- **User Account Management**: Added comprehensive user management dashboard for super administrators with full CRUD operations, role management, and user lifecycle control
- **Authentication Streamlining**: Removed Google OAuth completely from both frontend and backend, keeping only email/password and Replit OAuth for cleaner user experience
- **API Cost Issue Resolution**: Identified two sources of expensive API calls: (1) Trending furniture system now properly uses monthly OpenAI caching as designed, (2) Price estimation Anthropic API calls ($0.80/day) disabled. System now has minimal API costs: only cached image scanning ($0.0015 per unique item) and monthly OpenAI trending updates.
- **Performance Optimization Complete**: Added React hooks optimization (useCallback, useMemo), server-side caching system, image compression, and performance monitoring
- **What's Hot Pagination Enhancement**: Fixed trending furniture section by expanding from 3 to 24 products with full pagination functionality, Previous/Next controls, and 8 products per page for optimal mobile viewing
- **Logo Design Implementation**: Created custom AI-powered logo featuring "AI" letters forming house structure within an eye symbol, with purple-blue gradient colors matching app theme. Integrated throughout application with larger sizing for better visibility.
- **AI Scanner Search Logic Enhancement**: Fixed retailer-specific search term generation to use optimal search queries for each retailer - IKEA website searches now use product names without brand (e.g., "Lack Coffee Table" instead of "IKEA Lack"), while other retailers use full brand + product names ("IKEA Lack Coffee Table") for better search accuracy
- **Product Type Detection Fix**: Enhanced AI scanner to properly include furniture types (coffee table, side table, desk, etc.) in search terms for all retailers, ensuring users find exact products rather than generic results
- **AI Image Caching System Complete**: Implemented comprehensive server-side caching using PostgreSQL with SHA-256 image hashing. Features include cache hit/miss tracking, cost savings calculations, automatic expiration, admin dashboard with statistics, and cleanup tools. System reduces Anthropic API costs by caching identical image scans, with detailed analytics showing cache hit rates, API calls saved, and cost reductions over time.
- **Performance Optimization**: Advanced caching system provides significant cost savings and improved response times. Cache statistics are available to admin users, showing hit rates, API calls saved, and total cost reductions.
- **Database Schema Enhancement**: Added `image_cache_entries` and `cache_statistics` tables to support intelligent caching with comprehensive tracking and analytics.
- **Active Learning Feedback System Complete**: Fully implemented comprehensive user feedback system allowing users to provide thumbs up/down responses on AI scan results and detailed corrections for brand/model information. System includes mobile-optimized correction dialog with compact UI design, dual authentication support (JWT and session-based), and proper error handling.
- **Mobile UI Optimization**: Enhanced correction dialog interface with reduced font sizes, compact input fields, and mobile-responsive design using 85% screen width for optimal mobile viewing experience.
- **Authentication Enhancement**: Fixed authentication middleware to support both JWT token authentication (for local users) and session-based authentication (for Replit Auth users), ensuring feedback submission works across all user authentication methods.
- **Cache Description Bug Fix**: Resolved issue where cached AI results retained old descriptions even after user corrections were applied. System now updates cached descriptions when user provides brand/model corrections, preventing stale descriptions from appearing in subsequent scans.
- **JWT Token Authentication Fix**: Fixed critical bug where feedback system was looking for 'token' instead of 'authToken' in localStorage, causing feedback submission failures. Both thumbs up/down and correction submissions now work properly with JWT authentication.
- **Enhanced Thumbs Down Feedback System**: Upgraded thumbs down functionality to open comprehensive correction dialog with 5 detailed fields: Brand, Model, Product Type (manual input), Category (manual input), and Description. Users can now provide specific corrections to help train the AI rather than just simple thumbs up/down feedback.
- **Manual Input Flexibility**: Product Type and Category fields use manual text input instead of restrictive dropdowns, allowing users to specify exactly what they think the item is (e.g., "lighting", "furniture", "appliance" for Product Type; "living-room", "kitchen", "outdoor" for Category).
- **Scan History Enhancement**: Updated scan history "Update Info" feature to match thumbs down feedback system with same 5-field correction form (Brand, Model, Product Type, Category, Description). Database schema enhanced with new columns and both correction systems now provide identical comprehensive user feedback capabilities.
- **TypeScript Issues Resolution**: Fixed all authentication middleware type compatibility issues by updating custom AuthenticatedRequest interface to work with Express and Passport types. Resolved 33 TypeScript diagnostics, enabling clean production builds and deployment readiness.
- **Status**: AI scanning tool with active Amazon Canada affiliate monetization (hvaiapps-20), generating revenue through furniture purchase referrals with correct Quebec regional targeting. API cost optimization complete - reduced from $0.80/day to ~$0.002/day through intelligent caching and price estimation disabling. Scan history and admin dashboard fully operational with proper user authentication and data association. **Complete Active Learning feedback system** with comprehensive 5-field correction dialog for both thumbs down responses and scan history updates, mobile-optimized UI, manual input flexibility, and dual authentication system supporting both local JWT and session-based authentication. **Live user testing verified working** - scan ID 51 successfully processed with user corrections (La Z Boy Leather Recliner) properly saved to database. **All critical bugs resolved** including image compression errors. **Authentication-gated AI scanner** - removed guest access, added professional sign-up dialog with feature highlights to encourage user registration. **Production-ready and fully functional**.
- **Date**: August 14, 2025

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