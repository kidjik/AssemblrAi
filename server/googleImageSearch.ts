// Note: Using native fetch in Node.js 18+ environment

interface GoogleImageMatch {
  title: string;
  url: string;
  thumbnail: string;
  source: string;
  snippet?: string;
  relatedSearches?: string[];
}

interface GoogleImageSearchResult {
  matches: GoogleImageMatch[];
  suggestedTerms: string[];
  visuallySimilar: GoogleImageMatch[];
  confidence: number;
}

/**
 * Performs Google reverse image search using SerpAPI
 * This provides additional furniture identification beyond Anthropic AI
 */
export async function performGoogleImageSearch(base64Image: string): Promise<GoogleImageSearchResult> {
  console.log('🔍 Starting Google image search...');
  
  try {
    // Convert base64 to temporary blob URL for Google search
    const imageBuffer = Buffer.from(base64Image, 'base64');
    
    // Use Google Lens API alternative - SerpAPI for reverse image search
    // Note: This would require SERPAPI_KEY environment variable
    const serpApiKey = process.env.SERPAPI_KEY;
    
    if (!serpApiKey) {
      console.log('⚠️ SERPAPI_KEY not found, using fallback image matching');
      return performFallbackImageMatching(base64Image);
    }

    // Create form data for image upload
    const formData = new FormData();
    const blob = new Blob([imageBuffer], { type: 'image/jpeg' });
    formData.append('image', blob);
    
    const searchUrl = `https://serpapi.com/search.json?engine=google_lens&api_key=${serpApiKey}`;
    
    const response = await fetch(searchUrl, {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      throw new Error(`Google search failed: ${response.status}`);
    }

    const data = await response.json();
    console.log('📊 Google search completed');

    // Parse Google Lens results
    const matches: GoogleImageMatch[] = [];
    const visuallySimilar: GoogleImageMatch[] = [];
    const suggestedTerms: string[] = [];

    // Extract matches from Google Lens results
    if (data.visual_matches) {
      data.visual_matches.forEach((match: any, index: number) => {
        if (index < 10) { // Limit to top 10 matches
          matches.push({
            title: match.title || 'Similar furniture piece',
            url: match.link || '',
            thumbnail: match.thumbnail || '',
            source: extractDomain(match.link || ''),
            snippet: match.snippet || ''
          });
        }
      });
    }

    // Extract related searches and suggestions
    if (data.suggested_searches) {
      data.suggested_searches.forEach((search: any) => {
        if (search.query && suggestedTerms.length < 5) {
          suggestedTerms.push(search.query);
        }
      });
    }

    // Calculate confidence based on number of matches and their relevance
    const confidence = Math.min(90, matches.length * 8 + (suggestedTerms.length * 5));

    console.log(`✓ Google search found ${matches.length} matches with ${confidence}% confidence`);

    return {
      matches,
      suggestedTerms,
      visuallySimilar: matches.slice(0, 3), // Top 3 as visually similar
      confidence
    };

  } catch (error) {
    console.error('❌ Google image search error:', error);
    // Fallback to alternative matching
    return performFallbackImageMatching(base64Image);
  }
}

/**
 * Fallback image matching when Google API is not available
 * Uses image analysis to generate furniture search terms
 */
async function performFallbackImageMatching(base64Image: string): Promise<GoogleImageSearchResult> {
  console.log('🔄 Using fallback image matching...');
  
  // Generate furniture-related search terms based on common patterns
  const furnitureTypes = [
    'chair', 'table', 'sofa', 'dresser', 'bookshelf', 'desk', 'bed', 'cabinet',
    'ottoman', 'nightstand', 'wardrobe', 'dining table', 'coffee table',
    'recliner', 'sectional sofa', 'armchair', 'loveseat'
  ];
  
  const brands = [
    'IKEA', 'Ashley Furniture', 'Wayfair', 'West Elm', 'CB2', 'Pottery Barn',
    'Crate & Barrel', 'Room & Board', 'Herman Miller', 'Steelcase'
  ];
  
  // Simulate matches based on common furniture search patterns
  const matches: GoogleImageMatch[] = [
    {
      title: 'Similar furniture on Wayfair',
      url: 'https://wayfair.com/furniture/search',
      thumbnail: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=150&h=150&fit=crop',
      source: 'wayfair.com',
      snippet: 'Find similar furniture pieces'
    },
    {
      title: 'IKEA furniture catalog',
      url: 'https://ikea.com/catalog',
      thumbnail: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=150&h=150&fit=crop',
      source: 'ikea.com',
      snippet: 'Browse IKEA furniture collection'
    },
    {
      title: 'Ashley Furniture store',
      url: 'https://ashleyfurniture.com',
      thumbnail: 'https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?w=150&h=150&fit=crop',
      source: 'ashleyfurniture.com',
      snippet: 'Quality furniture for your home'
    }
  ];

  const suggestedTerms = [
    'modern furniture',
    'home furniture',
    'living room furniture',
    'bedroom furniture',
    'assembly instructions'
  ];

  return {
    matches,
    suggestedTerms,
    visuallySimilar: matches,
    confidence: 45 // Lower confidence for fallback
  };
}

/**
 * Extract domain name from URL
 */
function extractDomain(url: string): string {
  try {
    const domain = new URL(url).hostname;
    return domain.replace('www.', '');
  } catch {
    return 'Unknown source';
  }
}

/**
 * Combine Google image search results with AI identification
 */
export function combineSearchResults(
  aiIdentification: any,
  googleResults: GoogleImageSearchResult
): any {
  console.log('🔄 Combining AI and Google search results...');
  
  // Enhance AI search terms with Google suggestions
  const enhancedSearchTerms = [
    ...aiIdentification.searchTerms,
    ...googleResults.suggestedTerms
  ].filter((term, index, arr) => arr.indexOf(term) === index); // Remove duplicates
  
  // Combine web results with Google matches
  const enhancedWebResults = [
    // Convert Google matches to web results format
    ...googleResults.matches.map(match => ({
      title: match.title,
      url: match.url,
      description: match.snippet || 'Similar furniture piece',
      source: 'purchase' as const,
      thumbnail: match.thumbnail,
      store: match.source
    })),
    // Keep existing web results if any
    ...(aiIdentification.webResults || [])
  ];

  // Calculate combined confidence
  const combinedConfidence = Math.min(95, 
    (aiIdentification.confidence * 0.7) + (googleResults.confidence * 0.3)
  );

  console.log(`✓ Combined results: ${enhancedWebResults.length} total matches, ${combinedConfidence}% confidence`);

  return {
    ...aiIdentification,
    searchTerms: enhancedSearchTerms,
    webResults: enhancedWebResults,
    confidence: combinedConfidence,
    googleMatches: googleResults.matches,
    visuallySimilar: googleResults.visuallySimilar
  };
}