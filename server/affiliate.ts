// Affiliate link generation and tracking functionality
import { storage } from './storage.js';

// Use the actual database schema types
export interface AffiliateProgram {
  id?: number;
  name: string;
  affiliateId: string;
  baseUrl: string;
  trackingParam?: string | null;
  commissionRate?: string | null;
  isActive?: boolean | null;
}

export interface AffiliateClick {
  id?: number;
  affiliateProgramId: number;
  clickedUrl: string;
  productId?: number | null;
  userId?: string | null;
  ipAddress?: string | null;
  userAgent?: string | null;
  referrerUrl?: string | null;
}

// Generate affiliate URL for a given retailer and product URL
export function generateAffiliateUrl(originalUrl: string, program: AffiliateProgram): string {
  try {
    const url = new URL(originalUrl);
    
    // Amazon affiliate link generation
    if (program.name.toLowerCase().includes('amazon')) {
      // For Amazon Canada, use the hvaiapps-20 affiliate ID
      const trackingParam = program.trackingParam || 'tag';
      url.searchParams.set(trackingParam, program.affiliateId);
      return url.toString();
    }
    
    // Add more retailers as needed
    // For other retailers, you might append tracking parameters differently
    
    return originalUrl; // Return original if no affiliate program matches
  } catch (error) {
    console.error('Error generating affiliate URL:', error);
    return originalUrl;
  }
}

// Create an affiliate link and track the click
export async function createAffiliateLink(
  originalUrl: string, 
  retailerName: string,
  sessionData?: { userAgent?: string; ipAddress?: string; sessionId?: string }
): Promise<string> {
  try {
    // For Amazon, always use hvaiapps-20 for Canadian domains
    if (retailerName.toLowerCase().includes('amazon')) {
      const url = new URL(originalUrl);
      
      // Use hvaiapps-20 for both amazon.ca and amazon.com
      url.searchParams.set('tag', 'hvaiapps-20');
      const affiliateUrl = url.toString();
      
      console.log(`Generated Amazon affiliate URL: ${affiliateUrl}`);
      return affiliateUrl;
    }
    
    // Find active affiliate program for other retailers
    const programs = await storage.getAllAffiliatePrograms();
    const program = programs.find(p => 
      (p.isActive === null || p.isActive === true) && 
      p.name.toLowerCase().includes(retailerName.toLowerCase())
    );
    
    if (!program) {
      console.log(`No active affiliate program found for ${retailerName}`);
      return originalUrl;
    }
    
    // Generate affiliate URL
    const affiliateUrl = generateAffiliateUrl(originalUrl, program);
    
    console.log(`Generated affiliate URL for ${retailerName}: ${affiliateUrl}`);
    return affiliateUrl;
    
  } catch (error) {
    console.error('Error creating affiliate link:', error);
    return originalUrl;
  }
}

// Track affiliate click when user actually clicks the link
export async function trackAffiliateClick(
  clickedUrl: string,
  programId: number,
  sessionData?: { userAgent?: string; ipAddress?: string; sessionId?: string }
): Promise<void> {
  try {
    const clickData = {
      affiliateProgramId: programId,
      clickedUrl,
      userAgent: sessionData?.userAgent,
      ipAddress: sessionData?.ipAddress,
      referrerUrl: sessionData?.sessionId
    };
    
    await storage.createAffiliateClick(clickData);
    console.log('Affiliate click tracked successfully');
  } catch (error) {
    console.error('Error tracking affiliate click:', error);
  }
}

// Initialize default affiliate programs
export async function initializeAffiliatePrograms(): Promise<void> {
  try {
    const existingPrograms = await storage.getAllAffiliatePrograms();
    
    // Check if Amazon Canada program exists
    const amazonCanadaExists = existingPrograms.some(p => 
      p.name.includes('Amazon Canada') || p.affiliateId === 'assemblrai-20'
    );
    
    if (!amazonCanadaExists) {
      const amazonCanadaProgram = {
        name: 'Amazon Canada',
        affiliateId: 'assemblrai-20',
        baseUrl: 'amazon.ca',
        trackingParam: 'tag',
        commissionRate: '3.5',
        isActive: true
      };
      
      await storage.createAffiliateProgram(amazonCanadaProgram);
      console.log('✅ Amazon Canada affiliate program initialized');
    }
  } catch (error) {
    console.error('Error initializing affiliate programs:', error);
  }
}