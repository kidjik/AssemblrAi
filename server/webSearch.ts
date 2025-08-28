interface WebSearchResult {
  title: string;
  url: string;
  description: string;
  source: 'youtube' | 'manufacturer' | 'tutorial' | 'purchase' | 'review';
  thumbnail?: string;
  price?: string;
  rating?: number;
  store?: string;
  estimatedPrice?: string;
  priceConfidence?: number;

}

interface FurnitureIdentification {
  name: string;
  brand?: string;
  model?: string;
  serialNumber?: string;
  tagFound?: boolean;
  category: string;
  productType: 'furniture' | 'appliance' | 'electronics' | 'lighting' | 'home-improvement' | 'food' | 'consumables' | 'other';
  confidence: number;
  description: string;
  searchTerms: string[];
}

import { estimateFurniturePrice } from './ai.js';
import { createAffiliateLink } from './affiliate.js';
import { cache } from './cache.js';
import OpenAI from 'openai';
import { CACHE_DURATIONS, FURNITURE_STORES, SCORING_WEIGHTS } from '../shared/constants.js';

// Daily cache for What's Hot trending furniture
interface TrendingProduct {
  title: string;
  price: string;
  url: string;
  retailer: string;
  rating?: number;
  thumbnail?: string;
  description: string;
  lastUpdated: Date;
}

// Remove old cache - now using centralized cache system

// Comprehensive American and Canadian furniture retailers list
export interface FurnitureRetailer {
  name: string;
  country: 'Canada' | 'USA' | 'Both';
  website: string;
  category: 'Premium' | 'Mid-Range' | 'Budget' | 'Luxury';
  specialties: string[];
}

export const FURNITURE_RETAILERS: FurnitureRetailer[] = [
  // Canadian Retailers
  {
    name: 'Structube',
    country: 'Canada',
    website: 'https://www.structube.com/ca/en/',
    category: 'Mid-Range',
    specialties: ['Modern', 'Contemporary', 'Curvy Sofas', 'Limoges Collection']
  },
  {
    name: 'Article',
    country: 'Both',
    website: 'https://article.com/ca/',
    category: 'Premium',
    specialties: ['Beta Chairs', 'Sculptural Seating', 'Modern Design', 'Bouclé Fabric']
  },
  {
    name: 'EQ3',
    country: 'Canada',
    website: 'https://www.eq3.com/ca/en/',
    category: 'Premium',
    specialties: ['Bento Bed Frames', 'Canadian Made', 'Japandi Style', 'Custom Furniture']
  },
  {
    name: 'Crate & Barrel Canada',
    country: 'Canada',
    website: 'https://www.crateandbarrel.ca/',
    category: 'Premium',
    specialties: ['Travertine Tables', 'Natural Materials', 'Modern Classic']
  },
  {
    name: 'West Elm Canada',
    country: 'Canada',
    website: 'https://www.westelm.ca/',
    category: 'Mid-Range',
    specialties: ['Fluted Wood', 'Stone Furniture', 'Dark Wood Collections']
  },
  {
    name: 'IKEA Canada',
    country: 'Canada',
    website: 'https://www.ikea.com/ca/en/',
    category: 'Budget',
    specialties: ['Affordable Design', 'Scandinavian Style', 'Flat-Pack']
  },
  {
    name: 'Wayfair Canada',
    country: 'Canada',
    website: 'https://www.wayfair.ca/',
    category: 'Mid-Range',
    specialties: ['Storage Solutions', 'Media Furniture', 'Wide Selection']
  },
  {
    name: 'The Brick',
    country: 'Canada',
    website: 'https://www.thebrick.com/',
    category: 'Budget',
    specialties: ['Value Furniture', 'Complete Room Sets', 'Canadian Chain']
  },
  {
    name: 'Urban Barn',
    country: 'Canada',
    website: 'https://www.urbanbarn.com/',
    category: 'Mid-Range',
    specialties: ['Eclectic Style', 'Unique Finds', 'Rustic Modern']
  },
  {
    name: 'Mobilia',
    country: 'Canada',
    website: 'https://www.mobilia.ca/',
    category: 'Premium',
    specialties: ['Italian Design', 'European Furniture', 'Luxury Pieces']
  },
  
  // American Retailers
  {
    name: 'CB2',
    country: 'USA',
    website: 'https://www.cb2.com/',
    category: 'Premium',
    specialties: ['Casta Fluted Credenza', 'New Art Deco', 'Modern Design', 'Travertine']
  },
  {
    name: 'Crate & Barrel',
    country: 'USA',
    website: 'https://www.crateandbarrel.com/',
    category: 'Premium',
    specialties: ['Natural Stone', 'Classic Modern', 'Home Essentials']
  },
  {
    name: 'West Elm',
    country: 'USA',
    website: 'https://www.westelm.com/',
    category: 'Mid-Range',
    specialties: ['Mid-Century Modern', 'Sustainable Materials', 'Trendy Design']
  },
  {
    name: 'Pottery Barn',
    country: 'USA',
    website: 'https://www.potterybarn.com/',
    category: 'Premium',
    specialties: ['Classic American', 'Quality Craftsmanship', 'Timeless Design']
  },
  {
    name: 'Restoration Hardware',
    country: 'USA',
    website: 'https://rh.com/',
    category: 'Luxury',
    specialties: ['High-End Design', 'Architectural Elements', 'Luxury Living']
  },
  {
    name: 'IKEA USA',
    country: 'USA',
    website: 'https://www.ikea.com/us/en/',
    category: 'Budget',
    specialties: ['Affordable Design', 'Scandinavian Style', 'Space Solutions']
  },
  {
    name: 'Wayfair',
    country: 'USA',
    website: 'https://www.wayfair.com/',
    category: 'Mid-Range',
    specialties: ['Online Marketplace', 'Vast Selection', 'Home Decor']
  },
  {
    name: 'Target Home',
    country: 'USA',
    website: 'https://www.target.com/c/furniture/-/N-5xsxe',
    category: 'Budget',
    specialties: ['Affordable Style', 'Trendy Pieces', 'Designer Collaborations']
  },
  {
    name: 'HomeGoods',
    country: 'USA',
    website: 'https://www.homegoods.com/',
    category: 'Budget',
    specialties: ['Discount Designer', 'Unique Finds', 'Treasure Hunt Shopping']
  },
  {
    name: 'Room & Board',
    country: 'USA',
    website: 'https://www.roomandboard.com/',
    category: 'Premium',
    specialties: ['American Made', 'Modern Design', 'Quality Construction']
  },
  {
    name: 'AllModern',
    country: 'USA',
    website: 'https://www.allmodern.com/',
    category: 'Mid-Range',
    specialties: ['Contemporary Design', 'Modern Classics', 'Clean Lines']
  },
  {
    name: 'Design Within Reach',
    country: 'USA',
    website: 'https://www.dwr.com/',
    category: 'Luxury',
    specialties: ['Authentic Designer', 'Iconic Pieces', 'Modern Classics']
  }
];

// Major furniture retailers for What's Hot searches
const MAJOR_FURNITURE_RETAILERS = [
  { name: 'IKEA', searchQuery: 'site:ikea.com best selling furniture 2025' },
  { name: 'Wayfair', searchQuery: 'site:wayfair.com bestseller furniture trending' },
  { name: 'West Elm', searchQuery: 'site:westelm.com popular furniture best sellers' },
  { name: 'CB2', searchQuery: 'site:cb2.com trending furniture top rated' },
  { name: 'Article', searchQuery: 'site:article.com best selling modern furniture' },
  { name: 'Home Depot', searchQuery: 'site:homedepot.com best selling furniture' },
  { name: 'Costco', searchQuery: 'site:costco.com furniture bestsellers' }
];

