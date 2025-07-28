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
  productType: 'furniture' | 'appliance' | 'electronics' | 'lighting' | 'home-improvement' | 'other';
  confidence: number;
  description: string;
  searchTerms: string[];
}

import { estimateFurniturePrice } from './ai.js';

export async function searchWebForAssemblyVideos(identification: FurnitureIdentification, userLocation?: string): Promise<WebSearchResult[]> {
  try {
    console.log('Searching web for furniture information (purchase, reviews, assembly)...');
    console.log('User location:', userLocation || 'Not specified (defaulting to US)');
    
    // Get AI price estimation
    let priceEstimate;
    try {
      priceEstimate = await estimateFurniturePrice(identification, userLocation);
      console.log('AI price estimation:', priceEstimate);
    } catch (error) {
      console.warn('Price estimation failed, using fallback pricing:', error);
      priceEstimate = null;
    }
    
    const brand = identification.brand;
    const model = identification.model;
    const serialNumber = identification.serialNumber;
    const tagFound = identification.tagFound;
    const isCanada = userLocation?.toLowerCase().includes('canada') || userLocation?.toLowerCase().includes('ca');
    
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
      } else {
        // Use generic product name for other home fixtures
        genericTerm = identification.name;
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
      // Use brand + model when both are known and specific (but not for complex home fixtures)
      searchTerm = brand !== model ? `${brand} ${model}` : brand;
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
      willShowCanadianStores: isCanada ? 'YES' : 'NO'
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
      searchTerm: searchTerm.toLowerCase()
    });
    
    if (isHomeFixture) {
      console.log('🔧 HOME FIXTURE DETECTED - Prioritizing hardware stores:', {
        isCanada,
        willShowCanadianTireFirst: isCanada,
        retailerPriority: isCanada ? 'Canadian Tire → Home Depot → RONA' : 'Home Depot → Lowe\'s'
      });
    }
    
    // Helper function to get AI price or fallback
    const getPrice = (retailerName: string) => {
      if (priceEstimate) {
        const retailerSpecific = priceEstimate.retailerSpecific?.find(r => 
          r.retailer.toLowerCase().includes(retailerName.toLowerCase())
        );
        if (retailerSpecific) {
          return retailerSpecific.priceRange;
        }
        // Use general AI estimate
        return `${priceEstimate.currency} $${priceEstimate.lowEstimate}-${priceEstimate.highEstimate}`;
      }
      // Fallback to original logic
      return isTableMate ? (isCanada ? 'CAD $28-68' : '$22-52') :
             isLargeFurniture ? (isCanada ? 'CAD $200-600' : '$150-450') :
             (isCanada ? 'CAD $30-150' : '$25-120');
    };

    // Build purchase options with smart retailer prioritization
    const purchaseOptions: WebSearchResult[] = [];
    
    // Canadian Tire FIRST for home fixtures in Canada (per user feedback)
    if (isCanada && isHomeFixture) {
      purchaseOptions.push({
        title: `${searchTerm} - Canadian Tire`,
        url: `https://www.canadiantire.ca/en/search-results.html?q=${encodeURIComponent(searchTerm)}`,
        description: `Find ${searchTerm} at Canadian Tire with in-store pickup - Leading Canadian hardware store`,
        source: 'purchase',
        price: 'CAD $30-500',
        store: 'Canadian Tire',
        rating: 4.3
      });
    }
    
    // Home Depot first for home fixtures (appliances, lighting, and home improvement)
    if (isHomeFixture) {
      purchaseOptions.push({
        title: `${searchTerm} - Home Depot`,
        url: isCanada ? 
          `https://www.homedepot.ca/search?q=${encodeURIComponent(searchTerm)}` :
          `https://www.homedepot.com/s/${encodeURIComponent(searchTerm)}`,
        description: `Shop ${searchTerm} with installation services available - Leading home improvement retailer`,
        source: 'purchase',
        price: getPrice('Home Depot'),
        estimatedPrice: priceEstimate ? `${priceEstimate.currency} $${priceEstimate.lowEstimate}-${priceEstimate.highEstimate}` : undefined,
        priceConfidence: priceEstimate?.confidence,
        store: 'Home Depot',
        rating: 4.4
      });
    }
    
    // RONA (formerly Lowe's Canada) / Lowe's for home fixtures (appliances and home improvement)  
    if (isHomeFixture) {
      purchaseOptions.push({
        title: `${searchTerm} - ${isCanada ? 'RONA' : 'Lowe\'s'}`,
        url: isCanada ? 
          `https://www.rona.ca/en/search?q=${encodeURIComponent(searchTerm)}` :
          `https://www.lowes.com/search?searchTerm=${encodeURIComponent(searchTerm)}`,
        description: `${searchTerm} with professional installation options - ${isCanada ? 'RONA' : 'Lowe\'s'} hardware superstore`,
        source: 'purchase',
        price: getPrice('Lowe\'s'),
        estimatedPrice: priceEstimate ? `${priceEstimate.currency} $${priceEstimate.lowEstimate}-${priceEstimate.highEstimate}` : undefined,
        priceConfidence: priceEstimate?.confidence,
        store: isCanada ? 'RONA' : 'Lowe\'s',
        rating: 4.3
      });
    }
    
    // Best Buy for electronics
    if (isElectronics) {
      purchaseOptions.push({
        title: `${searchTerm} - Best Buy`,
        url: `https://www.bestbuy.${isCanada ? 'ca' : 'com'}/en-ca/search?search=${encodeURIComponent(searchTerm)}`,
        description: `${searchTerm} with Geek Squad installation and support`,
        source: 'purchase',
        price: isCanada ? 'CAD $100-2000' : '$80-1500',
        store: 'Best Buy',
        rating: 4.2
      });
    }
    
    // IKEA first for IKEA products OR large furniture items (major furniture retailer)
    if (isIKEA || (isLargeFurniture || hasStorageFurniture) && productType === 'furniture') {
      purchaseOptions.push({
        title: tagFound ? `${searchTerm} Model ${serialNumber || searchTerm} - IKEA Official` : `${searchTerm} - Buy Online at IKEA`,
        url: tagFound ? 
          `https://www.google.${isCanada ? 'ca' : 'com'}/search?q=${encodeURIComponent(searchQuery)}` : 
          `https://www.ikea.com/${isCanada ? 'ca' : 'us'}/en/search/products/?q=${encodeURIComponent(searchTerm)}`,
        description: tagFound ? `Official IKEA search for exact model ${searchTerm}` : `Shop ${searchTerm} online at IKEA with delivery and pickup options - Major furniture retailer`,
        source: 'purchase',
        price: isCanada ? 'CAD $200-800' : '$150-600',
        store: 'IKEA',
        rating: 4.5
      });
    }
    
    // Wayfair second for large furniture (major online furniture retailer)
    if ((isLargeFurniture || hasStorageFurniture) && productType === 'furniture') {
      purchaseOptions.push({
        title: `${searchTerm} - Shop at Wayfair`,
        url: `https://www.wayfair.${isCanada ? 'ca' : 'com'}/keyword.php?keyword=${encodeURIComponent(searchTerm)}`,
        description: `Browse ${searchTerm} with free shipping options - Major online furniture retailer`,
        source: 'purchase',
        price: isCanada ? 'CAD $250-900' : '$180-700',
        store: 'Wayfair',
        rating: 4.3
      });
    }
    
    // Walmart first for Table Mate (primary seller)
    if (isTableMate) {
      purchaseOptions.push({
        title: `${searchTerm} - Walmart`,
        url: `https://www.walmart.${isCanada ? 'ca' : 'com'}/search?query=${encodeURIComponent(searchTerm)}`,
        description: `Shop ${searchTerm} at Walmart with pickup and delivery - Primary retailer`,
        source: 'purchase',
        price: isCanada ? 'CAD $26-64' : '$20-50',
        store: 'Walmart',
        rating: 4.2
      });
    }

    // Amazon (always high priority)
    purchaseOptions.push({
      title: `${searchTerm} - Amazon`,
      url: `https://www.amazon.${isCanada ? 'ca' : 'com'}/s?k=${encodeURIComponent(searchTerm)}`,
      description: `${searchTerm} with fast Prime delivery`,
      source: 'purchase',
      price: getPrice('Amazon'),
      estimatedPrice: priceEstimate ? `${priceEstimate.currency} $${priceEstimate.lowEstimate}-${priceEstimate.highEstimate}` : undefined,
      priceConfidence: priceEstimate?.confidence,
      store: 'Amazon',
      rating: 4.0
    });
    
    // IKEA for furniture (but only if not already added as primary)
    if (!isTableMate && !isIKEA) {
      purchaseOptions.push({
        title: tagFound ? `${searchTerm} Model ${serialNumber || searchTerm} - Search Results` : `${searchTerm} - Buy Online at IKEA`,
        url: tagFound ? 
          `https://www.google.${isCanada ? 'ca' : 'com'}/search?q=${encodeURIComponent(searchQuery)}` : 
          `https://www.ikea.com/${isCanada ? 'ca' : 'us'}/en/search/products/?q=${encodeURIComponent(searchTerm)}`,
        description: tagFound ? `Search results for exact model ${searchTerm} with serial ${serialNumber}` : `Shop ${searchTerm} online with delivery and pickup options`,
        source: 'purchase',
        price: isCanada ? 'CAD $40-180' : '$30-150',
        store: tagFound ? 'Multiple Retailers' : 'IKEA',
        rating: 4.3
      });
    }
    
    // Home Depot (only if not already added for home fixtures)
    if (!isHomeFixture) {
      purchaseOptions.push({
        title: `${searchTerm} - ${isCanada ? 'Home Depot Canada' : 'Home Depot'}`,
        url: isCanada ? 
          `https://www.homedepot.ca/search?q=${encodeURIComponent(searchTerm)}` :
          `https://www.homedepot.com/s/${encodeURIComponent(searchTerm)}`,
        description: `Shop ${searchTerm} at Home Depot - in-store pickup available`,
        source: 'purchase',
        price: getPrice('Home Depot'),
        estimatedPrice: priceEstimate ? `${priceEstimate.currency} $${priceEstimate.lowEstimate}-${priceEstimate.highEstimate}` : undefined,
        priceConfidence: priceEstimate?.confidence,
        store: isCanada ? 'Home Depot Canada' : 'Home Depot',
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
        price: '$25-60',
        store: 'Target',
        rating: 4.0
      });
    }
    
    // Walmart again for non-Table Mate items (lower priority)
    if (!isTableMate) {
      purchaseOptions.push({
        title: `${searchTerm} - Walmart`,
        url: `https://www.walmart.${isCanada ? 'ca' : 'com'}/search?query=${encodeURIComponent(searchTerm)}`,
        description: `Shop ${searchTerm} at Walmart with pickup and delivery`,
        source: 'purchase',
        price: isCanada ? 'CAD $26-64' : '$20-50',
        store: 'Walmart',
        rating: 3.9
      });
    }
    
    // Wayfair (specialty furniture retailer)
    purchaseOptions.push({
      title: `${searchTerm} - Wayfair`,
      url: `https://www.wayfair.${isCanada ? 'ca' : 'com'}/keyword.php?keyword=${encodeURIComponent(searchTerm)}`,
      description: isTableMate ? `Similar portable tables at Wayfair` : 
                   isIKEA ? `Similar cube storage units at Wayfair` :
                   `Find ${searchTerm} with free shipping on orders over ${isCanada ? 'CAD $50' : '$35'}`,
      source: 'purchase',
      price: isCanada ? 'CAD $45-200' : '$35-180',
      store: 'Wayfair',
      rating: 4.1
    });
    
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
          price: 'CAD $27-65',
          store: 'Canadian Tire',
          rating: 4.0
        },
        {
          title: `${searchTerm} - Leon's`,
          url: `https://www.leons.ca/search?q=${encodeURIComponent(searchTerm)}`,
          description: `Shop ${searchTerm} at Leon's - Canada's furniture store`,
          source: 'purchase' as const,
          price: 'CAD $30-70',
          store: 'Leon\'s',
          rating: 4.1
        },
        {
          title: `${searchTerm} - The Brick`,
          url: `https://www.thebrick.com/search?q=${encodeURIComponent(searchTerm)}`,
          description: `Find ${searchTerm} at The Brick with financing options`,
          source: 'purchase' as const,
          price: 'CAD $28-68',
          store: 'The Brick',
          rating: 3.9
        }
      ] : [
        {
          title: `${searchTerm} - Overstock`,
          url: `https://www.overstock.com/search?keywords=${encodeURIComponent(searchTerm)}`,
          description: `Find discounted ${searchTerm} at Overstock.com`,
          source: 'purchase' as const,
          price: '$22-55',
          store: 'Overstock',
          rating: 4.1
        }
      ]),
      {
        title: `${searchTerm} - Ashley HomeStore`,
        url: `https://www.ashleyfurniture.com/search/?q=${encodeURIComponent(searchTerm)}`,
        description: brand?.toLowerCase().includes('ashley') ? `Official Ashley Furniture ${searchTerm} with warranty` : `Similar ${searchTerm} styles at Ashley HomeStore`,
        source: 'purchase',
        price: brand?.toLowerCase().includes('ashley') ? '$30-70' : '$28-65',
        store: 'Ashley HomeStore',
        rating: brand?.toLowerCase().includes('ashley') ? 4.4 : 4.1
      },
      {
        title: `${searchTerm} - Lowe's`,
        url: `https://www.lowes.com/search?searchTerm=${encodeURIComponent(searchTerm)}`,
        description: `Shop ${searchTerm} at Lowe's with installation services available`,
        source: 'purchase',
        price: '$22-55',
        store: 'Lowe\'s',
        rating: 4.1
      },
      {
        title: `${searchTerm} - Costco`,
        url: `https://www.costco.com/CatalogSearch?keyword=${encodeURIComponent(searchTerm)}`,
        description: `Find ${searchTerm} at Costco Wholesale with member pricing`,
        source: 'purchase',
        price: '$22-52',
        store: 'Costco',
        rating: 4.3
      },
      {
        title: `${searchTerm} - West Elm`,
        url: `https://www.westelm.com/search/results.html?words=${encodeURIComponent(searchTerm)}`,
        description: `Modern ${searchTerm} designs at West Elm with free design services`,
        source: 'purchase',
        price: '$32-75',
        store: 'West Elm',
        rating: 4.2
      },
      {
        title: `${searchTerm} - Crate & Barrel`,
        url: `https://www.crateandbarrel.com/search?query=${encodeURIComponent(searchTerm)}`,
        description: `Quality ${searchTerm} at Crate & Barrel with white glove delivery`,
        source: 'purchase',
        price: '$35-80',
        store: 'Crate & Barrel',
        rating: 4.3
      },
      {
        title: `${searchTerm} - Rooms To Go`,
        url: `https://www.roomstogo.com/search?q=${encodeURIComponent(searchTerm)}`,
        description: `Find ${searchTerm} at Rooms To Go with financing options`,
        source: 'purchase',
        price: '$27-65',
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
    
    return mockResults;

  } catch (error) {
    console.error('Web search error:', error);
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