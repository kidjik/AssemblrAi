import { storage } from './storage.js';
import type { AffiliateProgram } from '@shared/schema';

export interface AffiliateLink {
  url: string;
  retailerName: string;
  commissionRate: number;
  isAffiliate: boolean;
}

// Generate affiliate URL with tracking parameters
export function generateAffiliateUrl(
  originalUrl: string, 
  program: AffiliateProgram,
  productSearchTerm: string
): string {
  try {
    const url = new URL(originalUrl);
    
    // Add affiliate tracking parameter
    url.searchParams.set(program.trackingParameter, program.affiliateId);
    
    // Add additional tracking for analytics
    url.searchParams.set('utm_source', 'homevisionai');
    url.searchParams.set('utm_medium', 'affiliate');
    url.searchParams.set('utm_campaign', 'ai_scanner');
    
    return url.toString();
  } catch (error) {
    console.error('Error generating affiliate URL:', error);
    return originalUrl; // Fallback to original URL
  }
}

// Track affiliate click and generate link
export async function createAffiliateLink(
  originalUrl: string,
  retailerName: string,
  productSearchTerm: string,
  userAgent?: string,
  ipAddress?: string,
  sessionId?: string
): Promise<AffiliateLink> {
  try {
    // Get affiliate program for this retailer
    const program = await storage.getAffiliateProgramByRetailer(retailerName.toLowerCase());
    
    if (!program || !program.isActive) {
      // No affiliate program available for this retailer
      return {
        url: originalUrl,
        retailerName,
        commissionRate: 0,
        isAffiliate: false
      };
    }
    
    // Generate affiliate URL
    const affiliateUrl = generateAffiliateUrl(originalUrl, program, productSearchTerm);
    
    // Calculate estimated commission based on average furniture prices
    const estimatedPrice = estimateProductPrice(productSearchTerm);
    const estimatedCommission = (estimatedPrice * Number(program.commissionRate)) / 100;
    
    // Track the click
    await storage.createAffiliateClick({
      affiliateProgramId: program.id,
      productSearchTerm,
      retailerName,
      originalUrl,
      affiliateUrl,
      userAgent: userAgent || null,
      ipAddress: ipAddress || null,
      sessionId: sessionId || null,
      estimatedCommission: estimatedCommission.toFixed(2)
    });
    
    console.log(`🎯 Affiliate link generated for ${retailerName}: ${Number(program.commissionRate)}% commission (~$${estimatedCommission.toFixed(2)})`);
    
    return {
      url: affiliateUrl,
      retailerName,
      commissionRate: Number(program.commissionRate),
      isAffiliate: true
    };
    
  } catch (error) {
    console.error('Error creating affiliate link:', error);
    return {
      url: originalUrl,
      retailerName,
      commissionRate: 0,
      isAffiliate: false
    };
  }
}

// Estimate product price for commission calculation
function estimateProductPrice(productSearchTerm: string): number {
  const term = productSearchTerm.toLowerCase();
  
  // Category-based price estimation
  if (term.includes('kitchen') || term.includes('cabinet')) return 800;
  if (term.includes('sofa') || term.includes('sectional')) return 1200;
  if (term.includes('bed') || term.includes('mattress')) return 900;
  if (term.includes('table') || term.includes('dining')) return 600;
  if (term.includes('chair') || term.includes('stool')) return 200;
  if (term.includes('dresser') || term.includes('wardrobe')) return 700;
  if (term.includes('bookcase') || term.includes('shelf')) return 300;
  if (term.includes('desk') || term.includes('office')) return 400;
  if (term.includes('appliance') || term.includes('refrigerator')) return 1500;
  if (term.includes('electronics') || term.includes('tv')) return 800;
  if (term.includes('lighting') || term.includes('lamp')) return 150;
  if (term.includes('outdoor') || term.includes('patio')) return 500;
  
  // Default furniture price estimate
  return 400;
}

// Initialize sample affiliate programs
export async function initializeAffiliatePrograms(): Promise<void> {
  try {
    console.log('Initializing affiliate programs...');
    
    // Sample affiliate programs for major retailers
    const programs = [
      {
        retailerName: 'ikea',
        programName: 'IKEA Affiliate Program',
        commissionRate: '4.50',
        baseUrl: 'https://www.ikea.com',
        affiliateId: 'homevisionai-20', // Replace with your actual affiliate ID
        trackingParameter: 'tag',
        notes: 'IKEA affiliate program - 4.5% commission on furniture'
      },
      {
        retailerName: 'wayfair',
        programName: 'Wayfair Professional Program', 
        commissionRate: '8.00',
        baseUrl: 'https://www.wayfair.com',
        affiliateId: 'homevisionai_wayfair', // Replace with your actual affiliate ID
        trackingParameter: 'refid',
        notes: 'Wayfair affiliate program - 8% commission on home goods'
      },
      {
        retailerName: 'amazon',
        programName: 'Amazon Associates',
        commissionRate: '3.00',
        baseUrl: 'https://www.amazon.com',
        affiliateId: 'homevisionai-20', // Replace with your actual Amazon Associates ID
        trackingParameter: 'tag',
        notes: 'Amazon Associates - 3% commission on furniture & home'
      },
      {
        retailerName: 'home depot',
        programName: 'Home Depot Affiliate Program',
        commissionRate: '5.00',
        baseUrl: 'https://www.homedepot.com',
        affiliateId: 'homevisionai_hd', // Replace with your actual affiliate ID
        trackingParameter: 'cm_mmc',
        notes: 'Home Depot affiliate program - 5% commission on home improvement'
      },
      {
        retailerName: 'canadian tire',
        programName: 'Canadian Tire Affiliate Program',
        commissionRate: '6.00',
        baseUrl: 'https://www.canadiantire.ca',
        affiliateId: 'homevisionai_ct', // Replace with your actual affiliate ID
        trackingParameter: 'ref',
        notes: 'Canadian Tire affiliate program - 6% commission on home & garden'
      }
    ];
    
    // Create affiliate programs if they don't exist
    for (const programData of programs) {
      const existing = await storage.getAffiliateProgramByRetailer(programData.retailerName);
      if (!existing) {
        await storage.createAffiliateProgram(programData);
        console.log(`✅ Created affiliate program for ${programData.retailerName} (${programData.commissionRate}% commission)`);
      }
    }
    
    console.log('Affiliate programs initialized successfully');
  } catch (error) {
    console.error('Error initializing affiliate programs:', error);
  }
}