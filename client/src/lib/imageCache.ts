/**
 * Local Image Cache System with Perceptual Hashing
 * Stores scan results locally to avoid repeated API calls for the same images
 */

interface CachedScanResult {
  imageHash: string;
  result: any;
  timestamp: number;
  imageSize: number;
}

const CACHE_KEY = 'assemblrAI_scan_cache';
const CACHE_EXPIRY_DAYS = 30; // Cache expires after 30 days
const MAX_CACHE_ENTRIES = 100; // Maximum number of cached entries

/**
 * Generate a simplified perceptual hash for an image
 * This creates a "fingerprint" that's similar for visually similar images
 */
export async function generateImageHash(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      reject(new Error('Canvas not supported'));
      return;
    }

    const img = new Image();
    const objectUrl = URL.createObjectURL(file);
    
    img.onload = () => {
      try {
        // Clean up object URL
        URL.revokeObjectURL(objectUrl);
        
        // Resize to small 8x8 for perceptual hash
        canvas.width = 8;
        canvas.height = 8;
        
        // Draw grayscale image
        ctx.drawImage(img, 0, 0, 8, 8);
        const imageData = ctx.getImageData(0, 0, 8, 8);
        const pixels = imageData.data;
        
        // Convert to grayscale and create hash
        const grayValues: number[] = [];
        for (let i = 0; i < pixels.length; i += 4) {
          const gray = Math.round(0.299 * pixels[i] + 0.587 * pixels[i + 1] + 0.114 * pixels[i + 2]);
          grayValues.push(gray);
        }
        
        // Calculate average
        const average = grayValues.reduce((sum, val) => sum + val, 0) / grayValues.length;
        
        // Create binary hash based on average
        let hash = '';
        for (const gray of grayValues) {
          hash += gray >= average ? '1' : '0';
        }
        
        // Add file size as additional signature
        const sizeSignature = file.size.toString(16).padStart(8, '0');
        resolve(hash + sizeSignature);
      } catch (error) {
        URL.revokeObjectURL(objectUrl);
        reject(error);
      }
    };
    
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Failed to load image'));
    };
    
    img.src = objectUrl;
  });
}

/**
 * Calculate Hamming distance between two hashes
 * Returns number of different bits (0 = identical, 64 = completely different)
 */
function hammingDistance(hash1: string, hash2: string): number {
  if (hash1.length !== hash2.length) return Infinity;
  
  let distance = 0;
  for (let i = 0; i < Math.min(hash1.length - 8, hash2.length - 8); i++) { // Exclude size signature
    if (hash1[i] !== hash2[i]) distance++;
  }
  return distance;
}

/**
 * Save scan result to local cache
 */
export function cacheScanResult(imageHash: string, result: any, imageSize: number): void {
  try {
    const cache = getCacheData();
    
    // Remove oldest entries if cache is full
    if (cache.length >= MAX_CACHE_ENTRIES) {
      cache.sort((a, b) => a.timestamp - b.timestamp);
      cache.splice(0, cache.length - MAX_CACHE_ENTRIES + 1);
    }
    
    // Add new entry
    const entry: CachedScanResult = {
      imageHash,
      result,
      timestamp: Date.now(),
      imageSize
    };
    
    cache.push(entry);
    localStorage.setItem(CACHE_KEY, JSON.stringify(cache));
    
    console.log(`💾 Cached scan result for image hash: ${imageHash.substring(0, 16)}...`);
  } catch (error) {
    console.warn('Failed to cache scan result:', error);
  }
}

/**
 * Retrieve cached scan result for similar image
 * Returns null if no similar image found in cache
 */
export function getCachedScanResult(imageHash: string, imageSize: number): any | null {
  try {
    const cache = getCacheData();
    const now = Date.now();
    const expiryTime = CACHE_EXPIRY_DAYS * 24 * 60 * 60 * 1000;
    
    // Find matching entry with similarity threshold
    for (const entry of cache) {
      // Skip expired entries
      if (now - entry.timestamp > expiryTime) continue;
      
      // Check hash similarity (allow up to 8 bit differences for similar images)
      const distance = hammingDistance(imageHash, entry.imageHash);
      const sizeDiff = Math.abs(imageSize - entry.imageSize) / Math.max(imageSize, entry.imageSize);
      
      // Consider it a match if hash is very similar AND size is within 20%
      if (distance <= 8 && sizeDiff <= 0.2) {
        console.log(`🎯 Cache HIT: Found similar image (distance: ${distance}, size diff: ${(sizeDiff * 100).toFixed(1)}%)`);
        
        // Update timestamp for LRU behavior
        entry.timestamp = now;
        localStorage.setItem(CACHE_KEY, JSON.stringify(cache));
        
        return entry.result;
      }
    }
    
    console.log(`🔍 Cache MISS: No similar image found for hash ${imageHash.substring(0, 16)}...`);
    return null;
  } catch (error) {
    console.warn('Failed to retrieve cached result:', error);
    return null;
  }
}

/**
 * Get current cache data
 */
function getCacheData(): CachedScanResult[] {
  try {
    const cached = localStorage.getItem(CACHE_KEY);
    return cached ? JSON.parse(cached) : [];
  } catch (error) {
    console.warn('Failed to parse cache data:', error);
    return [];
  }
}

/**
 * Clear expired cache entries
 */
export function cleanExpiredCache(): void {
  try {
    const cache = getCacheData();
    const now = Date.now();
    const expiryTime = CACHE_EXPIRY_DAYS * 24 * 60 * 60 * 1000;
    
    const validEntries = cache.filter(entry => now - entry.timestamp <= expiryTime);
    
    if (validEntries.length !== cache.length) {
      localStorage.setItem(CACHE_KEY, JSON.stringify(validEntries));
      console.log(`🧹 Cleaned ${cache.length - validEntries.length} expired cache entries`);
    }
  } catch (error) {
    console.warn('Failed to clean cache:', error);
  }
}

/**
 * Get cache statistics
 */
export function getCacheStats(): { entries: number; oldestEntry: Date | null; size: string } {
  try {
    const cache = getCacheData();
    const oldest = cache.length > 0 ? 
      new Date(Math.min(...cache.map(e => e.timestamp))) : null;
    
    const sizeBytes = new Blob([localStorage.getItem(CACHE_KEY) || '']).size;
    const sizeKB = (sizeBytes / 1024).toFixed(1);
    
    return {
      entries: cache.length,
      oldestEntry: oldest,
      size: `${sizeKB} KB`
    };
  } catch (error) {
    return { entries: 0, oldestEntry: null, size: '0 KB' };
  }
}

/**
 * Clear all cache data
 */
export function clearCache(): void {
  try {
    localStorage.removeItem(CACHE_KEY);
    console.log('🗑️ Cache cleared successfully');
  } catch (error) {
    console.warn('Failed to clear cache:', error);
  }
}