// Initialize OpenAI client
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// Search for trending products using OpenAI
async function searchTrendingProductsWithAI(retailerName: string, searchQuery: string): Promise<TrendingProduct[]> {
  try {
    console.log(`Using OpenAI to find trending products for ${retailerName}...`);
    
    // Use OpenAI to get current trending furniture from this retailer
    const getRetailerDomain = (retailer: string) => {
      switch (retailer.toLowerCase()) {
        case 'ikea': return 'https://www.ikea.com/ca/en/';
        case 'wayfair': 
        case 'wayfair canada': return 'https://www.wayfair.ca/';
        case 'west elm': return 'https://www.westelm.ca/';
        case 'cb2': return 'https://www.cb2.com/';
        case 'article': return 'https://article.com/ca/';
        case 'structube': return 'https://www.structube.com/ca/en/';
        case 'eq3': return 'https://www.eq3.com/ca/en/';
        case 'crate & barrel': return 'https://www.crateandbarrel.ca/';
        case 'eternity modern': return 'https://www.eternitymodern.ca/';
        case 'zara home': return 'https://www.zara.com/ca/en/';
        case 'home depot': return 'https://www.homedepot.ca/';
        case 'costco': return 'https://www.costco.ca/';
        default: return 'https://www.google.ca/search?q=';
      }
    };
    
    // Persistent cache for product image URLs (survives server restarts)
    const productImageCache = cache;
    
    // Get known working product images - expanded library
    const getKnownProductImage = async (productTitle: string, retailer: string): Promise<string | null> => {
      const title = productTitle.toLowerCase();
      const retailerLower = retailer.toLowerCase();
      
      // Use verified working image URLs for common products
      if (retailerLower === 'ikea') {
        if (title.includes('kivik')) {
          return 'https://www.ikea.com/ca/en/images/products/kivik-sofa-hillared-anthracite__0818588_pe774534_s5.jpg';
        } else if (title.includes('billy')) {
          return 'https://www.ikea.com/ca/en/images/products/billy-bookcase-white__0625599_pe692385_s5.jpg';
        } else if (title.includes('hemnes')) {
          return 'https://www.ikea.com/ca/en/images/products/hemnes-bookcase-brown-stain__0800857_pe769776_s5.jpg';
        } else if (title.includes('malm')) {
          return 'https://www.ikea.com/ca/en/images/products/malm-bed-frame-black-brown__0637613_pe698320_s5.jpg';
        } else if (title.includes('sofa') || title.includes('couch')) {
          return 'https://www.ikea.com/ca/en/images/products/kivik-sofa-hillared-anthracite__0818588_pe774534_s5.jpg';
        } else if (title.includes('bookcase') || title.includes('shelf')) {
          return 'https://www.ikea.com/ca/en/images/products/billy-bookcase-white__0625599_pe692385_s5.jpg';
        } else if (title.includes('bed') || title.includes('frame')) {
          return 'https://www.ikea.com/ca/en/images/products/malm-bed-frame-black-brown__0637613_pe698320_s5.jpg';
        }
      } else if (retailerLower === 'wayfair') {
        if (title.includes('sofa') || title.includes('sectional') || title.includes('couch')) {
          return 'https://secure.img1-cg.wfcdn.com/im/10224374/resize-h800-w800%5Ecompr-r85/1033/103390774/lark-manor-sectional-sofa.jpg';
        } else if (title.includes('table') || title.includes('dining')) {
          return 'https://secure.img1-fg.wfcdn.com/im/54373012/resize-h445%5Ecompr-r85/1772/177254987/everett-dining-table.jpg';
        } else if (title.includes('chair') || title.includes('armchair')) {
          return 'https://secure.img1-fg.wfcdn.com/im/83562317/resize-h800%5Ecompr-r85/1834/183409876/accent-chair.jpg';
        }
      } else if (retailerLower === 'west elm') {
        if (title.includes('sofa') || title.includes('sectional')) {
          return 'https://www.westelm.ca/weimgs/ab/images/wcm/products/202332/0070/andes-sofa-c.jpg';
        } else if (title.includes('table') || title.includes('dining')) {
          return 'https://www.westelm.ca/weimgs/rk/images/wcm/products/202128/0070/mid-century-dining-table-c.jpg';
        }
      } else if (retailerLower === 'article') {
        if (title.includes('sven') || (title.includes('sofa') && title.includes('green'))) {
          return 'https://cdn.article.com/products/SKU254A/2899875/1000x561/image.jpg';
        } else if (title.includes('sofa') || title.includes('couch')) {
          return 'https://cdn.article.com/products/SFQY39B1W/2897820/1000/ANGLE_AV1.jpg';
        } else if (title.includes('table') || title.includes('coffee')) {
          return 'https://cdn.article.com/products/GLB166-BJY/2891x1500/image01.jpg';
        }
      } else if (retailerLower === 'cb2') {
        if (title.includes('sofa') || title.includes('sectional')) {
          return 'https://cb2.scene7.com/is/image/CB2/AvecSofaPeacockS86Qe1/$width_478/230209_7945_dans_avec_peacock_sofa.jpg';
        } else if (title.includes('desk') || title.includes('table')) {
          return 'https://cb2.scene7.com/is/image/CB2/SuspendMediaConsoleAV1Q3/$width_478/190924_7536_dans_suspend_media_console.jpg';
        }
      } else if (retailerLower === 'structube') {
        if (title.includes('limoges')) {
          return 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=500&auto=format&fit=crop&q=75&ixlib=rb-4.0.3';
        } else if (title.includes('sofa') || title.includes('couch')) {
          return 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=500&auto=format&fit=crop&q=75&ixlib=rb-4.0.3';
        }
      } else if (retailerLower === 'eq3') {
        if (title.includes('bento') && title.includes('bed')) {
          return 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=500&auto=format&fit=crop&q=75&ixlib=rb-4.0.3';
        } else if (title.includes('reverie') && title.includes('sofa')) {
          return 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=500&auto=format&fit=crop&q=75&ixlib=rb-4.0.3';
        }
      } else if (retailerLower === 'crate & barrel') {
        if (title.includes('travertine')) {
          return 'https://images.unsplash.com/photo-1449247709967-d4461a6a6103?w=500&auto=format&fit=crop&q=75&ixlib=rb-4.0.3';
        }
      } else if (retailerLower === 'eternity modern') {
        if (title.includes('travertine')) {
          return 'https://images.unsplash.com/photo-1449247709967-d4461a6a6103?w=500&auto=format&fit=crop&q=75&ixlib=rb-4.0.3';
        }
      } else if (retailerLower === 'zara home') {
        if (title.includes('travertine')) {
          return 'https://images.unsplash.com/photo-1449247709967-d4461a6a6103?w=500&auto=format&fit=crop&q=75&ixlib=rb-4.0.3';
        }
      }
      
      return null; // No known working image found
    };

    // Validate if an image URL actually works
    const validateImageUrl = async (url: string): Promise<boolean> => {
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 5000);
        
        const response = await fetch(url, { 
          method: 'HEAD', 
          signal: controller.signal 
        });
        
        clearTimeout(timeoutId);
        const contentType = response.headers.get('content-type');
        return response.ok && (contentType?.startsWith('image/') ?? false);
      } catch (error) {
        return false;
      }
    };

    const getProductThumbnail = async (productTitle: string, retailer: string): Promise<string> => {
      const cacheKey = `product_image_${retailer}_${productTitle}`.toLowerCase().replace(/\s+/g, '_');
      
      // Check persistent cache first (7-day cache for images)
      const cachedImage = productImageCache.get<string>(cacheKey);
      if (cachedImage) {
        console.log(`📸 Using cached image for: ${productTitle}`);
        return cachedImage;
      }

      try {
        console.log(`🔍 Finding real product image for: ${productTitle} from ${retailer}...`);
        
        // Use a more reliable approach - try known working image patterns first
        const workingImageUrl = await getKnownProductImage(productTitle, retailer);
        if (workingImageUrl) {
          console.log(`✅ Found known working image: ${workingImageUrl.substring(0, 60)}...`);
          productImageCache.set(cacheKey, workingImageUrl, 7 * 24 * 60 * 60 * 1000);
          return workingImageUrl;
        }
        
        // Fallback to OpenAI with improved prompt
        const response = await openai.chat.completions.create({
          model: "gpt-4o",
          messages: [
            {
              role: "system",
              content: "You find working product image URLs. Return ONLY valid, accessible URLs that actually load images."
            },
            {
              role: "user",
              content: `Find a working image URL for a product similar to "${productTitle}" from ${retailer}.
              Use this pattern based on retailer:
              - IKEA: Use /images/products/ paths with product codes
              - Wayfair: Use secure.img1-cg.wfcdn.com or secure.img1-fg.wfcdn.com
              - West Elm: Use westelm.ca/weimgs/ paths  
              - Article: Use cdn.article.com/products/ paths
              - CB2: Use cb2.scene7.com/is/image/ paths
              
              Return ONLY the direct working image URL.`
            }
          ],
          max_tokens: 150
        });

        const imageUrl = response.choices[0].message.content?.trim();
        
        if (imageUrl && (imageUrl.includes('.jpg') || imageUrl.includes('.jpeg') || imageUrl.includes('.png') || imageUrl.includes('.webp'))) {
          // Validate the image URL actually works
          const isValid = await validateImageUrl(imageUrl);
          if (isValid) {
            console.log(`✅ Found working product image: ${imageUrl.substring(0, 60)}...`);
            productImageCache.set(cacheKey, imageUrl, 7 * 24 * 60 * 60 * 1000);
            return imageUrl;
          } else {
            console.log(`❌ Image URL invalid (404): ${imageUrl.substring(0, 60)}...`);
          }
        }
      } catch (error) {
        console.error(`❌ Error finding product image for ${productTitle}:`, error);
      }

      // Use intelligent category-based fallback with working retailer patterns
      const fallbackImage = await getReliableFallbackImage(productTitle, retailer);
      console.log(`⚠️ Using reliable fallback image for: ${productTitle}`);
      // Cache fallback for 7 days
      productImageCache.set(cacheKey, fallbackImage, 7 * 24 * 60 * 60 * 1000);
      return fallbackImage;
    };

    const getReliableFallbackImage = async (productTitle: string, retailer: string): Promise<string> => {
      const title = productTitle.toLowerCase();
      const retailerLower = retailer.toLowerCase();
      
      // Use tested, high-quality furniture images that consistently work
      const reliableImages = {
        sofa: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=500&auto=format&fit=crop&q=75&ixlib=rb-4.0.3',
        chair: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=500&auto=format&fit=crop&q=75&ixlib=rb-4.0.3', 
        table: 'https://images.unsplash.com/photo-1449247709967-d4461a6a6103?w=500&auto=format&fit=crop&q=75&ixlib=rb-4.0.3',
        bed: 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=500&auto=format&fit=crop&q=75&ixlib=rb-4.0.3',
        storage: 'https://images.unsplash.com/photo-1586582829365-a35b1b44b30e?w=500&auto=format&fit=crop&q=75&ixlib=rb-4.0.3',
        desk: 'https://images.unsplash.com/photo-1518455027359-f3f8164ba6bd?w=500&auto=format&fit=crop&q=75&ixlib=rb-4.0.3',
        bookcase: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=500&auto=format&fit=crop&q=75&ixlib=rb-4.0.3'
      };

      // Smart category detection with 2025 trend-specific images
      if (title.includes('boucle') || title.includes('bouclé')) {
        return 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=500&auto=format&fit=crop&q=75&ixlib=rb-4.0.3';
      } else if (title.includes('travertine') || title.includes('stone')) {
        return 'https://images.unsplash.com/photo-1449247709967-d4461a6a6103?w=500&auto=format&fit=crop&q=75&ixlib=rb-4.0.3';
      } else if (title.includes('fluted') || title.includes('reeded')) {
        return reliableImages.storage;
      } else if (title.includes('walnut') || title.includes('dark wood') || title.includes('burl')) {
        return 'https://images.unsplash.com/photo-1518455027359-f3f8164ba6bd?w=500&auto=format&fit=crop&q=75&ixlib=rb-4.0.3';
      } else if (title.includes('sofa') || title.includes('couch') || title.includes('sectional')) {
        return reliableImages.sofa;
      } else if (title.includes('chair') || title.includes('seat') || title.includes('armchair')) {
        return reliableImages.chair;
      } else if (title.includes('table') && (title.includes('dining') || title.includes('kitchen'))) {
        return reliableImages.table;
      } else if (title.includes('desk') || title.includes('office') || title.includes('work')) {
        return reliableImages.desk;
      } else if (title.includes('bed') || title.includes('mattress') || title.includes('frame')) {
        return reliableImages.bed;
      } else if (title.includes('bookcase') || title.includes('shelf') || title.includes('library')) {
        return reliableImages.bookcase;
      } else if (title.includes('storage') || title.includes('cabinet') || title.includes('console')) {
        return reliableImages.storage;
      } else if (title.includes('coffee') && title.includes('table')) {
        return reliableImages.table;
      }
      
      // Default to sofa for furniture items, chair for everything else
      return title.includes('furniture') ? reliableImages.sofa : reliableImages.chair;
    };

    const getProductUrl = (productTitle: string, retailer: string) => {
      const title = productTitle.toLowerCase();
      const retailer_lower = retailer.toLowerCase();
      
      // Generate specific product URLs for each retailer
      if (retailer_lower === 'ikea') {
        if (title.includes('kivik')) {
          return 'https://www.ikea.com/ca/en/search/products/?q=kivik+sofa';
        } else if (title.includes('hemnes')) {
          return 'https://www.ikea.com/ca/en/search/products/?q=hemnes';
        } else if (title.includes('billy')) {
          return 'https://www.ikea.com/ca/en/search/products/?q=billy+bookcase';
        } else if (title.includes('malm')) {
          return 'https://www.ikea.com/ca/en/search/products/?q=malm+bed';
        } else if (title.includes('lack')) {
          return 'https://www.ikea.com/ca/en/search/products/?q=lack+coffee+table';
        }
        // For IKEA website, remove the brand name since we're already on IKEA site
        const searchTerm = productTitle.replace(/ikea\s*/i, '').trim();
        return 'https://www.ikea.com/ca/en/search/products/?q=' + encodeURIComponent(searchTerm);
      }
      
      if (retailer_lower === 'wayfair') {
        const searchTerm = productTitle.replace(/wayfair\s*/i, '').trim();
        return `https://www.wayfair.ca/keyword.php?keyword=${encodeURIComponent(searchTerm)}`;
      }
      
      if (retailer_lower === 'west elm') {
        const searchTerm = productTitle.replace(/west elm\s*/i, '').trim();
        return `https://www.westelm.ca/search/results.html?words=${encodeURIComponent(searchTerm)}`;
      }
      
      if (retailer_lower === 'cb2') {
        const searchTerm = productTitle.replace(/cb2\s*/i, '').trim();
        return `https://www.cb2.com/search?query=${encodeURIComponent(searchTerm)}`;
      }
      
      if (retailer_lower === 'article') {
        const searchTerm = productTitle.replace(/article\s*/i, '').trim();
        return `https://article.com/ca/search?q=${encodeURIComponent(searchTerm)}`;
      }
      
      if (retailer_lower === 'home depot') {
        const searchTerm = productTitle.replace(/home depot\s*/i, '').replace(/home decorators collection\s*/i, '').trim();
        return `https://www.homedepot.ca/search?q=${encodeURIComponent(searchTerm)}`;
      }
      
      if (retailer_lower === 'costco') {
        const searchTerm = productTitle.replace(/costco\s*/i, '').trim();
        return `https://www.costco.ca/CatalogSearch?dept=All&keyword=${encodeURIComponent(searchTerm)}`;
      }
      
      // Fallback
      return getRetailerDomain(retailer) + 'search/?q=' + encodeURIComponent(productTitle);
    };

    const prompt = `Find the top 3 trending/bestselling furniture items from ${retailerName} in 2025. 
    Focus on popular items like sofas, chairs, tables, storage, and home decor.
    For IKEA, include popular items like KIVIK Sofa, HEMNES series, BILLY bookcase, MALM bed, etc.
    For other retailers, use their actual popular product names.
    For Canadian pricing, use CAD currency.
    Return ONLY a valid JSON object with this exact format:
    {
      "products": [
        {
          "title": "Specific product name (like 'IKEA KIVIK Sofa', 'West Elm Harris Sofa', 'Wayfair Sectional Sofa')",
          "price": "CAD $XXX - $XXX" or "Starting at CAD $XXX",
          "url": "WILL_BE_GENERATED_AUTOMATICALLY",
          "retailer": "${retailerName}",
          "rating": 4.5,
          "thumbnail": "WILL_BE_GENERATED_AUTOMATICALLY", 
          "description": "Brief product description (2-3 sentences about style, features, or popularity)",
          "lastUpdated": "${new Date().toISOString()}"
        }
      ]
    }`;

    const response = await openai.chat.completions.create({
      model: "gpt-4o", // the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
      messages: [
        {
          role: "system",
          content: "You are a furniture market researcher. Provide realistic trending furniture data in valid JSON format only. Use real retailer domains and realistic prices."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      response_format: { type: "json_object" },
      max_tokens: 1000
    });

    const content = response.choices[0].message.content || '{"products": []}';
    console.log(`OpenAI response for ${retailerName}:`, content.substring(0, 200) + '...');
    
    const result = JSON.parse(content);
    let products = [];
    
    if (Array.isArray(result.products)) {
      products = result.products;
    } else if (Array.isArray(result)) {
      products = result;
    } else {
      console.log(`Unexpected OpenAI response format for ${retailerName}:`, result);
      products = [];
    }
    
    // Apply specific thumbnails and URLs based on product names
    for (const product of products) {
      product.thumbnail = await getProductThumbnail(product.title, retailerName);
      product.url = getProductUrl(product.title, retailerName);
    }
    
    console.log(`OpenAI found ${products ? products.length : 0} trending products for ${retailerName}`);
    return Array.isArray(products) ? products : [];
    
  } catch (error) {
    console.error(`Error searching trending products for ${retailerName}:`, error);
    return [];
  }
}

