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
  sessionId?: string,
  userLocation?: string
): Promise<AffiliateLink> {
  try {
    // Determine user region for region-specific affiliate programs
    const region = userLocation === 'Canada' ? 'Canada' : 'US';
    
    // Get region-specific affiliate program for this retailer
    const program = await storage.getAffiliateProgramByRetailerAndRegion(retailerName.toLowerCase(), region);
    
    if (!program || !program.isActive) {
      // Try fallback to any affiliate program for this retailer if region-specific not found
      const fallbackProgram = await storage.getAffiliateProgramByRetailer(retailerName.toLowerCase());
      if (!fallbackProgram || !fallbackProgram.isActive) {
        return {
          url: originalUrl,
          retailerName,
          commissionRate: 0,
          isAffiliate: false
        };
      }
      // Use fallback program
      const affiliateUrl = generateAffiliateUrl(originalUrl, fallbackProgram, productSearchTerm);
      const estimatedPrice = estimateProductPrice(productSearchTerm);
      const estimatedCommission = (estimatedPrice * Number(fallbackProgram.commissionRate)) / 100;
      
      await storage.createAffiliateClick({
        affiliateProgramId: fallbackProgram.id,
        productSearchTerm,
        retailerName,
        originalUrl,
        affiliateUrl,
        userAgent: userAgent || null,
        ipAddress: ipAddress || null,
        sessionId: sessionId || null,
        estimatedCommission: estimatedCommission.toFixed(2)
      });
      
      // Only log commission info for real (non-demo) programs
      const isDemo = fallbackProgram.affiliateId.startsWith('DEMO-') || fallbackProgram.notes?.includes('DEMO');
      if (!isDemo) {
        console.log(`🎯 Fallback affiliate link for ${retailerName}: ${Number(fallbackProgram.commissionRate)}% commission (~$${estimatedCommission.toFixed(2)})`);
      } else {
        console.log(`🎯 Fallback affiliate link for ${retailerName}: Demo mode - commission tracking disabled`);
      }
      
      return {
        url: affiliateUrl,
        retailerName,
        commissionRate: Number(fallbackProgram.commissionRate),
        isAffiliate: true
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
    
    // Only log commission info for real (non-demo) programs
    const isDemo = program.affiliateId.startsWith('DEMO-') || program.notes?.includes('DEMO');
    if (!isDemo) {
      console.log(`🎯 ${region} affiliate link for ${retailerName}: ${Number(program.commissionRate)}% commission (~$${estimatedCommission.toFixed(2)})`);
    } else {
      console.log(`🎯 ${region} affiliate link for ${retailerName}: Demo mode - commission tracking disabled`);
    }
    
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
    
    // US-based affiliate programs (DEMO - Replace with real affiliate IDs)
    const programs = [
      {
        retailerName: 'ikea',
        programName: 'IKEA US Affiliate Program',
        commissionRate: '4.50',
        baseUrl: 'https://www.ikea.com',
        affiliateId: 'DEMO-homevisionai-20', // Replace with Home Vision AI's real affiliate ID
        trackingParameter: 'tag',
        region: 'US',
        notes: 'DEMO: IKEA US affiliate program - 4.5% commission revenue for Home Vision AI. Replace with real affiliate ID.'
      },
      {
        retailerName: 'wayfair',
        programName: 'Wayfair US Professional Program', 
        commissionRate: '8.00',
        baseUrl: 'https://www.wayfair.com',
        affiliateId: 'DEMO-homevisionai_wayfair', // Replace with real affiliate ID
        trackingParameter: 'refid',
        region: 'US',
        notes: 'DEMO: Wayfair US affiliate program - 8% commission. Replace affiliateId with real ID.'
      },
      {
        retailerName: 'amazon',
        programName: 'Amazon Associates US',
        commissionRate: '3.00',
        baseUrl: 'https://www.amazon.com',
        affiliateId: 'DEMO-homevisionai-20', // Replace with real affiliate ID
        trackingParameter: 'tag',
        region: 'US',
        notes: 'DEMO: Amazon Associates US - 3% commission. Replace affiliateId with real ID.'
      },
      {
        retailerName: 'home depot',
        programName: 'Home Depot US Affiliate Program',
        commissionRate: '5.00',
        baseUrl: 'https://www.homedepot.com',
        affiliateId: 'homevisionai_hd',
        trackingParameter: 'cm_mmc',
        region: 'US',
        notes: 'Home Depot US affiliate program - 5% commission on home improvement'
      },
      {
        retailerName: 'lowes',
        programName: 'Lowes US Affiliate Program',
        commissionRate: '4.00',
        baseUrl: 'https://www.lowes.com',
        affiliateId: 'homevisionai_lowes',
        trackingParameter: 'cm_mmc',
        region: 'US',
        notes: 'Lowes US affiliate program - 4% commission on home improvement'
      },
      
      // Canadian affiliate programs
      {
        retailerName: 'ikea',
        programName: 'IKEA Canada Affiliate Program',
        commissionRate: '4.50',
        baseUrl: 'https://www.ikea.com/ca',
        affiliateId: 'homevisionai_ca',
        trackingParameter: 'tag',
        region: 'Canada',
        notes: 'IKEA Canada affiliate program - 4.5% commission on furniture'
      },
      {
        retailerName: 'wayfair',
        programName: 'Wayfair Canada Program',
        commissionRate: '7.00',
        baseUrl: 'https://www.wayfair.ca',
        affiliateId: 'homevisionai_wayfair_ca',
        trackingParameter: 'refid',
        region: 'Canada',
        notes: 'Wayfair Canada affiliate program - 7% commission on home goods'
      },
      {
        retailerName: 'amazon',
        programName: 'Amazon Associates Canada',
        commissionRate: '3.50',
        baseUrl: 'https://www.amazon.ca',
        affiliateId: 'hvaiapps-20',
        trackingParameter: 'tag',
        region: 'Canada',
        notes: 'REAL LIVE ACCOUNT: Amazon Associates Canada - 3.5% commission on furniture & home goods - hvaiapps-20'
      },
      {
        retailerName: 'canadian tire',
        programName: 'Canadian Tire Affiliate Program',
        commissionRate: '6.00',
        baseUrl: 'https://www.canadiantire.ca',
        affiliateId: 'homevisionai_ct',
        trackingParameter: 'ref',
        region: 'Canada',
        notes: 'Canadian Tire affiliate program - 6% commission on home & garden'
      },
      {
        retailerName: 'home depot',
        programName: 'Home Depot Canada Affiliate Program',
        commissionRate: '4.50',
        baseUrl: 'https://www.homedepot.ca',
        affiliateId: 'homevisionai_hd_ca',
        trackingParameter: 'cm_mmc',
        region: 'Canada',
        notes: 'Home Depot Canada affiliate program - 4.5% commission on home improvement'
      },
      {
        retailerName: 'costco',
        programName: 'Costco Canada Affiliate Program',
        commissionRate: '2.50',
        baseUrl: 'https://www.costco.ca',
        affiliateId: 'homevisionai_costco_ca',
        trackingParameter: 'ref',
        region: 'Canada',
        notes: 'Costco Canada affiliate program - 2.5% commission on home goods'
      },
      {
        retailerName: 'rona',
        programName: 'RONA Affiliate Program',
        commissionRate: '5.50',
        baseUrl: 'https://www.rona.ca',
        affiliateId: 'homevisionai_rona',
        trackingParameter: 'ref',
        region: 'Canada',
        notes: 'RONA affiliate program - 5.5% commission on home improvement'
      },
      {
        retailerName: 'leon\'s',
        programName: 'Leon\'s Furniture Affiliate Program',
        commissionRate: '7.50',
        baseUrl: 'https://www.leons.ca',
        affiliateId: 'homevisionai_leons',
        trackingParameter: 'ref',
        region: 'Canada',
        notes: 'Leon\'s Furniture affiliate program - 7.5% commission on furniture'
      }
    ];
    
    // Create affiliate programs if they don't exist
    for (const programData of programs) {
      const existing = await storage.getAffiliateProgramByRetailerAndRegion(programData.retailerName, programData.region);
      if (!existing) {
        await storage.createAffiliateProgram(programData);
        console.log(`✅ Created DEMO affiliate program for ${programData.retailerName} ${programData.region} (${programData.commissionRate}% revenue for Home Vision AI)`);
      }
    }
    
    console.log('Affiliate programs initialized - Amazon Canada is LIVE with real associate ID hvaiapps-20. Other programs are demo placeholders.');
  } catch (error) {
    console.error('Error initializing affiliate programs:', error);
  }
}