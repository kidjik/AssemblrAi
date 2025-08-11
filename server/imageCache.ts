import { createHash } from 'crypto';
import { db } from './db';
import { imageCacheEntries, cacheStatistics, type InsertImageCacheEntry, type ImageCacheEntry } from '@shared/schema';
import { eq, and, gt, isNotNull, lt } from 'drizzle-orm';

// Cost per API call to Anthropic (estimated)
const ANTHROPIC_API_COST = 0.0015; // $0.0015 per request

export interface CacheableImageData {
  buffer: Buffer;
  width?: number;
  height?: number;
}

export interface CachedResult {
  identificationResult: any;
  webResults?: any;
  matches?: any;
}

export class ImageCacheService {
  /**
   * Generate SHA-256 hash of image buffer for caching
   */
  private generateImageHash(imageBuffer: Buffer): string {
    return createHash('sha256').update(imageBuffer).digest('hex');
  }

  /**
   * Check if image result exists in cache
   */
  async getCachedResult(imageData: CacheableImageData): Promise<CachedResult | null> {
    const imageHash = this.generateImageHash(imageData.buffer);
    
    try {
      // Check for existing cache entry that hasn't expired
      const [cachedEntry] = await db
        .select()
        .from(imageCacheEntries)
        .where(eq(imageCacheEntries.imageHash, imageHash))
        .limit(1);

      if (cachedEntry) {
        // Update hit count and last hit time
        await db
          .update(imageCacheEntries)
          .set({ 
            hitCount: (cachedEntry.hitCount || 0) + 1,
            lastHit: new Date()
          })
          .where(eq(imageCacheEntries.id, cachedEntry.id));

        // Update cache statistics
        await this.updateCacheStatistics(true);

        console.log(`🎯 Cache HIT for image hash: ${imageHash.substring(0, 12)}...`);
        
        return {
          identificationResult: cachedEntry.identificationResult,
          webResults: cachedEntry.webResults || undefined,
          matches: cachedEntry.matches || undefined
        };
      }

      // Update cache statistics for miss
      await this.updateCacheStatistics(false);
      console.log(`❌ Cache MISS for image hash: ${imageHash.substring(0, 12)}...`);
      return null;
    } catch (error) {
      console.error('Error retrieving cached result:', error);
      return null;
    }
  }

  /**
   * Store image identification result in cache
   */
  async cacheResult(
    imageData: CacheableImageData, 
    result: CachedResult,
    expiryDays: number = 30
  ): Promise<void> {
    const imageHash = this.generateImageHash(imageData.buffer);
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + expiryDays);

    try {
      const cacheEntry: InsertImageCacheEntry = {
        imageHash,
        imageSize: imageData.buffer.length,
        imageWidth: imageData.width || null,
        imageHeight: imageData.height || null,
        identificationResult: result.identificationResult,
        webResults: result.webResults || null,
        matches: result.matches || null,
        expiresAt
      };

      await db.insert(imageCacheEntries).values(cacheEntry).onConflictDoNothing();
      console.log(`💾 Cached result for image hash: ${imageHash.substring(0, 12)}...`);
    } catch (error) {
      console.error('Error caching image result:', error);
    }
  }

  /**
   * Update cache statistics
   */
  private async updateCacheStatistics(isHit: boolean): Promise<void> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    try {
      const [existingStats] = await db
        .select()
        .from(cacheStatistics)
        .where(eq(cacheStatistics.date, today))
        .limit(1);

      if (existingStats) {
        // Update existing stats
        const updates: any = {
          totalRequests: (existingStats.totalRequests || 0) + 1,
        };

        if (isHit) {
          updates.cacheHits = (existingStats.cacheHits || 0) + 1;
          updates.apiCallsSaved = (existingStats.apiCallsSaved || 0) + 1;
          updates.costSaved = (parseFloat(existingStats.costSaved?.toString() || '0') + ANTHROPIC_API_COST).toFixed(4);
        } else {
          updates.cacheMisses = (existingStats.cacheMisses || 0) + 1;
        }

        await db
          .update(cacheStatistics)
          .set(updates)
          .where(eq(cacheStatistics.id, existingStats.id));
      } else {
        // Create new stats entry
        await db.insert(cacheStatistics).values({
          date: today,
          totalRequests: 1,
          cacheHits: isHit ? 1 : 0,
          cacheMisses: isHit ? 0 : 1,
          apiCallsSaved: isHit ? 1 : 0,
          costSaved: isHit ? ANTHROPIC_API_COST.toFixed(4) : "0.0000"
        });
      }
    } catch (error) {
      console.error('Error updating cache statistics:', error);
    }
  }

  /**
   * Get cache statistics for dashboard/monitoring
   */
  async getCacheStatistics(days: number = 30): Promise<any[]> {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    try {
      return await db
        .select()
        .from(cacheStatistics)
        .where(gt(cacheStatistics.date, startDate))
        .orderBy(cacheStatistics.date);
    } catch (error) {
      console.error('Error getting cache statistics:', error);
      return [];
    }
  }

  /**
   * Clean expired cache entries
   */
  async cleanExpiredEntries(): Promise<number> {
    try {
      const now = new Date();
      const result = await db
        .delete(imageCacheEntries)
        .where(and(
          isNotNull(imageCacheEntries.expiresAt),
          lt(imageCacheEntries.expiresAt, now)
        ));

      console.log(`🧹 Cleaned ${result.rowCount || 0} expired cache entries`);
      return result.rowCount || 0;
    } catch (error) {
      console.error('Error cleaning expired cache entries:', error);
      return 0;
    }
  }
}

export const imageCacheService = new ImageCacheService();