# AssemblrAI - Assembly Video Tutorial Platform

## Overview
AssemblrAI is a full-stack web application that uses AI-powered product scanning to help users find and watch assembly videos for various products. It provides an innovative mobile solution for identifying household goods, offering purchase links, and generating step-by-step video instructions for assembly or installation. The platform's business model is centered on affiliate commissions and sponsored content, targeting home decorating, renovations, and furniture assembly needs.

## User Preferences
Preferred communication style: Simple, everyday language.
Brand name: "AssemblrAI" with slogan "Scan. Shop. Build." used throughout the application. The app is an innovative mobile platform that uses advanced AI scanning through phone cameras to identify household goods (furniture, appliances, fixtures), provide purchase links, and generate step-by-step video instructions for assembly or installation. Perfect for home decorating, renovations, and furniture assembly needs.

## Monetization Strategy - App Store Ready
**Freemium Model with Tiered Subscriptions:**
- **Guest Users**: Can explore app but must create account for core features
- **Account Required For**: AI scanner, QR code scanner, upload/share assembly videos
- **QR Scanner**: Remains free for all users (primary use: accessing assembly videos)
- **New Users**: Get 5 free AI scans, then require subscription or scan add-ons
- **Tier 1**: $3.99/month for 50 scans + all app features (most popular)
- **Tier 2**: $7.99/month for 100 scans + enhanced features
- **Tier 3**: $15.99/month for unlimited scans + exclusive features
- **Scan Add-ons**: $1.75 for 25 additional scans (affordable top-up option)
- **Annual Savings**: 20% discount on all yearly subscriptions

### Business Role AI Scanning Policy
**Manufacturer, Admin, and Super Admin roles receive enhanced AI scanning privileges:**
- **Enhanced Business Access**: No subscription limits or scan deductions for business roles
- **Professional Use Cases**: Support product research, content creation, and quality assurance
- **Business Rationale**: Manufacturers need unlimited scanning for product analysis and video creation
- **Implementation**: Role-based bypass in AI identification function with proper logging

## Recent Updates - Video Upload Access Control
**Date: September 16, 2025**
- ✅ **Subscription-Required Video Uploads**: Free account users can no longer upload videos - subscription required
- ✅ **Clear Upgrade Messaging**: Free users get helpful error message directing them to subscription page
- ✅ **Business Access Maintained**: Business, admin, and super admin users retain unlimited video upload privileges
- ✅ **Freemium Funnel Optimization**: Free users can consume content (browse, watch videos) but need subscription to contribute content
- ✅ **Revenue Model Enhancement**: Creates clear value proposition for paid subscriptions beyond AI scanning limits

**Previous Updates - User Role Terminology Update**
**Date: August 29, 2025**
- ✅ **User Role Update**: Changed "manufacturer" role to "business" throughout entire application for better terminology
- ✅ **Database Migration**: Updated all user role references from "manufacturer" to "business" in database and authentication system
- ✅ **JWT Token Longevity**: Extended JWT token lifetime to 7 days with automatic refresh to prevent frequent user logouts
- ✅ **Frontend Role Updates**: Updated all frontend components, routes, and role checks to use "business" terminology
- ✅ **Backend API Updates**: Modified all authorization middleware and role-based access controls to use "business" role
- ✅ **Business Portal**: Renamed manufacturer portal to business portal with updated UI text and navigation
- ✅ **AI Scanning Permissions**: Updated AI scanning unlimited access to include "business" role instead of "manufacturer"
- ✅ **VILS Access**: Business users now have access to VILS dashboard for inventory management and logistics coordination
- ✅ **Backward Compatibility**: Maintained legacy alias for existing data while transitioning to new terminology

**Previous Updates - VILS (Visual Intelligence & Logistics System) Implementation
**Date: August 28, 2025**
- ✅ **VILS Database Schema**: Complete database schema for AI PC systems, local inventory, scan requests, sourcing rules, and supply orders
- ✅ **VILS Storage Interface**: Comprehensive storage methods for all VILS operations including AI PC management, inventory tracking, and logistics coordination
- ✅ **VILS API Routes**: Full REST API implementation with role-based access control for manufacturer, admin, and super admin users
- ✅ **VILS Dashboard**: Interactive dashboard for managing AI PC systems, monitoring inventory levels, tracking scan requests, and overseeing supply orders
- ✅ **AI PC System Management**: Registration, heartbeat monitoring, API key generation, and status tracking for distributed AI PC systems
- ✅ **Local Inventory Tracking**: SKU management, quantity tracking, low stock alerts, and reorder point automation
- ✅ **Mobile-AI PC Communication**: VILS scan request system allowing mobile apps to communicate with AI PCs for business logistics
- ✅ **Supply Chain Automation**: Product sourcing rules and automated supply order management
- ✅ **Business Integration**: VILS dashboard integrated into manufacturer panel with role-based access
- ✅ **Production Ready**: Complete VILS system deployed and functional for business inventory management