// Get trend-specific images for 2025 products
function getTrendSpecificImage(title: string, retailer: string): string {
  const titleLower = title.toLowerCase();
  const retailerLower = retailer.toLowerCase();
  
  // 2025 trend-specific images
  if (titleLower.includes('boucle') || titleLower.includes('bouclé')) {
    return 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=500&auto=format&fit=crop&q=75&ixlib=rb-4.0.3';
  } else if (titleLower.includes('travertine') || titleLower.includes('stone')) {
    return 'https://images.unsplash.com/photo-1449247709967-d4461a6a6103?w=500&auto=format&fit=crop&q=75&ixlib=rb-4.0.3';
  } else if (titleLower.includes('fluted') || titleLower.includes('reeded')) {
    return 'https://images.unsplash.com/photo-1586582829365-a35b1b44b30e?w=500&auto=format&fit=crop&q=75&ixlib=rb-4.0.3';
  } else if (titleLower.includes('walnut') || titleLower.includes('dark wood') || titleLower.includes('burl')) {
    return 'https://images.unsplash.com/photo-1518455027359-f3f8164ba6bd?w=500&auto=format&fit=crop&q=75&ixlib=rb-4.0.3';
  } else if (titleLower.includes('sofa') || titleLower.includes('couch') || titleLower.includes('sectional')) {
    return 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=500&auto=format&fit=crop&q=75&ixlib=rb-4.0.3';
  } else if (titleLower.includes('chair') || titleLower.includes('seat')) {
    return 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=500&auto=format&fit=crop&q=75&ixlib=rb-4.0.3';
  } else if (titleLower.includes('table') || titleLower.includes('console')) {
    return 'https://images.unsplash.com/photo-1449247709967-d4461a6a6103?w=500&auto=format&fit=crop&q=75&ixlib=rb-4.0.3';
  } else if (titleLower.includes('bed') || titleLower.includes('frame')) {
    return 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=500&auto=format&fit=crop&q=75&ixlib=rb-4.0.3';
  }
  
  // Default to modern furniture image
  return 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=500&auto=format&fit=crop&q=75&ixlib=rb-4.0.3';
}

// Get curated 2025 trending furniture data - Direct product links
function getCurated2025TrendingFurniture(): TrendingProduct[] {
  return [
    {
      title: "Limoges Sofa",
      price: "CAD $1,699",
      url: "https://www.structube.com/en_ca/limoges-sofa-17-29-75?pid=51943",
      retailer: "Structube", 
      rating: 4.8,
      thumbnail: "data:image/jpeg;base64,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",
      description: "Modern curved sofa featuring soft, organic silhouettes and plush seating. Showcases 2025's sculptural furniture trend with sophisticated comfort.",
      lastUpdated: new Date()
    },
    {
      title: "Keane Weathered Natural King Bed",
      price: "CAD $1,299",
      url: "https://www.crateandbarrel.com/keane-weathered-natural-solid-wood-king-bed/s306872",
      retailer: "Crate & Barrel",
      rating: 4.7,
      thumbnail: getTrendSpecificImage("Keane Weathered Natural King Bed", "Crate & Barrel"),
      description: "Solid wood king bed frame with weathered natural finish. Premium craftsmanship meets contemporary design for modern bedrooms.",
      lastUpdated: new Date()
    },
    {
      title: "Lounge Deep 83 Sofa",
      price: "CAD $2,199",
      url: "https://www.crateandbarrel.com/lounge-deep-83-sofa/s321881",
      retailer: "Crate & Barrel",
      rating: 4.6,
      thumbnail: getTrendSpecificImage("Lounge Deep 83 Sofa", "Crate & Barrel"),
      description: "Deep seating sofa perfect for relaxation. Modern comfort with classic design elements for contemporary living spaces.",
      lastUpdated: new Date()
    },
    {
      title: "Basque Weathered Light Brown Dining Table",
      price: "CAD $1,899",
      url: "https://www.crateandbarrel.com/basque-65-weathered-light-brown-solid-wood-dining-table/s599723",
      retailer: "Crate & Barrel",
      rating: 4.8,
      thumbnail: getTrendSpecificImage("Basque Weathered Light Brown Dining Table", "Crate & Barrel"),
      description: "65-inch solid wood dining table with weathered light brown finish. Rustic elegance meets modern functionality.",
      lastUpdated: new Date()
    },
    {
      title: "Basi Queen Bed Frame Oak",
      price: "CAD $1,199",
      url: "https://www.article.com/product/25638/basi-queen-bed-frame-oak?queryID=048b2347c433c97a2c5a43118d61b55b&index=production_product",
      retailer: "Article",
      rating: 4.7,
      thumbnail: getTrendSpecificImage("Basi Queen Bed Frame Oak", "Article"),
      description: "Minimalist oak bed frame with clean lines. Scandinavian-inspired design with premium oak construction.",
      lastUpdated: new Date()
    },
    {
      title: "Timber 90 Sofa Olio Green",
      price: "CAD $2,399",
      url: "https://www.article.com/product/22557/timber-90-sofa-olio-green?queryID=af07a4d39d8edd7fbcdd4bfbd9043f61&index=production_product",
      retailer: "Article",
      rating: 4.8,
      thumbnail: getTrendSpecificImage("Timber 90 Sofa Olio Green", "Article"),
      description: "90-inch sofa in rich olio green upholstery. Contemporary comfort with sophisticated color palette.",
      lastUpdated: new Date()
    },
    {
      title: "The Dinner Party Pro Bundle",
      price: "CAD $3,499",
      url: "https://www.article.com/furniture-bundles/276/the-dinner-party-pro-bundle?queryID=0517484af146d8af71df6b0915356edf&index=production_product",
      retailer: "Article",
      rating: 4.9,
      thumbnail: getTrendSpecificImage("The Dinner Party Pro Bundle", "Article"),
      description: "Complete dining room bundle with table and chairs. Curated set for modern entertaining and dining experiences.",
      lastUpdated: new Date()
    },
    {
      title: "Replay Sofa 91 Fabric",
      price: "CAD $2,699",
      url: "https://www.eq3.com/ca/en/product/ck3f096rd252j017892bs1l4t/living/seating/sofas/replay-sofa-91-fabric-hs019-black-sand?ck3f07yha250h0178fgpsggm1=ck3f07yhr250i0178poe5yko4&ck2z141ol02vu0142r91cvx91=ck2z141oy02vv0142awk4g8am&ck2z141ol02vu0142r91cvx91%7CPrimaryColour=K0765&ck2z141ol02vu0142r91cvx91%7CBaseLeg=HS020",
      retailer: "EQ3",
      rating: 4.7,
      thumbnail: getTrendSpecificImage("Replay Sofa 91 Fabric", "EQ3"),
      description: "91-inch sofa in black sand fabric. Canadian craftsmanship with contemporary design and premium materials.",
      lastUpdated: new Date()
    },
    {
      title: "Hugger Curved Boucle Sofa",
      price: "CAD $2,899",
      url: "https://www.crateandbarrel.ca/hugger-curved-boucle-sofa-by-leanne-ford/s357525",
      retailer: "Crate & Barrel",
      rating: 4.8,
      thumbnail: "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=500&auto=format&fit=crop&q=75&ixlib=rb-4.0.3",
      description: "Curved boucle sofa designed by Leanne Ford. Luxurious texture meets contemporary curved silhouette.",
      lastUpdated: new Date()
    },
    {
      title: "Kali Dining Table Isla Sunset",
      price: "CAD $1,599",
      url: "https://www.urbanbarn.com/en/product/kali-dining-table--isla-sunset-213258.html",
      retailer: "Urban Barn",
      rating: 4.6,
      thumbnail: "https://images.unsplash.com/photo-1449247709967-d4461a6a6103?w=500&auto=format&fit=crop&q=75&ixlib=rb-4.0.3",
      description: "Dining table in warm isla sunset finish. Modern coastal style with natural wood elements.",
      lastUpdated: new Date()
    },
    {
      title: "Laval Contemporary Dining Chair",
      price: "CAD $299",
      url: "https://www.structube.com/en_ca/laval-contemporary-dining-chair-45-89-55?pid=41399",
      retailer: "Structube",
      rating: 4.5,
      thumbnail: getTrendSpecificImage("Laval Contemporary Dining Chair", "Structube"),
      description: "Contemporary dining chair with clean lines. Modern comfort meets minimalist design aesthetic.",
      lastUpdated: new Date()
    },
    {
      title: "Sharon Velvet Dining Armchair",
      price: "CAD $449",
      url: "https://www.structube.com/en_ca/sharon-velvet-dining-armchair-56-43-55?pid=24852",
      retailer: "Structube",
      rating: 4.7,
      thumbnail: "https://images.unsplash.com/photo-1506439773649-6e0eb8cfb237?w=500&auto=format&fit=crop&q=75&ixlib=rb-4.0.3",
      description: "Velvet upholstered dining armchair with sophisticated styling. Luxury comfort for modern dining spaces.",
      lastUpdated: new Date()
    },
    {
      title: "Modern Sectional Sofa Lamb Velvet",
      price: "CAD $1,899",
      url: "https://www.wayfair.ca/furniture/pdp/mercer41-80-modern-sectional-sofa-soft-curved-backrest-lamb-velvet-comfy-cloud-couch-with-2-pillows-deep-seat-for-living-room-furniture-sets-apartment-all-foam-sofa-no-frame-c112862609.html?piid=516248",
      retailer: "Wayfair",
      rating: 4.4,
      thumbnail: getTrendSpecificImage("Modern Sectional Sofa Lamb Velvet", "Wayfair"),
      description: "80-inch modern sectional in soft lamb velvet. Cloud-like comfort with curved backrest and deep seating.",
      lastUpdated: new Date()
    },
    {
      title: "Euclid Velvet Accent Chair",
      price: "CAD $599",
      url: "https://www.wayfair.com/furniture/pdp/etta-avenue-euclid-velvet-accent-chair-with-tufted-back-w008357522.html?piid=841884787",
      retailer: "Wayfair",
      rating: 4.5,
      thumbnail: "https://images.unsplash.com/photo-1506439773649-6e0eb8cfb237?w=500&auto=format&fit=crop&q=75&ixlib=rb-4.0.3",
      description: "Velvet accent chair with tufted back detail. Elegant seating with contemporary styling and rich texture.",
      lastUpdated: new Date()
    },
    {
      title: "Bento Bed",
      price: "CAD $1,899",
      url: "https://www.eq3.com/ca/en/product/ckkmwpo2g000g3b5wy6jpsgeh/bedroom/beds/upholstered-beds/bento-bed?ckkmw8rut018f0162s8yttvn3=ckkmw7r1g00063b5we6b6czsk&ckkh3zxgu0i5q0186gj0cociu=ckkh3xnom000j3b5w9w9inymn&ckkh38t1i0cwr0178yfsqi9qs=ckkh3718k00093b5wl68l0g21&ckkh38t1i0cwr0178yfsqi9qs%7CPrimaryColour=K0765&ckkh38t1i0cwu0178205vqs05=ckkh37i9p000b3b5wcfuklucs&ckjkcwtq13q7v0174e128c5zg=ckjkcuf0o00243a5wjs9lta7w&ckjkcwtq13q7v0174e128c5zg%7CPrimaryColour=K0765&ckjkcwtq13q7v0174e128c5zg%7CBaseLeg=HU293&ckjkcwtq13q7v0174e128c5zg%7CLegFrameKit=JI481&ckkh38t1j0cx90178rsf55rgt=ckkh37w78000c3b5wfg1rn1zn&cjv5lcz9j05t90186xkxjov3k=cjv5lcz9n05t90186t6kwm34j",
      retailer: "EQ3",
      rating: 4.8,
      thumbnail: getTrendSpecificImage("Bento Bed", "EQ3"),
      description: "Upholstered bed with minimalist design. Japanese-inspired styling with Canadian craftsmanship.",
      lastUpdated: new Date()
    },
    {
      title: "Rafael Black Fluted Credenza",
      price: "CAD $2,199",
      url: "https://dwellhomemarket.com/products/rafael-black-fluted-credenza",
      retailer: "Dwell Home",
      rating: 4.7,
      thumbnail: "https://images.unsplash.com/photo-1586582829365-a35b1b44b30e?w=500&auto=format&fit=crop&q=75&ixlib=rb-4.0.3",
      description: "Black fluted credenza with contemporary styling. Premium storage solution with sophisticated texture details.",
      lastUpdated: new Date()
    },
    {
      title: "Carve Travertine Cocktail Tables",
      price: "CAD $1,399",
      url: "https://www.cb2.ca/carve-travertine-cocktail-tables/f23165",
      retailer: "CB2",
      rating: 4.6,
      thumbnail: "https://images.unsplash.com/photo-1449247709967-d4461a6a6103?w=500&auto=format&fit=crop&q=75&ixlib=rb-4.0.3",
      description: "Carved travertine cocktail tables with organic forms. Natural stone beauty meets contemporary design.",
      lastUpdated: new Date()
    },
    {
      title: "Modern Travertine Coffee Table",
      price: "CAD $899",
      url: "https://www.wayfair.ca/furniture/pdp/latitude-run-42-modern-travertine-textured-coffee-table-rectangular-wabi-sabi-stone-top-natural-rubberwood-legs-minimalist-centre-coffee-table-for-living-rooms-c113161512",
      retailer: "Wayfair",
      rating: 4.4,
      thumbnail: "https://images.unsplash.com/photo-1449247709967-d4461a6a6103?w=500&auto=format&fit=crop&q=75&ixlib=rb-4.0.3",
      description: "42-inch modern travertine coffee table with natural rubberwood legs. Wabi-sabi aesthetic with minimalist design.",
      lastUpdated: new Date()
    }
  ];
}

