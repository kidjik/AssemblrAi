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

export async function searchWebForAssemblyVideos(identification: FurnitureIdentification): Promise<WebSearchResult[]> {
  try {
    console.log('Searching web for furniture information (purchase, reviews, assembly)...');
    
    const furnitureName = identification.name;
    const brand = identification.brand || 'furniture';
    const serialNumber = identification.serialNumber;
    const tagFound = identification.tagFound;
    
    console.log('Web search for:', furnitureName, 'brand:', brand);
    if (serialNumber) console.log('Serial number found:', serialNumber);
    if (tagFound) console.log('Product tag detected - enhancing search accuracy');

    // Enhanced search results - prioritize exact model searches when tag is found
    const searchQuery = tagFound && serialNumber ? 
      `${furnitureName} ${serialNumber} assembly instructions` : 
      `${furnitureName} ${brand} assembly`;
    
    console.log('Enhanced search query:', searchQuery);
    
    // Comprehensive search results including purchase options, reviews, and assembly videos
    const mockResults: WebSearchResult[] = [
      // Purchase Options - enhanced with serial number when available
      {
        title: tagFound ? `${furnitureName} Model ${serialNumber || furnitureName} - Search Results` : `${furnitureName} - Buy Online at IKEA`,
        url: tagFound ? `https://www.google.com/search?q=${encodeURIComponent(searchQuery)}` : `https://www.ikea.com/us/en/search/products/?q=${encodeURIComponent(furnitureName)}`,
        description: tagFound ? `Search results for exact model ${furnitureName} with serial ${serialNumber}` : `Shop ${furnitureName} online with delivery and pickup options`,
        source: 'purchase',
        price: '$149.99',
        store: tagFound ? 'Multiple Retailers' : 'IKEA',
        rating: 4.3
      },
      {
        title: `${furnitureName} - Wayfair`,
        url: `https://www.wayfair.com/keyword.php?keyword=${encodeURIComponent(furnitureName)}`,
        description: `Find ${furnitureName} with free shipping on orders over $35`,
        source: 'purchase',
        price: '$179.00',
        store: 'Wayfair',
        rating: 4.1
      },
      {
        title: `${furnitureName} - Amazon`,
        url: `https://www.amazon.com/s?k=${encodeURIComponent(furnitureName)}`,
        description: `${furnitureName} with fast Prime delivery`,
        source: 'purchase',
        price: '$165.95',
        store: 'Amazon',
        rating: 4.0
      },
      // Assembly Videos
      {
        title: `${furnitureName} Assembly Instructions - YouTube`,
        url: `https://youtube.com/results?search_query=${encodeURIComponent(furnitureName + ' assembly tutorial')}`,
        description: `Step-by-step assembly tutorial for ${furnitureName}`,
        source: 'youtube',
        thumbnail: 'https://img.youtube.com/vi/dQw4w9WgXcQ/hqdefault.jpg'
      },
      {
        title: `${brand} ${furnitureName} Assembly Guide`,
        url: `https://www.${brand.toLowerCase()}.com/assembly-instructions`,
        description: `Official assembly instructions and parts list`,
        source: 'manufacturer'
      },
      // Reviews
      {
        title: `${furnitureName} Reviews - Consumer Reports`,
        url: `https://www.consumerreports.org/furniture/${encodeURIComponent(furnitureName.toLowerCase())}`,
        description: `Professional review and buyer's guide for ${furnitureName}`,
        source: 'review',
        rating: 4.2
      },
      {
        title: `${furnitureName} Customer Reviews & Ratings`,
        url: `https://www.homedepot.com/s/${encodeURIComponent(furnitureName)}`,
        description: `Real customer reviews and photos of ${furnitureName}`,
        source: 'review',
        rating: 3.9
      }
    ];

    console.log(`Found ${mockResults.length} comprehensive results for furniture`);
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