**Previous Updates - SendGrid Email Service Integration (Bill 96 Compliant)**
**Date: August 27, 2025**
- ✅ **SendGrid Email Service**: Complete integration with SendGrid API for professional email delivery
- ✅ **Bilingual Password Reset Emails**: Beautiful HTML/text email templates in English and French for Bill 96 compliance
- ✅ **Language-Aware Email System**: Automatic language detection and appropriate template selection
- ✅ **Quebec User Support**: French emails sent automatically to Quebec (.qc/.quebec) domains
- ✅ **Professional Email Design**: Branded email templates with security notices and mobile-responsive design
- ✅ **Error Handling**: Graceful fallback when SendGrid unavailable, maintaining user experience
- ✅ **Verified Sender Configuration**: SENDGRID_FROM_EMAIL environment variable configured for live email delivery
- ✅ **Production Ready**: Email system fully functional with proper sender verification and error logging
- ✅ **Community Attribution Update**: Changed "Popular Instructions" to "Community & AssemblrAI Videos" to properly credit community contributors

**Previous Updates - French Language Compliance (Bill 96)**
**Date: August 26, 2025**
- ✅ **Legal Documentation Updated**: Comprehensive Terms of Service implemented with Quebec consumer protections
- ✅ **French Language Support**: French Terms of Service (Conditions d'utilisation) created for Bill 96 compliance
- ✅ **Language Infrastructure**: Language selector component and translation system implemented
- ✅ **Quebec Detection**: Auto-detection for Quebec users with French as default language
- ✅ **Bilingual Legal Pages**: Both English and French versions of legal documentation available
- ✅ **Copyright Protection Complete**: All YouTube videos removed, application copyright-compliant

**Previous Updates - AI Scanner & Median.co Integration**
- ✅ **AI Scanner Fully Operational**: Fixed image format detection and validation issues
- ✅ **Enhanced Error Handling**: User-friendly error messages for different failure scenarios
- ✅ **Median JavaScript Bridge**: Complete integration with camera, QR scanning, push notifications, and IAP support
- ✅ **App Store Payment System**: Apple/Google IAP product definitions with affordable tier-based subscriptions
- ✅ **Subscription UI**: Complete subscription management interface with platform detection
- ✅ **Startup-Friendly Pricing**: Tier 1 at $3.99/month, scan add-ons at $1.75 for accessibility
- **Status**: Core app fully functional with AI scanning and copyright protection. Ready for production deployment

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript
- **Routing**: Wouter
- **State Management**: TanStack Query
- **UI Components**: Radix UI with custom shadcn/ui styling
- **Styling**: Tailwind CSS with custom CSS variables
- **Build Tool**: Vite
- **Mobile-First Design**: Responsive design optimized for mobile devices with a bottom navigation pattern.

### Backend Architecture
- **Runtime**: Node.js with Express.js
- **API Design**: RESTful API endpoints
- **Database**: PostgreSQL with Drizzle ORM
- **Session Management**: Express sessions with PostgreSQL store
- **Authentication**: JWT-based with bcrypt, supporting password-based and Replit Auth, including a secure token-based password reset system. Implements role-based access control (User, Manufacturer, Sponsor, Admin, Super Admin) with cumulative permissions.

### Core Features
- **AI-Powered Product Scanning**: Identifies household items via camera, provides purchase links, and assembly videos. Includes tag/serial number detection, geolocation services, and location-based retailer prioritization. Features an active learning feedback system for AI correction.
- **QR Code Scanning**: Simulated QR scanner for product identification.
- **QR Code Generation**: Business-only feature restricted to manufacturers, admins, and super admins for creating product QR codes.
- **Video Player**: Custom video player with fullscreen support and streaming optimization.
- **Review System**: Star ratings, difficulty assessment, and defect reporting.
- **Category Navigation**: Room-based product organization.
- **Manufacturer Panel**: Content upload interface for manufacturers with role-based QR generation access.
- **Retailer Integration**: Browse and import products from major and regional retailers, including smart product search.
- **Monetization**: Sponsored content, advertisement management, and freemium subscription system with Median.co IAP integration.
- **Partnership Management**: Retailer partnership dashboard.
- **Copyright Protection**: AI-powered content screening and DMCA compliance.
- **Authentication**: Supports password-based and Replit accounts, with guest mode for browsing.
- **Safety Features**: Critical safety disclaimers for dangerous DIY installations.
- **Community Platform**: Features user projects, discussion forums, AI training collaboration, reputation system, and gamification elements.
- **Admin Portal**: Comprehensive Super Admin portal for user management, cache statistics, scan management, and system oversight.
- **VILS (Visual Intelligence & Logistics System)**: Advanced business feature where mobile apps communicate with AI PCs for inventory management, product sourcing, and logistics coordination. Includes AI PC system registration, local inventory tracking, scan request processing, automated sourcing rules, and supply order management.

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