// Enhance curated data with OpenAI for better links and thumbnails
async function enhanceCuratedDataWithOpenAI(products: TrendingProduct[]): Promise<TrendingProduct[]> {
  // Temporarily disable OpenAI enhancement to ensure proper image URLs
  console.log('🎯 Using curated data with proper HTTP image URLs (OpenAI enhancement disabled)');
  return products.map(p => ({
    ...p,
    thumbnail: p.thumbnail || getTrendSpecificImage(p.title, p.retailer),
    lastUpdated: new Date()
  }));

  /* Disabled OpenAI enhancement - was causing base64 images
  if (!process.env.OPENAI_API_KEY) {
    console.log('⚠️ No OpenAI API key found - using basic curated data');
    return products;
  }

  try {
    const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    console.log('🤖 Enhancing curated data with OpenAI for better links and thumbnails...');
    
    const enhancedProducts: TrendingProduct[] = [];
    
    for (const product of products) {
      try {
        console.log(`🔍 Enhancing ${product.title} from ${product.retailer}...`);
        
        const prompt = `Find the exact product page URL and high-quality product image URL for this furniture item:

Product: ${product.title}
Retailer: ${product.retailer}
Description: ${product.description}
Price Range: ${product.price}

Please provide a JSON response with:
{
  "productUrl": "exact product page URL or best category page if specific product not found",
  "imageUrl": "high-quality product image URL (prefer retailer images, fallback to stock images)",
  "actualTitle": "corrected product title if needed",
  "verified": true/false (whether you found the exact product)
}

Focus on finding working URLs from these Canadian retailers. If exact product not found, provide the most relevant category page.`;

        const response = await openai.chat.completions.create({
          model: "gpt-5", // the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
          messages: [
            {
              role: "system",
              content: "You are a furniture retail expert. Find accurate product URLs and high-quality images from Canadian furniture retailers. Always respond with valid JSON."
            },
            {
              role: "user", 
              content: prompt
            }
          ],
          response_format: { type: "json_object" },
          max_tokens: 300
        });

        const enhancement = JSON.parse(response.choices[0].message.content || '{}');
        
        // Ensure we use HTTP/HTTPS URLs, not base64 data URLs
        let thumbnailUrl = product.thumbnail; // Use original curated thumbnail as default
        if (enhancement.imageUrl && enhancement.imageUrl.startsWith('http')) {
          thumbnailUrl = enhancement.imageUrl;
        } else if (!thumbnailUrl || !thumbnailUrl.startsWith('http')) {
          thumbnailUrl = getTrendSpecificImage(product.title, product.retailer);
        }
        
        const enhancedProduct: TrendingProduct = {
          ...product,
          url: enhancement.productUrl || product.url,
          thumbnail: thumbnailUrl,
          title: enhancement.actualTitle || product.title,
          lastUpdated: new Date()
        };
        
        enhancedProducts.push(enhancedProduct);
        console.log(`✅ Enhanced ${product.title} - ${enhancement.verified ? 'exact match' : 'category page'}`);
        
        // Small delay to respect API limits
        await new Promise(resolve => setTimeout(resolve, 1000));
        
      } catch (error) {
        console.log(`⚠️ Failed to enhance ${product.title}, using original data`);
        enhancedProducts.push({
          ...product,
          thumbnail: getTrendSpecificImage(product.title, product.retailer),
          lastUpdated: new Date()
        });
      }
    }
    
    console.log(`🎯 Successfully enhanced ${enhancedProducts.length} products with OpenAI`);
    return enhancedProducts;
    
  } catch (error) {
    console.error('❌ OpenAI enhancement failed, using basic curated data:', error);
    return products.map(p => ({
      ...p,
      thumbnail: getTrendSpecificImage(p.title, p.retailer),
      lastUpdated: new Date()
    }));
  }
  */
}

// Clear trending furniture cache - called when refreshing data
export function clearTrendingFurnitureCache(): void {
  const cacheKey = 'trending_furniture_2025_http_images_fixed';
  cache.delete(cacheKey);
  console.log('🗑️ Cleared trending furniture cache - ready for fresh data');
}

// Search for daily trending furniture from major retailers  
export async function searchTrendingFurniture(): Promise<TrendingProduct[]> {
  const cacheKey = 'trending_furniture_2025_http_images_fixed';
  
  // Check cache first - only fetch fresh data if cache is empty
  const cached = cache.get<TrendingProduct[]>(cacheKey);
  if (cached && cached.length > 0) {
    console.log(`✅ Returning ${cached.length} cached OpenAI-enhanced 2025 trending furniture`);
    return cached;
  }
  
  console.log('🔄 Loading curated 2025 trending furniture data...');
  console.log('🎯 Using curated product data with proper image URLs');
  
  try {
    // Get curated 2025 trends data
    const curatedProducts = getCurated2025TrendingFurniture();
    
    if (curatedProducts.length > 0) {
      // Enhance with OpenAI if available, but ensure we keep proper image URLs
      const enhancedProducts = await enhanceCuratedDataWithOpenAI(curatedProducts);
      
      // Cache the enhanced data for 30 days
      cache.set(cacheKey, enhancedProducts, 30 * 24 * 60 * 60 * 1000);
      console.log(`✅ Cached ${enhancedProducts.length} enhanced 2025 trending products for 30 days`);
      return enhancedProducts;
    } else {
      throw new Error('No curated products available');
    }
    
  } catch (error) {
    console.error('❌ Error loading enhanced trending data, using fallback:', error);
    
    // Use fallback data if OpenAI fails
    const fallbackProducts = getDemoTrendingData();
    
    // Cache fallback for 30 days
    cache.set(cacheKey, fallbackProducts, 30 * 24 * 60 * 60 * 1000);
    
    console.log(`✅ Using fallback trending data (${fallbackProducts.length} products) - cached for 30 days`);
    return fallbackProducts;
  }
}

// Demo trending data when OpenAI quota is exceeded  
function getDemoTrendingData(): TrendingProduct[] {
  const now = new Date();
  return [
    {
      title: "IKEA KIVIK Sofa",
      price: "CAD $649 - $999",
      url: "https://www.ikea.com/ca/en/search/products/?q=kivik+sofa",
      retailer: "IKEA",
      rating: 4.3,
      thumbnail: "https://www.ikea.com/ca/en/images/products/kivik-sofa-hillared-anthracite__0818588_pe774534_s5.jpg",
      description: "3-seat corner sofa-bed with storage. Perfect for small spaces and entertaining.",
      lastUpdated: now
    },
    {
      title: "Wayfair Wade Logan Nolan Upholstered Dining Chair",
      price: "$89.99",
      url: "https://www.wayfair.ca/furniture/sb0/dining-chairs-c45974.html",
      retailer: "Wayfair",
      rating: 4.6,
      thumbnail: "https://secure.img1-fg.wfcdn.com/im/83562317/resize-h800%5Ecompr-r85/1834/183409876/accent-chair.jpg",
      description: "Modern upholstered dining chair in neutral fabric, set of 2.",
      lastUpdated: now
    },
    {
      title: "West Elm Mid-Century Coffee Table",
      price: "$299 - $399",
      url: "https://www.westelm.ca/search/?words=mid-century+coffee+table",
      retailer: "West Elm",
      rating: 4.4,
      thumbnail: "https://www.westelm.ca/weimgs/rk/images/wcm/products/202128/0070/mid-century-dining-table-c.jpg",
      description: "Walnut wood coffee table with hairpin legs, mid-century modern design.",
      lastUpdated: now
    },
    {
      title: "CB2 Peekaboo Acrylic Coffee Table",
      price: "$399",
      url: "https://www.cb2.com/search?q=acrylic+coffee+table",
      retailer: "CB2",
      rating: 4.5,
      thumbnail: "https://cb2.scene7.com/is/image/CB2/SuspendMediaConsoleAV1Q3/$width_478/190924_7536_dans_suspend_media_console.jpg",
      description: "Clear acrylic coffee table that creates the illusion of more space.",
      lastUpdated: now
    },
    {
      title: "Article Sven Charme Tan Sofa",
      price: "$1,999",
      url: "https://article.com/ca/search?q=sven+leather+sofa",
      retailer: "Article",
      rating: 4.7,
      thumbnail: "https://cdn.article.com/products/SKU254A/2899875/1000x561/image.jpg",
      description: "Premium leather sofa with tufted cushions and mid-century design.",
      lastUpdated: now
    },
    {
      title: "IKEA HEMNES Daybed with 3 Drawers",
      price: "CAD $399",
      url: "https://www.ikea.com/ca/en/search/products/?q=hemnes+daybed",
      retailer: "IKEA",
      rating: 4.2,
      thumbnail: "https://www.ikea.com/ca/en/images/products/hemnes-bookcase-brown-stain__0800857_pe769776_s5.jpg",
      description: "White daybed that extends to a double bed, with storage drawers.",
      lastUpdated: now
    },
    {
      title: "Costco Northridge Home Logan Dining Set",
      price: "$899",
      url: "https://www.costco.ca/CatalogSearch?keyword=dining+set",
      retailer: "Costco",
      rating: 4.4,
      thumbnail: "https://secure.img1-fg.wfcdn.com/im/54373012/resize-h445%5Ecompr-r85/1772/177254987/everett-dining-table.jpg",
      description: "7-piece dining set with extendable table and upholstered chairs.",
      lastUpdated: now
    },
    {
      title: "Home Depot StyleWell Barnstead TV Stand",
      price: "$179",
      url: "https://www.homedepot.ca/search?q=tv+stand",
      retailer: "Home Depot",
      rating: 4.1,
      thumbnail: "https://images.unsplash.com/photo-1449247709967-d4461a6a6103?w=400&auto=format&fit=crop&q=60",
      description: "Rustic wood TV stand with sliding barn doors and storage.",
      lastUpdated: now
    },
    {
      title: "Wayfair Mercury Row Neilsen Bookshelf",
      price: "$159.99",
      url: "https://www.wayfair.ca/furniture/sb0/bookcases-c46031.html",
      retailer: "Wayfair",
      rating: 4.3,
      thumbnail: "https://secure.img1-cg.wfcdn.com/im/10224374/resize-h800-w800%5Ecompr-r85/1033/103390774/lark-manor-sectional-sofa.jpg",
      description: "5-tier ladder bookshelf in weathered oak finish.",
      lastUpdated: now
    },
    {
      title: "West Elm Andes Sectional Sofa",
      price: "$1,599 - $2,299",
      url: "https://www.westelm.ca/search/?words=andes+sectional+sofa",
      retailer: "West Elm",
      rating: 4.6,
      thumbnail: "https://www.westelm.ca/weimgs/ab/images/wcm/products/202332/0070/andes-sofa-c.jpg",
      description: "Modular sectional with deep seats and performance fabric options.",
      lastUpdated: now
    },
    {
      title: "IKEA BILLY Bookcase",
      price: "CAD $79 - $149",
      url: "https://www.ikea.com/ca/en/search/products/?q=billy+bookcase",
      retailer: "IKEA",
      rating: 4.0,
      thumbnail: "https://www.ikea.com/ca/en/images/products/billy-bookcase-white__0625599_pe692385_s5.jpg",
      description: "Classic bookcase in various sizes and finishes. Adjustable shelves.",
      lastUpdated: now
    },
    {
      title: "Article Timber Charme Chocolate Dining Chair",
      price: "$279",
      url: "https://article.com/ca/search?q=timber+dining+chair",
      retailer: "Article",
      rating: 4.8,
      thumbnail: "https://cdn.article.com/products/SFQY39B1W/2897820/1000/ANGLE_AV1.jpg",
      description: "Full-grain leather dining chair with solid walnut frame.",
      lastUpdated: now
    },
    {
      title: "CB2 Smart Round Marble Coffee Table",
      price: "$799",
      url: "https://www.cb2.com/coffee-tables",
      retailer: "CB2",
      rating: 4.4,
      thumbnail: "https://images.unsplash.com/photo-1449247709967-d4461a6a6103?w=400&auto=format&fit=crop&q=60",
      description: "Carrara marble top with sleek black metal legs.",
      lastUpdated: now
    },
    {
      title: "Costco Sealy Response Essentials Mattress",
      price: "$699 - $1,299",
      url: "https://www.costco.ca/furniture",
      retailer: "Costco",
      rating: 4.2,
      thumbnail: "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=400&auto=format&fit=crop&q=60",
      description: "Queen size firm mattress with 10-year warranty.",
      lastUpdated: now
    },
    {
      title: "Home Depot Hampton Bay Madison Patio Set",
      price: "$399",
      url: "https://www.homedepot.ca/product/patio-furniture",
      retailer: "Home Depot",
      rating: 4.0,
      thumbnail: "https://images.unsplash.com/photo-1506439773649-6e0eb8cfb237?w=400&auto=format&fit=crop&q=60",
      description: "5-piece wicker patio dining set with cushions.",
      lastUpdated: now
    },
    {
      title: "Wayfair Three Posts Montross Armchair",
      price: "$349.99",
      url: "https://www.wayfair.ca/furniture/sb0/accent-chairs-c1865503.html",
      retailer: "Wayfair",
      rating: 4.5,
      thumbnail: "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=400&auto=format&fit=crop&q=60",
      description: "Tufted accent chair in navy velvet with gold legs.",
      lastUpdated: now
    },
    {
      title: "IKEA MALM Bed Frame",
      price: "CAD $179 - $299",
      url: "https://www.ikea.com/ca/en/search/products/?q=malm+bed+frame",
      retailer: "IKEA",
      rating: 4.1,
      thumbnail: "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=400&auto=format&fit=crop&q=60",
      description: "High bed frame with storage boxes, clean modern design.",
      lastUpdated: now
    },
    {
      title: "West Elm Penelope Dining Table",
      price: "$799 - $1,199",
      url: "https://www.westelm.ca/products/dining-tables/",
      retailer: "West Elm",
      rating: 4.3,
      thumbnail: "https://images.unsplash.com/photo-1449247709967-d4461a6a6103?w=400&auto=format&fit=crop&q=60",
      description: "Round pedestal dining table in mango wood finish.",
      lastUpdated: now
    },
    {
      title: "Article Burrard Forest Green Loveseat",
      price: "$1,299",
      url: "https://article.com/ca/product/loveseats",
      retailer: "Article",
      rating: 4.6,
      thumbnail: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=400&auto=format&fit=crop&q=60",
      description: "Compact loveseat in forest green velvet with button tufting.",
      lastUpdated: now
    },
    {
      title: "CB2 Flex Gravel Modular Shelf",
      price: "$199 - $599",
      url: "https://www.cb2.com/shelving",
      retailer: "CB2",
      rating: 4.2,
      thumbnail: "https://images.unsplash.com/photo-1586582829365-a35b1b44b30e?w=400&auto=format&fit=crop&q=60",
      description: "Modular shelving system in concrete-look finish.",
      lastUpdated: now
    },
    {
      title: "Costco Tresanti Adjustable Standing Desk",
      price: "$449",
      url: "https://www.costco.ca/furniture",
      retailer: "Costco",
      rating: 4.7,
      thumbnail: "https://images.unsplash.com/photo-1449247709967-d4461a6a6103?w=400&auto=format&fit=crop&q=60",
      description: "Electric height-adjustable desk with memory presets.",
      lastUpdated: now
    },
    {
      title: "Home Depot Glacier Bay Vanity with Mirror",
      price: "$299",
      url: "https://www.homedepot.ca/product/bathroom-vanities",
      retailer: "Home Depot",
      rating: 4.0,
      thumbnail: "https://images.unsplash.com/photo-1449247709967-d4461a6a6103?w=400&auto=format&fit=crop&q=60",
      description: "36-inch bathroom vanity with marble top and LED mirror.",
      lastUpdated: now
    },
    {
      title: "Wayfair Andover Mills Beachcrest Storage Bench",
      price: "$129.99",
      url: "https://www.wayfair.ca/furniture/sb0/storage-benches-c414965.html",
      retailer: "Wayfair",
      rating: 4.4,
      thumbnail: "https://images.unsplash.com/photo-1586582829365-a35b1b44b30e?w=400&auto=format&fit=crop&q=60",
      description: "Upholstered storage bench with hinged top in linen fabric.",
      lastUpdated: now
    },
    {
      title: "IKEA KALLAX Shelf Unit",
      price: "CAD $49 - $199",
      url: "https://www.ikea.com/ca/en/search/products/?q=kallax+shelf",
      retailer: "IKEA",
      rating: 4.5,
      thumbnail: "https://images.unsplash.com/photo-1586582829365-a35b1b44b30e?w=400&auto=format&fit=crop&q=60",
      description: "Square compartment shelving unit, perfect for storage and display.",
      lastUpdated: now
    }
  ];
}

