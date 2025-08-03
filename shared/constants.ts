// Shared constants for optimization
export const CACHE_DURATIONS = {
  TRENDING_PRODUCTS: 24 * 60 * 60 * 1000, // 24 hours
  LOCATION_DATA: 5 * 60 * 1000, // 5 minutes
  SEARCH_RESULTS: 10 * 60 * 1000, // 10 minutes
  AFFILIATE_LINKS: 60 * 60 * 1000, // 1 hour
} as const;

export const API_TIMEOUTS = {
  GEOCODING: 5000,
  IP_LOCATION: 3000,
  AI_IDENTIFICATION: 30000,
  WEB_SEARCH: 15000,
} as const;

export const IMAGE_LIMITS = {
  MAX_FILE_SIZE: 5 * 1024 * 1024, // 5MB
  COMPRESSION_QUALITY: 0.8,
  MAX_DIMENSION: 2048,
} as const;

export const FURNITURE_STORES = {
  SPECIALTY: [
    'IKEA', 'Wayfair', 'West Elm', 'CB2', 'Article', 'Leon\'s', 
    'The Brick', 'Ashley HomeStore', 'Crate & Barrel', 'Rooms To Go',
    'Meubles RD', 'Structube', 'Déco Découverte'
  ],
  HARDWARE: [
    'Home Depot', 'Lowe\'s', 'RONA', 'Canadian Tire'
  ],
  GENERAL: [
    'Amazon', 'Costco', 'Walmart'
  ]
} as const;

export const SCORING_WEIGHTS = {
  FURNITURE_SPECIALIST_BOOST: 500,
  HARDWARE_STORE_PENALTY: -200,
  REGIONAL_RETAILER_BOOST: 50,
  BRAND_MATCH_BOOST: 1000,
} as const;