interface WebSearchResult {
  title: string;
  url: string;
  description: string;
  source: 'youtube' | 'manufacturer' | 'tutorial' | 'purchase' | 'review';
  thumbnail?: string;
  price?: string;
  rating?: number;
  store?: string;
}

interface FurnitureIdentification {
  name: string;
  brand?: string;
  model?: string;
  serialNumber?: string;
  tagFound?: boolean;
  category: string;
  confidence: number;
  description: string;
  searchTerms: string[];
}

export async function searchWebForAssemblyVideos(identification: FurnitureIdentification, userLocation?: string): Promise<WebSearchResult[]> {
  try {
    console.log('Searching web for furniture information (purchase, reviews, assembly)...');
    console.log('User location:', userLocation || 'Not specified (defaulting to US)');
    
    const brand = identification.brand || 'furniture';
    const model = identification.model || identification.name;
    const serialNumber = identification.serialNumber;
    const tagFound = identification.tagFound;
    const isCanada = userLocation?.toLowerCase().includes('canada') || userLocation?.toLowerCase().includes('ca');
    
    // Use brand + model for precise search, avoiding duplicates
    const searchTerm = brand !== 'furniture' && brand !== model ? `${brand} ${model}` : (brand !== 'furniture' ? brand : model);
    
    console.log('🌍 Location processing:', {
      rawLocation: userLocation,
      processedLocation: userLocation?.toLowerCase(),
      isCanadaDetected: isCanada,
      willShowCanadianStores: isCanada ? 'YES' : 'NO'
    });
    
    console.log('Web search for:', searchTerm, '(brand:', brand, 'model:', model, ')');
    if (serialNumber) console.log('Serial number found:', serialNumber);
    if (tagFound) console.log('Product tag detected - enhancing search accuracy');

    // Enhanced search results - use brand + model for precise searches
    const searchQuery = tagFound && serialNumber ? 
      `${searchTerm} ${serialNumber}` : 
      `${searchTerm}`;
    
    console.log('Enhanced search query:', searchQuery);
    
    // Comprehensive search results including purchase options, reviews, and assembly videos
    const mockResults: WebSearchResult[] = [
      // Purchase Options - location-aware URLs
      {
        title: tagFound ? `${searchTerm} Model ${serialNumber || searchTerm} - Search Results` : `${searchTerm} - Buy Online at IKEA`,
        url: tagFound ? 
          `https://www.google.${isCanada ? 'ca' : 'com'}/search?q=${encodeURIComponent(searchQuery)}` : 
          `https://www.ikea.com/${isCanada ? 'ca' : 'us'}/en/search/products/?q=${encodeURIComponent(searchTerm)}`,
        description: tagFound ? `Search results for exact model ${searchTerm} with serial ${serialNumber}` : `Shop ${searchTerm} online with delivery and pickup options`,
        source: 'purchase',
        price: isCanada ? 'CAD $150-300' : '$120-250',
        store: tagFound ? 'Multiple Retailers' : 'IKEA',
        rating: 4.3
      },
      {
        title: `${searchTerm} - Wayfair`,
        url: `https://www.wayfair.${isCanada ? 'ca' : 'com'}/keyword.php?keyword=${encodeURIComponent(searchTerm)}`,
        description: `Find ${searchTerm} with free shipping on orders over ${isCanada ? 'CAD $50' : '$35'}`,
        source: 'purchase',
        price: isCanada ? 'CAD $180-350' : '$140-280',
        store: 'Wayfair',
        rating: 4.1
      },
      {
        title: `${searchTerm} - Amazon`,
        url: `https://www.amazon.${isCanada ? 'ca' : 'com'}/s?k=${encodeURIComponent(searchTerm)}`,
        description: `${searchTerm} with fast Prime delivery`,
        source: 'purchase',
        price: isCanada ? 'CAD $160-320' : '$130-260',
        store: 'Amazon',
        rating: 4.0
      },
      {
        title: `${searchTerm} - ${isCanada ? 'Home Depot Canada' : 'Home Depot'}`,
        url: `https://www.homedepot.${isCanada ? 'ca' : 'com'}/s/${encodeURIComponent(searchTerm)}`,
        description: `Shop ${searchTerm} at Home Depot - in-store pickup available`,
        source: 'purchase',
        price: isCanada ? 'CAD $135-270' : '$105-215',
        store: isCanada ? 'Home Depot Canada' : 'Home Depot',
        rating: 4.2
      },
      // Include Target and Walmart only for US
      ...(isCanada ? [] : [{
        title: `${searchTerm} - Target`,
        url: `https://www.target.com/s?searchTerm=${encodeURIComponent(searchTerm)}`,
        description: `Find ${searchTerm} at Target with same-day delivery`,
        source: 'purchase' as const,
        price: '$125-250',
        store: 'Target',
        rating: 4.0
      }]),
      {
        title: `${searchTerm} - Walmart`,
        url: `https://www.walmart.${isCanada ? 'ca' : 'com'}/search?query=${encodeURIComponent(searchTerm)}`,
        description: `Shop ${searchTerm} at Walmart with pickup and delivery`,
        source: 'purchase',
        price: isCanada ? 'CAD $130-260' : '$100-200',
        store: 'Walmart',
        rating: 3.9
      },
      // Canadian-specific retailers
      ...(isCanada ? [
        {
          title: `${searchTerm} - Canadian Tire`,
          url: `https://www.canadiantire.ca/en/search-results.html?q=${encodeURIComponent(searchTerm)}`,
          description: `Find ${searchTerm} at Canadian Tire with in-store pickup`,
          source: 'purchase' as const,
          price: 'CAD $135-270',
          store: 'Canadian Tire',
          rating: 4.0
        },
        {
          title: `${searchTerm} - Leon's`,
          url: `https://www.leons.ca/search?q=${encodeURIComponent(searchTerm)}`,
          description: `Shop ${searchTerm} at Leon's - Canada's furniture store`,
          source: 'purchase' as const,
          price: 'CAD $150-300',
          store: 'Leon\'s',
          rating: 4.1
        },
        {
          title: `${searchTerm} - The Brick`,
          url: `https://www.thebrick.com/search?q=${encodeURIComponent(searchTerm)}`,
          description: `Find ${searchTerm} at The Brick with financing options`,
          source: 'purchase' as const,
          price: 'CAD $140-280',
          store: 'The Brick',
          rating: 3.9
        }
      ] : [
        {
          title: `${searchTerm} - Overstock`,
          url: `https://www.overstock.com/search?keywords=${encodeURIComponent(searchTerm)}`,
          description: `Find discounted ${searchTerm} at Overstock.com`,
          source: 'purchase' as const,
          price: '$115-230',
          store: 'Overstock',
          rating: 4.1
        }
      ]),
      {
        title: `${searchTerm} - Ashley HomeStore`,
        url: `https://www.ashleyfurniture.com/search/?q=${encodeURIComponent(searchTerm)}`,
        description: brand?.toLowerCase().includes('ashley') ? `Official Ashley Furniture ${searchTerm} with warranty` : `Similar ${searchTerm} styles at Ashley HomeStore`,
        source: 'purchase',
        price: brand?.toLowerCase().includes('ashley') ? '$150-300' : '$140-280',
        store: 'Ashley HomeStore',
        rating: brand?.toLowerCase().includes('ashley') ? 4.4 : 4.1
      },
      {
        title: `${searchTerm} - Lowe's`,
        url: `https://www.lowes.com/search?searchTerm=${encodeURIComponent(searchTerm)}`,
        description: `Shop ${searchTerm} at Lowe's with installation services available`,
        source: 'purchase',
        price: '$115-230',
        store: 'Lowe\'s',
        rating: 4.1
      },
      {
        title: `${searchTerm} - Costco`,
        url: `https://www.costco.com/CatalogSearch?keyword=${encodeURIComponent(searchTerm)}`,
        description: `Find ${searchTerm} at Costco Wholesale with member pricing`,
        source: 'purchase',
        price: '$110-220',
        store: 'Costco',
        rating: 4.3
      },
      {
        title: `${searchTerm} - West Elm`,
        url: `https://www.westelm.com/search/results.html?words=${encodeURIComponent(searchTerm)}`,
        description: `Modern ${searchTerm} designs at West Elm with free design services`,
        source: 'purchase',
        price: '$160-320',
        store: 'West Elm',
        rating: 4.2
      },
      {
        title: `${searchTerm} - Crate & Barrel`,
        url: `https://www.crateandbarrel.com/search?query=${encodeURIComponent(searchTerm)}`,
        description: `Quality ${searchTerm} at Crate & Barrel with white glove delivery`,
        source: 'purchase',
        price: '$175-350',
        store: 'Crate & Barrel',
        rating: 4.3
      },
      {
        title: `${searchTerm} - Rooms To Go`,
        url: `https://www.roomstogo.com/search?q=${encodeURIComponent(searchTerm)}`,
        description: `Find ${searchTerm} at Rooms To Go with financing options`,
        source: 'purchase',
        price: '$135-270',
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
        title: `${brand} ${searchTerm} Assembly Guide`,
        url: `https://www.${brand.toLowerCase()}.com/assembly-instructions`,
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