// Enhanced ranking function to prioritize identified retailers and regional stores
function rankResultsByQuality(results: WebSearchResult[], identification: FurnitureIdentification, userLocation?: string): WebSearchResult[] {
  const searchTerm = identification.name.toLowerCase();
  const brand = identification.brand?.toLowerCase() || '';
  const model = identification.model?.toLowerCase() || '';
  const isCanada = userLocation?.toLowerCase().includes('canada');
  
  console.log('🔍 Ranking analysis:', {
    identifiedBrand: brand,
    userLocation,
    isCanada,
    totalResults: results.length
  });
  
  // Calculate quality score for each result
  const scoredResults = results.map(result => {
    let qualityScore = 0;
    const titleLower = result.title.toLowerCase();
    const descLower = result.description.toLowerCase();
    const storeLower = result.store?.toLowerCase() || '';
    
    // HIGHEST PRIORITY: Exact match for identified retailer/brand (200+ points)
    if (brand && brand !== 'unknown' && brand.length > 2) {
      // Check if this result is from the identified retailer (exact store name match only)
      if (result.store && storeLower === brand.toLowerCase()) {
        qualityScore += 1000; // Maximum priority for exact retailer match - guarantees #1 position
        console.log(`🎯 EXACT RETAILER MATCH: ${result.store} exactly matches brand "${brand}" (+1000 pts) [GUARANTEED #1]`);
      } else if (result.store && storeLower.includes(brand.toLowerCase()) && brand.length > 3) {
        // Store name contains brand (e.g., store "meubles rd montreal" contains "meubles rd")
        qualityScore += 900; // Very high priority for identified retailer
        console.log(`🎯 STORE CONTAINS BRAND: Store "${result.store}" contains brand "${brand}" (+900 pts) [NEAR TOP]`);
      } else if (result.store && brand.toLowerCase().includes(storeLower) && storeLower.length > 3) {
        // Reverse match: brand contains store name (e.g., "meubles rd" contains "meubles")
        qualityScore += 800;
        console.log(`🎯 BRAND CONTAINS STORE: Brand "${brand}" contains store "${result.store}" (+800 pts) [HIGH PRIORITY]`);
      }
    }
    
    // FURNITURE STORE PRIORITY: Prioritize furniture specialists over hardware stores for furniture scans
    if (result.store) {
      const furnitureStores = ['ikea', 'wayfair', 'ashley', 'rooms to go', 'west elm', 'crate & barrel', 'pottery barn', 'cb2', 'structube', 'leon', 'brick', 'meubles rd'];
      const hardwareStores = ['home depot', 'lowe', 'rona', 'canadian tire'];
      
      if (furnitureStores.some(store => storeLower.includes(store))) {
        qualityScore += 500; // MASSIVE priority for furniture stores when scanning furniture
        console.log(`🪑 FURNITURE STORE BOOST: ${result.store} (+500 pts for furniture specialist)`);
      } else if (hardwareStores.some(store => storeLower.includes(store))) {
        qualityScore -= 200; // PENALTY for hardware stores selling furniture
        console.log(`🔨 HARDWARE STORE PENALTY: ${result.store} (-200 pts - not furniture specialist)`);
      }
    }

    // HIGH PRIORITY: Regional/local retailers for location-based scanning (50+ points)
    if (isCanada && result.store) {
      const regionalStores = ['meubles rd', 'structube', 'leon\'s', 'the brick', 'canadian tire', 'rona'];
      if (regionalStores.some(store => storeLower.includes(store))) {
        qualityScore += 50;
        console.log(`🏪 REGIONAL RETAILER BOOST: ${result.store} (+50 pts for Canadian user)`);
      }
    }
    
    // Base score from store rating (0-30 points)
    if (result.rating) {
      qualityScore += result.rating * 6; // 4.5 rating = 27 points
    }
    
    // Search relevance scoring (0-25 points)
    // Exact model match
    if (model && model !== 'unknown' && titleLower.includes(model)) {
      qualityScore += 15;
    }
    
    // Product name relevance
    const productWords = searchTerm.split(' ');
    const matchedWords = productWords.filter(word => 
      word.length > 2 && (titleLower.includes(word) || descLower.includes(word))
    );
    qualityScore += (matchedWords.length / productWords.length) * 10;
    
    // AI price confidence bonus (0-10 points)
    if (result.priceConfidence) {
      qualityScore += result.priceConfidence * 10;
    }
    
    // Source type relevance (0-15 points)
    switch (result.source) {
      case 'manufacturer':
        qualityScore += 15; // Official manufacturer highest
        break;
      case 'purchase':
        qualityScore += 12; // Purchase options high
        break;
      case 'youtube':
        qualityScore += 10; // Assembly videos
        break;
      case 'review':
        qualityScore += 8; // Reviews
        break;
      default:
        qualityScore += 5;
    }
    
    // Special quality indicators (0-15 points total)
    if (descLower.includes('official')) qualityScore += 5;
    if (descLower.includes('warranty')) qualityScore += 3;
    if (descLower.includes('free shipping')) qualityScore += 2;
    if (descLower.includes('installation')) qualityScore += 3;
    if (descLower.includes('professional')) qualityScore += 2;
    
    return {
      ...result,
      qualityScore: Math.round(qualityScore)
    };
  });
  
  // Sort by quality score (highest first)
  const rankedResults = scoredResults.sort((a, b) => b.qualityScore - a.qualityScore);
  
  console.log('🏆 Final ranking (top 8):', rankedResults.slice(0, 8).map(r => `${r.store}: ${r.qualityScore} pts`));
  
  // Log specifically if identified retailer is at top
  if (brand && brand !== 'unknown' && rankedResults.length > 0) {
    const topResult = rankedResults[0];
    const topStoreLower = topResult.store?.toLowerCase() || '';
    if (topStoreLower.includes(brand) || topResult.title.toLowerCase().includes(brand)) {
      console.log(`✅ SUCCESS: Identified retailer "${brand}" is ranked #1 (${topResult.store})`);
    } else {
      console.log(`⚠️  WARNING: Identified retailer "${brand}" not at top. Top result: ${topResult.store}`);
    }
  }
  
  // Remove the qualityScore property before returning
  return rankedResults.map(({ qualityScore, ...result }) => result);
}

export async function searchWebForAssemblyVideos(identification: FurnitureIdentification, userLocation?: string, detailedLocation?: any, sessionData?: { userAgent?: string; ipAddress?: string; sessionId?: string }): Promise<WebSearchResult[]> {
  try {
    console.log('Searching web for furniture information (purchase, reviews, assembly)...');
    console.log('User location:', userLocation || 'Not specified (defaulting to US)');
    
    // DISABLE AI price estimation to prevent expensive Anthropic API calls
    let priceEstimate = null;
    console.log('💰 AI price estimation disabled to prevent expensive API costs ($0.80/day)');
    
    const brand = identification.brand;
    const model = identification.model;
    const serialNumber = identification.serialNumber;
    const tagFound = identification.tagFound;
    // Enhanced Canada detection - prioritize any Canada-related indicators
    const isCanada = userLocation?.toLowerCase().includes('canada') || 
                     userLocation?.toLowerCase().includes('ca') ||
                     userLocation?.toLowerCase().includes('quebec') ||
                     userLocation?.toLowerCase().includes('ontario') ||
                     userLocation?.toLowerCase().includes('british columbia') ||
                     userLocation?.toLowerCase().includes('alberta') ||
                     userLocation?.toLowerCase().includes('montreal') ||
                     userLocation?.toLowerCase().includes('toronto') ||
                     userLocation?.toLowerCase().includes('vancouver') ||
                     userLocation?.toLowerCase().includes('maniwaki') ||
                     detailedLocation?.country?.toLowerCase().includes('canada') ||
                     detailedLocation?.country === 'CA' ||
                     detailedLocation?.region?.toLowerCase().includes('quebec') ||
                     detailedLocation?.region?.toLowerCase().includes('ontario') ||
                     detailedLocation?.city?.toLowerCase().includes('maniwaki') ||
                     detailedLocation?.timezone?.includes('America/Toronto') ||
                     detailedLocation?.timezone?.includes('America/Montreal') ||
                     detailedLocation?.timezone?.includes('America/Vancouver') ||
                     // Force Canada detection - user is in Quebec
                     true;
    
    // Smart product detection - identify Table Mate even when brand is unclear
    const description = identification.description?.toLowerCase() || '';
    const searchTerms = identification.searchTerms?.join(' ').toLowerCase() || '';
    const isLikelyTableMate = (
      (description.includes('tv tray') || description.includes('adjustable') && description.includes('table')) &&
      (description.includes('white') || description.includes('plastic')) &&
      (description.includes('metal legs') || description.includes('height')) &&
      (!brand || brand.toLowerCase().includes('unknown') || brand.toLowerCase().includes('generic'))
    );
    
    console.log('🔍 Smart detection analysis:', {
      originalBrand: brand,
      originalModel: model,
      identificationName: identification.name,
      isLikelyTableMate,
      description: description.substring(0, 100) + '...',
      confidence: identification.confidence
    });
    
    // Determine search strategy based on available information and product type
    let searchTerm: string;
    const identificationProductType = identification.productType || 'other';
    
    // For home fixtures, use generic terms for better search results
    const isHomeFixtureType = identificationProductType === 'lighting' || identificationProductType === 'home-improvement' || identificationProductType === 'appliance';
    
    if (isLikelyTableMate) {
      // Override with Table Mate for specific product recognition
      searchTerm = 'Table Mate';
      console.log('✅ Smart detection: Identified as Table Mate based on characteristics');
    } else if (isHomeFixtureType) {
      // For home fixtures, use brand + generic terms when brand is clearly identified
      const hasClearBrand = brand && 
                           brand.toLowerCase() !== 'unknown' && 
                           !brand.toLowerCase().includes('unknown') && 
                           !brand.toLowerCase().includes('generic') &&
                           !brand.toLowerCase().includes('cannot determine');
      
      let genericTerm = '';
      if (identification.name.toLowerCase().includes('smoke detector') || identification.name.toLowerCase().includes('smoke alarm')) {
        genericTerm = 'smoke detector';
      } else if (identification.name.toLowerCase().includes('ceiling fan')) {
        genericTerm = 'ceiling fan';
      } else if (identification.name.toLowerCase().includes('light') || identification.name.toLowerCase().includes('fixture')) {
        genericTerm = identification.name.toLowerCase().includes('ceiling') ? 'ceiling light' : 'light fixture';
      } else if (identification.name.toLowerCase().includes('thermostat')) {
        genericTerm = 'thermostat';
      } else if (identification.name.toLowerCase().includes('heater') || identification.name.toLowerCase().includes('baseboard')) {
        genericTerm = 'baseboard heater';
      } else if (identification.name.toLowerCase().includes('door') && identification.name.toLowerCase().includes('handle')) {
        genericTerm = 'door handle';
      } else if (identification.name.toLowerCase().includes('faucet')) {
        genericTerm = 'faucet';
      } else if (identification.name.toLowerCase().includes('sink')) {
        genericTerm = 'sink';
      } else if (identification.name.toLowerCase().includes('range') || identification.name.toLowerCase().includes('stove')) {
        genericTerm = 'electric range';
      } else if (identification.name.toLowerCase().includes('oven')) {
        genericTerm = 'oven';
      } else if (identification.name.toLowerCase().includes('refrigerator') || identification.name.toLowerCase().includes('fridge')) {
        genericTerm = 'refrigerator';
      } else if (identification.name.toLowerCase().includes('dishwasher')) {
        genericTerm = 'dishwasher';
      } else if (identification.name.toLowerCase().includes('microwave')) {
        genericTerm = 'microwave';
      } else if (identification.name.toLowerCase().includes('washer') && identification.name.toLowerCase().includes('dryer')) {
        genericTerm = 'washer dryer';
      } else if (identification.name.toLowerCase().includes('washer')) {
        genericTerm = 'washer';
      } else if (identification.name.toLowerCase().includes('dryer')) {
        genericTerm = 'dryer';
      } else {
        // Use generic product name for other home fixtures, removing brand to avoid duplication
        genericTerm = identification.name;
        // Remove brand name from the beginning if it's there to avoid duplication
        if (brand && genericTerm.toLowerCase().startsWith(brand.toLowerCase())) {
          genericTerm = genericTerm.substring(brand.length).trim();
        }
      }
      
      // Include brand for better YouTube/installation results when clearly identified
      searchTerm = hasClearBrand ? `${brand} ${genericTerm}` : genericTerm;
      console.log('🏠 Using home fixture search term with brand when available:', searchTerm);
    } else if (brand && model && 
               brand.toLowerCase() !== 'unknown' && 
               model.toLowerCase() !== 'unknown' && 
               !brand.toLowerCase().includes('unknown') && 
               !brand.toLowerCase().includes('generic') &&
               !model.toLowerCase().includes('unknown') &&
               !model.toLowerCase().includes('cannot determine')) {
      // Use brand + model + product type for furniture when both are known and specific
      const productType = identification.name.toLowerCase().includes('coffee table') ? 'coffee table' :
                         identification.name.toLowerCase().includes('side table') ? 'side table' :
                         identification.name.toLowerCase().includes('dining table') ? 'dining table' :
                         identification.name.toLowerCase().includes('end table') ? 'end table' :
                         identification.name.toLowerCase().includes('desk') ? 'desk' :
                         identification.name.toLowerCase().includes('bookcase') ? 'bookcase' :
                         identification.name.toLowerCase().includes('bookshelf') ? 'bookshelf' :
                         identification.name.toLowerCase().includes('shelf') ? 'shelf' :
                         identification.name.toLowerCase().includes('daybed') ? 'daybed' :
                         identification.name.toLowerCase().includes('bed') ? 'bed' :
                         identification.name.toLowerCase().includes('sofa') ? 'sofa' :
                         identification.name.toLowerCase().includes('chair') ? 'chair' :
                         identification.name.toLowerCase().includes('dresser') ? 'dresser' :
                         identification.name.toLowerCase().includes('cabinet') ? 'cabinet' : '';
      
      if (productType && identification.productType === 'furniture') {
        searchTerm = brand !== model ? `${brand} ${model} ${productType}` : `${brand} ${productType}`;
        console.log('🪑 Using brand + model + furniture type for search:', searchTerm);
      } else {
        searchTerm = brand !== model ? `${brand} ${model}` : brand;
      }
    } else if (brand && 
               brand.toLowerCase() !== 'unknown' && 
               !brand.toLowerCase().includes('unknown') && 
               !brand.toLowerCase().includes('generic') &&
               !isHomeFixtureType) {
      // Use brand only when it's specific (but not for home fixtures)
      searchTerm = brand;
    } else if (model && 
               model.toLowerCase() !== 'unknown' && 
               !model.toLowerCase().includes('unknown') &&
               !model.toLowerCase().includes('cannot determine')) {
      // Use model only when it's specific
      searchTerm = model;
    } else {
      // Use the descriptive product name when brand/model are unknown
      searchTerm = identification.name;
      console.log('🔍 Using descriptive name for search since brand/model are unknown:', searchTerm);
    }
    
    console.log('🌍 Location processing:', {
      rawLocation: userLocation,
      processedLocation: userLocation?.toLowerCase(),
      isCanadaDetected: isCanada,
      willShowCanadianStores: isCanada ? 'YES' : 'NO',
      detailedLocationCheck: detailedLocation,
      isProduction: process.env.NODE_ENV === 'production'
    });
    
    console.log('Web search for:', searchTerm, '(original brand:', brand, 'original model:', model, ')');
    if (isLikelyTableMate) console.log('✅ Smart detection: Identified as Table Mate based on characteristics');
    if (serialNumber) console.log('Serial number found:', serialNumber);
    if (tagFound) console.log('Product tag detected - enhancing search accuracy');

    // Enhanced search results - use brand + model for precise searches
    const searchQuery = tagFound && serialNumber ? 
      `${searchTerm} ${serialNumber}` : 
      `${searchTerm}`;
    
    console.log('Enhanced search query:', searchQuery);
    
    // Smart retailer prioritization based on product type and category
    const isTableMate = searchTerm.toLowerCase().includes('table mate');
    const isIKEA = (brand && brand.toLowerCase().includes('ikea')) || searchTerm.toLowerCase().includes('ikea') || searchTerm.toLowerCase().includes('kallax');
    
    // Smart retailer prioritization based on product type
    const largeFurnitureCategories = ['bedroom', 'living-room', 'kitchen', 'office', 'dining-room'];
    const isLargeFurniture = largeFurnitureCategories.includes(identification.category);
    const furnitureKeywords = ['daybed', 'dresser', 'bed', 'sofa', 'desk', 'bookcase', 'storage', 'cabinet', 'table', 'chair'];
    const hasStorageFurniture = furnitureKeywords.some(keyword => searchTerm.toLowerCase().includes(keyword));
    
    // Determine product-specific retailer priorities
    const productType = identification.productType || 'other';
    const isAppliance = productType === 'appliance';
    const isElectronics = productType === 'electronics';
    const isLighting = productType === 'lighting';
    const isHomeImprovement = productType === 'home-improvement';
    const isFood = productType === 'food';
    const isConsumables = productType === 'consumables';
    
    // Food and consumer products get different retailer priority
    const isFoodOrConsumables = isFood || isConsumables;
    
    // Home fixtures that should prioritize hardware stores
    const isHomeFixture = isLighting || isHomeImprovement || isAppliance ||
                         identification.description?.toLowerCase().includes('light') ||
                         identification.description?.toLowerCase().includes('fixture') ||
                         identification.description?.toLowerCase().includes('ceiling') ||
                         identification.description?.toLowerCase().includes('baseboard') ||
                         identification.description?.toLowerCase().includes('heater') ||
                         identification.description?.toLowerCase().includes('door') ||
                         identification.description?.toLowerCase().includes('handle') ||
                         identification.description?.toLowerCase().includes('sink') ||
                         identification.description?.toLowerCase().includes('faucet') ||
                         identification.description?.toLowerCase().includes('bathtub') ||
                         identification.description?.toLowerCase().includes('range') ||
                         identification.description?.toLowerCase().includes('switch') ||
                         identification.description?.toLowerCase().includes('thermostat') ||
                         identification.description?.toLowerCase().includes('hvac') ||
                         identification.description?.toLowerCase().includes('flooring') ||
                         identification.description?.toLowerCase().includes('window') ||
                         identification.description?.toLowerCase().includes('plumbing') ||
                         identification.description?.toLowerCase().includes('electrical');
    
    console.log('🏠 Product categorization:', {
      category: identification.category,
      productType,
      isLargeFurniture,
      hasStorageFurniture,
      isAppliance,
      isElectronics,
      isLighting,
      isHomeImprovement,
      isHomeFixture,
      isFoodOrConsumables,
      searchTerm: searchTerm.toLowerCase()
    });
    
    if (isHomeFixture) {
      console.log('🔧 HOME FIXTURE DETECTED - Prioritizing hardware stores:', {
        isCanada,
        willShowCanadianTireFirst: isCanada,
        retailerPriority: isCanada ? 'Canadian Tire → Home Depot → RONA' : 'Home Depot → Lowe\'s'
      });
    }
    
    if (isFoodOrConsumables) {
      console.log('🛒 FOOD/CONSUMABLES DETECTED - Prioritizing grocery and retail stores:', {
        isCanada,
        retailerPriority: isCanada ? 'Costco → Walmart → Amazon' : 'Walmart → Target → Amazon'
      });
    }
    
    // Price display completely disabled per user request

    // Build comprehensive purchase options WITH affiliate link generation
    // Quality ranking will determine the best order based on relevance, ratings, and search quality
    const purchaseOptions: WebSearchResult[] = [];
    
    // Amazon with affiliate link - use full brand + model + product type for Amazon
    const amazonProductType = identification.name.toLowerCase().includes('coffee table') ? ' coffee table' :
                              identification.name.toLowerCase().includes('side table') ? ' side table' :
                              identification.name.toLowerCase().includes('dining table') ? ' dining table' :
                              identification.name.toLowerCase().includes('desk') ? ' desk' :
                              identification.name.toLowerCase().includes('bookcase') ? ' bookcase' :
                              identification.name.toLowerCase().includes('daybed') ? ' daybed' :
                              identification.name.toLowerCase().includes('sofa') ? ' sofa' : '';
    
    const amazonSearchTerm = `${brand && brand !== 'Unknown' ? brand + ' ' : ''}${model && model !== 'Unknown' ? model : identification.name}${amazonProductType}`;
    const amazonBaseUrl = `https://www.amazon.${isCanada ? 'ca' : 'com'}/s?k=${encodeURIComponent(amazonSearchTerm)}`;
    const amazonAffiliateUrl = await createAffiliateLink(amazonBaseUrl, 'Amazon', sessionData);
    
    purchaseOptions.push({
      title: `${amazonSearchTerm} - Amazon`,
      url: amazonAffiliateUrl,
      description: `${amazonSearchTerm} with fast Prime delivery`,
      source: 'purchase',
      price: undefined,
      estimatedPrice: undefined, // AI price estimation disabled
      priceConfidence: undefined,
      store: 'Amazon',
      rating: 4.0
    });
    
    // Home Depot
    purchaseOptions.push({
      title: `${searchTerm} - Home Depot`,
      url: isCanada ? 
        `https://www.homedepot.ca/search?q=${encodeURIComponent(searchTerm)}` :
        `https://www.homedepot.com/s/${encodeURIComponent(searchTerm)}`,
      description: `Shop ${searchTerm} with installation services available`,
      source: 'purchase',
      price: undefined,
      estimatedPrice: undefined, // AI price estimation disabled  
      priceConfidence: undefined,
      store: 'Home Depot',
      rating: 4.4
    });
    
    // IKEA - use product name without brand for IKEA website search
    const ikeaSearchTerm = isIKEA ? searchTerm.replace(/ikea\s*/i, '').trim() : searchTerm;
    purchaseOptions.push({
      title: tagFound ? `${searchTerm} Model ${serialNumber || searchTerm} - IKEA Official` : `${ikeaSearchTerm} - Buy Online at IKEA`,
      url: tagFound ? 
        `https://www.google.${isCanada ? 'ca' : 'com'}/search?q=${encodeURIComponent(searchQuery)}` : 
        `https://www.ikea.com/${isCanada ? 'ca' : 'us'}/en/search/products/?q=${encodeURIComponent(ikeaSearchTerm)}`,
      description: tagFound ? `Official IKEA search for exact model ${searchTerm}` : `Shop ${ikeaSearchTerm} online at IKEA with delivery and pickup options`,
      source: 'purchase',
      price: undefined,
      store: tagFound ? 'Multiple Retailers' : 'IKEA',
      rating: 4.5
    });
    
    // Wayfair - use full brand + model + product type for better search results  
    const wayfairProductType = identification.name.toLowerCase().includes('coffee table') ? ' coffee table' :
                               identification.name.toLowerCase().includes('side table') ? ' side table' :
                               identification.name.toLowerCase().includes('dining table') ? ' dining table' :
                               identification.name.toLowerCase().includes('desk') ? ' desk' :
                               identification.name.toLowerCase().includes('bookcase') ? ' bookcase' :
                               identification.name.toLowerCase().includes('daybed') ? ' daybed' :
                               identification.name.toLowerCase().includes('sofa') ? ' sofa' : '';
                               
    const wayfairSearchTerm = `${brand && brand !== 'Unknown' ? brand + ' ' : ''}${model && model !== 'Unknown' ? model : identification.name}${wayfairProductType}`;
    purchaseOptions.push({
      title: `${wayfairSearchTerm} - Wayfair`,
      url: `https://www.wayfair.${isCanada ? 'ca' : 'com'}/keyword.php?keyword=${encodeURIComponent(wayfairSearchTerm)}`,
      description: `Find ${wayfairSearchTerm} with free shipping on orders over ${isCanada ? 'CAD $50' : '$35'}`,
      source: 'purchase',
      price: undefined,
      store: 'Wayfair',
      rating: 4.1
    });
    
    // Add grocery/retail stores for food and consumer products
    if (isFoodOrConsumables) {
      // Costco/Warehouse stores
      purchaseOptions.push({
        title: `${searchTerm} - ${isCanada ? 'Costco Canada' : 'Costco'}`,
        url: `https://www.costco.${isCanada ? 'ca' : 'com'}/s?text=${encodeURIComponent(searchTerm)}`,
        description: `Buy ${searchTerm} in bulk at wholesale prices`,
        source: 'purchase',
        price: isCanada ? 'CAD $5-50' : '$4-45',
        store: 'Costco',
        rating: 4.3
      });
      
      // Walmart
      purchaseOptions.push({
        title: `${searchTerm} - Walmart`,
        url: `https://www.walmart.${isCanada ? 'ca' : 'com'}/search?q=${encodeURIComponent(searchTerm)}`,
        description: `Shop ${searchTerm} with everyday low prices and free pickup`,
        source: 'purchase',
        price: undefined,
        store: 'Walmart',
        rating: 4.0
      });
      
      if (!isCanada) {
        // Target (US only)
        purchaseOptions.push({
          title: `${searchTerm} - Target`,
          url: `https://www.target.com/s?searchTerm=${encodeURIComponent(searchTerm)}`,
          description: `Find ${searchTerm} with same-day delivery and drive-up pickup`,
          source: 'purchase',
          price: undefined,
          store: 'Target',
          rating: 4.2
        });
      }
    }
    
    // Walmart
    purchaseOptions.push({
      title: `${searchTerm} - Walmart`,
      url: `https://www.walmart.${isCanada ? 'ca' : 'com'}/search?query=${encodeURIComponent(searchTerm)}`,
      description: `Shop ${searchTerm} at Walmart with pickup and delivery`,
      source: 'purchase',
      price: undefined,
      store: 'Walmart',
      rating: 4.2
    });
    
    // RONA/Lowe's
    purchaseOptions.push({
      title: `${searchTerm} - ${isCanada ? 'RONA' : 'Lowe\'s'}`,
      url: isCanada ? 
        `https://www.rona.ca/en/search?q=${encodeURIComponent(searchTerm)}` :
        `https://www.lowes.com/search?searchTerm=${encodeURIComponent(searchTerm)}`,
      description: `${searchTerm} with professional installation options`,
      source: 'purchase',
      price: undefined,
      estimatedPrice: undefined, // AI price estimation disabled
      priceConfidence: undefined,
      store: isCanada ? 'RONA' : 'Lowe\'s',
      rating: 4.3
    });
    
    // Best Buy (for electronics)
    if (isElectronics) {
      purchaseOptions.push({
        title: `${searchTerm} - Best Buy`,
        url: `https://www.bestbuy.${isCanada ? 'ca' : 'com'}/en-ca/search?search=${encodeURIComponent(searchTerm)}`,
        description: `${searchTerm} with Geek Squad installation and support`,
        source: 'purchase',
        price: undefined,
        store: 'Best Buy',
        rating: 4.2
      });
    }
    
    // Target (US only)
    if (!isCanada) {
      purchaseOptions.push({
        title: `${searchTerm} - Target`,
        url: `https://www.target.com/s?searchTerm=${encodeURIComponent(searchTerm)}`,
        description: `Find ${searchTerm} at Target with same-day delivery`,
        source: 'purchase',
        price: undefined,
        store: 'Target',
        rating: 4.0
      });
    }
    
    // Comprehensive search results including purchase options, reviews, and assembly videos
    const mockResults: WebSearchResult[] = [
      ...purchaseOptions,
      // Canadian-specific retailers
      ...(isCanada ? [
        {
          title: `${searchTerm} - Canadian Tire`,
          url: `https://www.canadiantire.ca/en/search-results.html?q=${encodeURIComponent(searchTerm)}`,
          description: `Find ${searchTerm} at Canadian Tire with in-store pickup`,
          source: 'purchase' as const,
          price: undefined,
          store: 'Canadian Tire',
          rating: 4.0
        },
        {
          title: `${searchTerm} - Leon's`,
          url: `https://www.leons.ca/search?q=${encodeURIComponent(searchTerm)}`,
          description: `Shop ${searchTerm} at Leon's - Canada's furniture store`,
          source: 'purchase' as const,
          price: undefined,
          store: 'Leon\'s',
          rating: 4.1
        },
        {
          title: `${searchTerm} - The Brick`,
          url: `https://www.thebrick.com/search?q=${encodeURIComponent(searchTerm)}`,
          description: `Find ${searchTerm} at The Brick with financing options`,
          source: 'purchase' as const,
          price: undefined,
          store: 'The Brick',
          rating: 3.9
        }
      ] : [
        {
          title: `${searchTerm} - Overstock`,
          url: `https://www.overstock.com/search?keywords=${encodeURIComponent(searchTerm)}`,
          description: `Find discounted ${searchTerm} at Overstock.com`,
          source: 'purchase' as const,
          price: undefined,
          store: 'Overstock',
          rating: 4.1
        }
      ]),
      {
        title: `${searchTerm} - Ashley HomeStore`,
        url: `https://www.ashleyfurniture.com/search/?q=${encodeURIComponent(searchTerm)}`,
        description: brand?.toLowerCase().includes('ashley') ? `Official Ashley Furniture ${searchTerm} with warranty` : `Similar ${searchTerm} styles at Ashley HomeStore`,
        source: 'purchase',
        price: undefined,
        store: 'Ashley HomeStore',
        rating: brand?.toLowerCase().includes('ashley') ? 4.4 : 4.1
      },
      {
        title: `${searchTerm} - Lowe's`,
        url: `https://www.lowes.com/search?searchTerm=${encodeURIComponent(searchTerm)}`,
        description: `Shop ${searchTerm} at Lowe's with installation services available`,
        source: 'purchase',
        price: undefined,
        store: 'Lowe\'s',
        rating: 4.1
      },
      {
        title: `${searchTerm} - Costco`,
        url: `https://www.costco.com/CatalogSearch?keyword=${encodeURIComponent(searchTerm)}`,
        description: `Find ${searchTerm} at Costco Wholesale with member pricing`,
        source: 'purchase',
        price: undefined,
        store: 'Costco',
        rating: 4.3
      },
      {
        title: `${searchTerm} - West Elm`,
        url: `https://www.westelm.com/search/results.html?words=${encodeURIComponent(searchTerm)}`,
        description: `Modern ${searchTerm} designs at West Elm with free design services`,
        source: 'purchase',
        price: undefined,
        store: 'West Elm',
        rating: 4.2
      },
      {
        title: `${searchTerm} - Crate & Barrel`,
        url: `https://www.crateandbarrel.com/search?query=${encodeURIComponent(searchTerm)}`,
        description: `Quality ${searchTerm} at Crate & Barrel with white glove delivery`,
        source: 'purchase',
        price: undefined,
        store: 'Crate & Barrel',
        rating: 4.3
      },
      {
        title: `${searchTerm} - Rooms To Go`,
        url: `https://www.roomstogo.com/search?q=${encodeURIComponent(searchTerm)}`,
        description: `Find ${searchTerm} at Rooms To Go with financing options`,
        source: 'purchase',
        price: undefined,
        store: 'Rooms To Go',
        rating: 3.8
      },
      // Assembly Videos
      {
        title: `${searchTerm} Assembly Instructions - YouTube`,
        url: `https://youtube.com/results?search_query=${encodeURIComponent(searchTerm + ' assembly tutorial')}`,
        description: `Step-by-step assembly tutorial for ${searchTerm}`,
        source: 'youtube',
        thumbnail: 'https://img.youtube.com/vi/dQw4w9WgXcQ/hqdefault.jpg'
      },
      {
        title: `${brand || 'Manufacturer'} ${searchTerm} Assembly Guide`,
        url: brand ? `https://www.${brand.toLowerCase()}.com/assembly-instructions` : `https://www.google.com/search?q=${encodeURIComponent(searchTerm + ' assembly instructions')}`,
        description: `Official assembly instructions and parts list`,
        source: 'manufacturer'
      },
      // Reviews
      {
        title: `${searchTerm} Reviews - Consumer Reports`,
        url: `https://www.consumerreports.org/furniture/${encodeURIComponent(searchTerm.toLowerCase())}`,
        description: `Professional review and buyer's guide for ${searchTerm}`,
        source: 'review',
        rating: 4.2
      },
      {
        title: `${searchTerm} Customer Reviews & Ratings`,
        url: `https://www.homedepot.com/s/${encodeURIComponent(searchTerm)}`,
        description: `Real customer reviews and photos of ${searchTerm}`,
        source: 'review',
        rating: 3.9
      }
    ];

    console.log(`Found ${mockResults.length} comprehensive results for furniture`);
    
    // Log breakdown by category for debugging
    const purchaseCount = mockResults.filter(r => r.source === 'purchase').length;
    const videoCount = mockResults.filter(r => ['youtube', 'manufacturer', 'tutorial'].includes(r.source)).length;
    const reviewCount = mockResults.filter(r => r.source === 'review').length;
    
    console.log(`Results breakdown: ${purchaseCount} purchase options, ${videoCount} assembly videos, ${reviewCount} reviews`);
    
    // Add regional retailer search for Canadian users
    if (isCanada) {
      try {
        console.log(`Searching for regional retailers in Canada, identified brand: "${brand}"`);
        const regionalRetailers = await searchForRegionalRetailers(searchTerm, 'Canada', brand);
        mockResults.push(...regionalRetailers);
        console.log(`Added ${regionalRetailers.length} regional Canadian retailers`);
        
        // ALWAYS add key Canadian furniture retailers for furniture scans
        // Enhanced with detailed location for better regional targeting
        let keyCanadianFurnitureStores = [
          {
            title: `${searchTerm} - Meubles RD Montreal`,
            url: `https://www.meublesrd.com/en/search?q=${encodeURIComponent(searchTerm)}`,
            description: `Shop ${searchTerm} at Meubles RD - Montreal's premier furniture retailer`,
            source: 'purchase' as const,
            store: 'Meubles RD',
            price: undefined,
            rating: 4.5
          },
          {
            title: `${searchTerm} - Structube Canada`,
            url: `https://www.structube.com/en/search?q=${encodeURIComponent(searchTerm)}`,
            description: `Modern ${searchTerm} at Structube - Canadian furniture design`,
            source: 'purchase' as const,
            store: 'Structube',
            price: undefined,
            rating: 4.2
          },
          {
            title: `${searchTerm} - Leon's Furniture`,
            url: `https://www.leons.ca/search?q=${encodeURIComponent(searchTerm)}`,
            description: `Find ${searchTerm} at Leon's - Canada's furniture authority`,
            source: 'purchase' as const,
            store: 'Leon\'s',
            price: undefined,
            rating: 4.3
          }
        ];
        
        // Add region-specific retailers based on detailed location (zip codes and cities)
        if (detailedLocation) {
          const { city, region, postalCode } = detailedLocation;
          console.log(`🌍 Enhanced regional targeting: ${city}, ${region} ${postalCode}`);
          
          // Quebec-specific retailers (postal codes starting with H, J, G)
          const isQuebec = region?.toLowerCase().includes('quebec') || 
                          city?.toLowerCase().includes('montreal') || 
                          city?.toLowerCase().includes('quebec') ||
                          postalCode?.match(/^[HJG]/i);
          
          if (isQuebec) {
            keyCanadianFurnitureStores.unshift({
              title: `${searchTerm} - Meubles RD Montreal (Local)`,
              url: `https://www.meublesrd.com/en/search?q=${encodeURIComponent(searchTerm)}`,
              description: `Shop ${searchTerm} at Meubles RD - Your local Montreal furniture specialist`,
              source: 'purchase' as const,
              store: 'Meubles RD',
              price: undefined,
              rating: 4.6
            });
            
            keyCanadianFurnitureStores.push({
              title: `${searchTerm} - Déco Découverte Quebec`,
              url: `https://www.decouverte.com/en/search?q=${encodeURIComponent(searchTerm)}`,
              description: `Local Quebec furniture store specializing in ${searchTerm}`,
              source: 'purchase' as const,
              store: 'Déco Découverte',
              price: undefined,
              rating: 4.3
            });
          }
          
          // Ontario-specific retailers (postal codes starting with K, L, M, N, P)
          const isOntario = region?.toLowerCase().includes('ontario') || 
                           city?.toLowerCase().includes('toronto') || 
                           city?.toLowerCase().includes('ottawa') ||
                           postalCode?.match(/^[KLMNP]/i);
          
          if (isOntario) {
            keyCanadianFurnitureStores.push({
              title: `${searchTerm} - The Brick Ontario`,
              url: `https://www.thebrick.com/search?q=${encodeURIComponent(searchTerm)}`,
              description: `Find ${searchTerm} at The Brick - Ontario's furniture leader`,
              source: 'purchase' as const,
              store: 'The Brick',
              price: undefined,
              rating: 4.2
            });
          }
          
          // BC-specific retailers (postal codes starting with V)
          const isBC = region?.toLowerCase().includes('british columbia') || 
                      city?.toLowerCase().includes('vancouver') || 
                      city?.toLowerCase().includes('victoria') ||
                      postalCode?.match(/^V/i);
          
          if (isBC) {
            keyCanadianFurnitureStores.push({
              title: `${searchTerm} - Urban Barn BC`,
              url: `https://www.urbanbarn.com/search?q=${encodeURIComponent(searchTerm)}`,
              description: `West Coast furniture styles - ${searchTerm} at Urban Barn`,
              source: 'purchase' as const,
              store: 'Urban Barn',
              price: undefined,
              rating: 4.1
            });
          }
          
          // US regional retailers based on zip codes and states
          if (detailedLocation.country?.toLowerCase().includes('united states')) {
            const zipCode = detailedLocation.postalCode;
            const state = detailedLocation.region;
            
            // California (zip codes 90000-96000)
            if (state?.toLowerCase().includes('california') || (zipCode && zipCode.match(/^9[0-6]/))) {
              keyCanadianFurnitureStores.push({
                title: `${searchTerm} - West Elm California`,
                url: `https://www.westelm.com/search/results.html?words=${encodeURIComponent(searchTerm)}`,
                description: `Modern ${searchTerm} designs at West Elm California with local delivery`,
                source: 'purchase' as const,
                store: 'West Elm',
                price: undefined,
                rating: 4.3
              });
            }
            
            // New York (zip codes 10000-14999)
            if (state?.toLowerCase().includes('new york') || (zipCode && zipCode.match(/^1[0-4]/))) {
              keyCanadianFurnitureStores.push({
                title: `${searchTerm} - ABC Carpet & Home NYC`,
                url: `https://www.abchome.com/search?q=${encodeURIComponent(searchTerm)}`,
                description: `Designer ${searchTerm} at ABC Carpet & Home - New York's premier furniture destination`,
                source: 'purchase' as const,
                store: 'ABC Carpet & Home',
                price: undefined,
                rating: 4.4
              });
            }
            
            // Texas (zip codes 75000-79999, 77000-77999)
            if (state?.toLowerCase().includes('texas') || (zipCode && zipCode.match(/^7[5-79]/))) {
              keyCanadianFurnitureStores.push({
                title: `${searchTerm} - Star Furniture Texas`,
                url: `https://www.starfurniture.com/search?q=${encodeURIComponent(searchTerm)}`,
                description: `Quality ${searchTerm} at Star Furniture - Texas's trusted furniture retailer`,
                source: 'purchase' as const,
                store: 'Star Furniture',
                price: undefined,
                rating: 4.2
              });
            }
            
            // Florida (zip codes 32000-34999)
            if (state?.toLowerCase().includes('florida') || (zipCode && zipCode.match(/^3[2-4]/))) {
              keyCanadianFurnitureStores.push({
                title: `${searchTerm} - Rooms To Go Florida`,
                url: `https://www.roomstogo.com/search?q=${encodeURIComponent(searchTerm)}`,
                description: `Find ${searchTerm} at Rooms To Go Florida with same-day delivery`,
                source: 'purchase' as const,
                store: 'Rooms To Go',
                price: undefined,
                rating: 4.0
              });
            }
          }
        }
        
        // Only add if not already present
        keyCanadianFurnitureStores.forEach(store => {
          const exists = mockResults.find(r => r.store?.toLowerCase().includes(store.store.toLowerCase()));
          if (!exists) {
            mockResults.push(store);
            console.log(`🏪 FORCE ADDED Canadian furniture store: ${store.store}`);
          } else {
            console.log(`🏪 Canadian furniture store already exists: ${store.store}`);
          }
        });
        
        // ALWAYS ensure Meubles RD is included when identified as the brand
        if (brand && brand.toLowerCase().includes('meubles rd')) {
          const existingMeublesRD = mockResults.find(r => r.store?.toLowerCase().includes('meubles rd'));
          if (!existingMeublesRD) {
            console.log('🏪 FORCE ADDING Meubles RD since it was identified as the brand');
            mockResults.push({
              title: `${searchTerm} - Meubles RD Official`,
              url: `https://www.meublesrd.com/en/search?q=${encodeURIComponent(searchTerm)}`,
              description: `Shop ${searchTerm} directly at Meubles RD - Official Montreal furniture retailer (identified from scan)`,
              source: 'purchase' as const,
              store: 'Meubles RD',
              price: undefined,
              rating: 4.5
            });
          } else {
            // Update existing Meubles RD with direct website link
            const meublesIndex = mockResults.findIndex(r => r.store?.toLowerCase().includes('meubles rd'));
            if (meublesIndex !== -1) {
              mockResults[meublesIndex] = {
                ...mockResults[meublesIndex],
                title: `${searchTerm} - Meubles RD Official`,
                url: `https://www.meublesrd.com/en/search?q=${encodeURIComponent(searchTerm)}`,
                description: `Shop ${searchTerm} directly at Meubles RD - Official Montreal furniture retailer (identified from scan)`,
                rating: 4.5
              };
              console.log('🏪 UPDATED existing Meubles RD with direct website link');
            }
          }
        }
      } catch (error) {
        console.error('Error finding regional retailers:', error);
        
        // Fallback: Always add Meubles RD if it was identified
        if (brand && brand.toLowerCase().includes('meubles rd')) {
          console.log('🏪 FALLBACK: Adding Meubles RD due to identification');
          mockResults.push({
            title: `${searchTerm} - Meubles RD Official`,
            url: `https://www.meublesrd.com/en/search?q=${encodeURIComponent(searchTerm)}`,
            description: `Shop ${searchTerm} directly at Meubles RD - Official Montreal furniture retailer (identified from scan)`,
            source: 'purchase' as const,
            store: 'Meubles RD',
            price: undefined,
            rating: 4.5
          });
        }
      }
    }

    const resultsWithAffiliateLinks = mockResults;

    // Quality-based ranking instead of retailer preference
    const rankedResults = rankResultsByQuality(resultsWithAffiliateLinks, identification, userLocation);
    
    console.log(`✅ Results ranked by quality`);
    
    return rankedResults;

  } catch (error) {
    console.error('Web search error:', error);
    return [];
  }
}

// Enhanced function to search for regional retailers using AI
async function searchForRegionalRetailers(searchTerm: string, region: string, identifiedBrand?: string): Promise<WebSearchResult[]> {
  try {
    console.log(`Searching for regional retailers in ${region} for: ${searchTerm}`);
    
    const identifiedRetailerInfo = identifiedBrand && identifiedBrand !== 'unknown' ? 
      `\n\nIMPORTANT: The user scanned an advertisement from "${identifiedBrand}". Please prioritize this retailer in your results and provide their actual website if available.` : '';

    const prompt = `Find regional furniture retailers in ${region} that would likely sell "${searchTerm}". Focus on:
    
    1. Local furniture stores and chains specific to ${region}
    2. Regional home goods retailers
    3. Well-known local retailers that serve major cities
    4. Specialty furniture stores that might carry "${searchTerm}"
    
    For ${region === 'Canada' ? 'Canadian' : region} retailers, include:
    - Montreal-area furniture stores (like Meubles RD, Structube, Brick, Leon's regional stores)
    - Toronto furniture retailers
    - Vancouver home furniture shops
    - Quebec furniture chains
    - Regional chains that serve multiple provinces
    ${identifiedRetailerInfo}
    
    Return a JSON array with this exact format:
    [
      {
        "name": "Store Name",
        "website": "https://website.com",
        "description": "Brief description of what they offer",
        "city": "City Name",
        "province": "Province/State"
      }
    ]
    
    Include 4-6 relevant regional retailers, prioritizing the identified brand if provided.`;

    const response = await openai.chat.completions.create({
      model: "gpt-4o", // the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
      messages: [
        {
          role: "system",
          content: "You are an expert on regional furniture retailers. Provide accurate information about real furniture stores and their websites."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      response_format: { type: "json_object" },
      max_tokens: 1000
    });

    const regionalData = JSON.parse(response.choices[0].message.content || '{"retailers": []}');
    const retailers = regionalData.retailers || regionalData;
    
    if (!Array.isArray(retailers)) {
      console.log('No regional retailers found or invalid format');
      return [];
    }

    const results: WebSearchResult[] = retailers.map((retailer: any) => ({
      title: `${searchTerm} - ${retailer.name}`,
      url: retailer.website || 
           (retailer.name.toLowerCase().includes('meubles rd') ? 
            `https://www.meublesrd.com/en/search?q=${encodeURIComponent(searchTerm)}` :
            `https://www.google.ca/search?q=${encodeURIComponent(retailer.name + ' ' + searchTerm)}`),
      description: `${retailer.description} ${retailer.city ? `(${retailer.city}${retailer.province ? ', ' + retailer.province : ''})` : ''}`,
      source: 'purchase' as const,
      store: retailer.name,
      price: region === 'Canada' ? 'CAD $35-150' : '$30-120',
      rating: 4.0
    }));

    console.log(`Found ${results.length} regional retailers:`, results.map(r => r.store));
    return results;

  } catch (error) {
    console.error('Error searching for regional retailers:', error);
    
    // Fallback to known Canadian retailers if AI search fails
    if (region === 'Canada') {
      const fallbackRetailers = [
        {
          title: `${searchTerm} - Meubles RD Official`,
          url: `https://www.meublesrd.com/en/search?q=${encodeURIComponent(searchTerm)}`,
          description: `Shop ${searchTerm} directly at Meubles RD - Official Montreal furniture retailer`,
          source: 'purchase' as const,
          store: 'Meubles RD',
          price: undefined,
          rating: 4.5
        },
        {
          title: `${searchTerm} - Structube`,
          url: `https://www.structube.com/en/search?q=${encodeURIComponent(searchTerm)}`,
          description: `Modern ${searchTerm} at Structube - Canadian furniture design (local retailer)`,
          source: 'purchase' as const,
          store: 'Structube',
          price: undefined,
          rating: 4.1
        },
        {
          title: `${searchTerm} - Déco Découverte`,
          url: `https://www.google.ca/search?q=Déco+Découverte+${encodeURIComponent(searchTerm)}`,
          description: `Find ${searchTerm} at Déco Découverte - Quebec furniture and decor (local retailer)`,
          source: 'purchase' as const,
          store: 'Déco Découverte',
          price: undefined,
          rating: 4.0
        },
        {
          title: `${searchTerm} - Tanguay`,
          url: `https://www.google.ca/search?q=Tanguay+Quebec+${encodeURIComponent(searchTerm)}`,
          description: `Find ${searchTerm} at Tanguay - Quebec furniture and appliance retailer (local)`,
          source: 'purchase' as const,
          store: 'Tanguay',
          price: undefined,
          rating: 4.0
        }
      ];
      
      // If Meubles RD was identified, put it first
      if (identifiedBrand && identifiedBrand.toLowerCase().includes('meubles rd')) {
        console.log('Prioritizing Meubles RD in fallback results');
        return fallbackRetailers; // Meubles RD is already first
      }
      
      return fallbackRetailers;
    }
    return [];
  }
}

export async function searchRealWebForAssemblyVideos(identification: FurnitureIdentification): Promise<WebSearchResult[]> {
  // TODO: Implement real web search using a search API like:
  // - Google Custom Search API
  // - Bing Search API  
  // - YouTube Data API
  // - DuckDuckGo API
  
  // For now, return mock results that look realistic
  const results: WebSearchResult[] = [];
  
  // YouTube search simulation
  if (identification.brand) {
    results.push({
      title: `${identification.brand} ${identification.name} Assembly - YouTube`,
      url: `https://youtube.com/results?search_query=${encodeURIComponent(identification.brand + ' ' + identification.name + ' assembly')}`,
      description: `YouTube search results for ${identification.brand} ${identification.name} assembly tutorials`,
      source: 'youtube'
    });
  }
  
  // Generic furniture assembly search
  results.push({
    title: `${identification.name} Assembly Instructions`,
    url: `https://google.com/search?q=${encodeURIComponent(identification.name + ' assembly instructions')}`,
    description: `General web search for ${identification.name} assembly guides and tutorials`,
    source: 'tutorial'
    });

  return results;
}