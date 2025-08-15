import { createHash } from 'crypto';
import { db } from './db';
import { imageCacheEntries, cacheStatistics, aiScanResults, type InsertImageCacheEntry, type ImageCacheEntry, type InsertAiScanResult } from '@shared/schema';
import { eq, and, or, gt, isNotNull, lt, desc, sql } from 'drizzle-orm';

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
  userId?: string | null;
  location?: string | null;
  detailedLocation?: any;
}

export class ImageCacheService {
  /**
   * Generate SHA-256 hash of image buffer for caching
   */
  private generateImageHash(imageBuffer: Buffer): string {
    const hash = createHash('sha256').update(imageBuffer).digest('hex');
    console.log('🔢 Generated image hash:', hash.substring(0, 12) + '...', 'from buffer size:', imageBuffer.length);
    return hash;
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
        
        // Check if we have any user corrections for this image that should override the cached result
        console.log('🔍 Looking for user corrections for hash:', imageHash.substring(0, 12) + '...');
        const corrections = await db
          .select()
          .from(aiScanResults)
          .where(and(
            eq(aiScanResults.imageHash, imageHash),
            or(
              isNotNull(aiScanResults.userUpdatedBrand),
              isNotNull(aiScanResults.userUpdatedModel)
            )
          ))
          .orderBy(desc(aiScanResults.updatedAt))
          .limit(1);
        
        console.log(`📝 Found ${corrections.length} user corrections for this image`);
        if (corrections.length > 0) {
          console.log('✏️ User correction details:', {
            brand: corrections[0].userUpdatedBrand,
            model: corrections[0].userUpdatedModel,
            scanId: corrections[0].id
          });
        }
        
        if (corrections.length > 0) {
          const correction = corrections[0];
          console.log('🔄 Applying user correction to cached result:', {
            originalBrand: cachedEntry.identificationResult?.brand,
            correctedBrand: correction.userUpdatedBrand,
            originalModel: cachedEntry.identificationResult?.model,  
            correctedModel: correction.userUpdatedModel
          });
          
          // Apply user corrections to the cached result
          let correctedResult = {
            identificationResult: cachedEntry.identificationResult ? { ...cachedEntry.identificationResult } : null,
            webResults: cachedEntry.webResults || undefined,
            matches: cachedEntry.matches || undefined
          };
          
          if (correctedResult.identificationResult && cachedEntry.identificationResult) {
            if (correction.userUpdatedBrand) {
              correctedResult.identificationResult.brand = correction.userUpdatedBrand.trim();
            }
            if (correction.userUpdatedModel) {
              correctedResult.identificationResult.model = correction.userUpdatedModel.trim();
            }
            if (correction.userUpdatedBrand || correction.userUpdatedModel) {
              const currentBrand = correctedResult.identificationResult.brand || '';
              const currentModel = correctedResult.identificationResult.model || '';
              correctedResult.identificationResult.name = `${correction.userUpdatedBrand?.trim() || currentBrand} ${correction.userUpdatedModel?.trim() || currentModel}`.trim();
              
              // Update the description to reflect the corrected brand/model
              const correctedBrand = correction.userUpdatedBrand?.trim() || currentBrand;
              const correctedModel = correction.userUpdatedModel?.trim() || currentModel;
              const productType = correctedResult.identificationResult.productType || 'product';
              
              // Create a generic description that matches the corrected brand/model
              correctedResult.identificationResult.description = `${productType === 'electronics' ? 'Electronic device' : 'Product'} identified as ${correctedBrand}${correctedModel ? ` ${correctedModel}` : ''} based on user correction. Original AI identification has been updated with user-provided accurate brand and model information.`;
            }
          }
          
          console.log('✅ Cache result corrected:', {
            newBrand: correctedResult.identificationResult?.brand,
            newModel: correctedResult.identificationResult?.model,
            newName: correctedResult.identificationResult?.name
          });
          
          return correctedResult;
        }
        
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
   * Store image identification result in cache and save successful scans
   */
  /**
   * Create a small thumbnail from image buffer for storage
   */
  private createThumbnail(buffer: Buffer): string {
    try {
      // Store the image as base64 for thumbnails
      // In production, you'd resize this to a small thumbnail (e.g., 150x150)
      return buffer.toString('base64');
    } catch (error) {
      console.error('Error creating thumbnail:', error);
      return '';
    }
  }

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
        imageData: this.createThumbnail(imageData.buffer),
        mimeType: 'image/jpeg',
        identificationResult: result.identificationResult,
        webResults: result.webResults || null,
        matches: result.matches || null,
        expiresAt
      };

      await db.insert(imageCacheEntries).values(cacheEntry).onConflictDoNothing();
      console.log(`💾 Cached result with thumbnail for image hash: ${imageHash.substring(0, 12)}...`);

      // Save all scan results to AI scan results table for user history (lower threshold for history)
      const identification = result.identificationResult;
      if (identification && identification.confidence >= 0.7) {
        try {
          const webResults = result.webResults || [];
          const matches = result.matches || [];
          
          console.log('📝 Saving scan result to database with user context:', {
            userId: result.userId,
            hasIdentification: !!identification,
            confidence: identification.confidence,
            imageHash: imageHash.substring(0, 12) + '...'
          });
          
          const scanResultData: InsertAiScanResult = {
            userId: result.userId || null,
            imageHash: imageHash,
            identifiedName: identification.name,
            identifiedBrand: identification.brand || null,
            identifiedModel: identification.model || null,
            category: identification.category,
            productType: identification.productType,
            confidence: identification.confidence.toString(),
            description: identification.description,
            tagFound: identification.tagFound || false,
            serialNumber: identification.serialNumber || null,
            searchTerms: identification.searchTerms || [],
            userLocation: result.location || null,
            detailedLocation: result.detailedLocation || null,
            imageQualityPassed: true, // Since it reached AI processing
            apiCostSaved: false, // This is a fresh scan, not cached
            purchaseOptionsFound: webResults.length,
            assemblyVideosFound: webResults.filter((r: any) => r.type === 'video').length,
            reviewsFound: webResults.filter((r: any) => r.type === 'review').length,
            matchesFound: matches.length,
            isSuccessfulScan: true
          };

          const insertResult = await db.insert(aiScanResults).values(scanResultData).returning({ id: aiScanResults.id });
          console.log(`✅ SUCCESS: Saved scan result to database (ID: ${insertResult[0]?.id}, User: ${result.userId || 'Anonymous'}, Brand: ${identification.brand || 'Unknown'}, Confidence: ${identification.confidence})`);
        } catch (saveError) {
          console.error('Warning: Failed to save scan result to AI scan results table:', saveError);
          // Don't fail the cache operation if we can't save the scan result
        }
      } else {
        console.log(`⚠️ Scan not saved to AI results - confidence too low (${identification?.confidence || 'unknown'} < 0.7)`);
      }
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
   * Save a cached hit as a successful scan result (with cost savings flag)
   */
  async saveCachedHitAsScan(
    cachedResult: CachedResult,
    userId?: string | null,
    location?: string | null,
    detailedLocation?: any
  ): Promise<void> {
    const identification = cachedResult.identificationResult;
    if (identification && identification.confidence >= 0.7) {
      try {
        const webResults = cachedResult.webResults || [];
        const matches = cachedResult.matches || [];
        
        const scanResultData: InsertAiScanResult = {
          userId: userId || null,
          identifiedName: identification.name,
          identifiedBrand: identification.brand || null,
          identifiedModel: identification.model || null,
          category: identification.category,
          productType: identification.productType,
          confidence: identification.confidence.toString(),
          description: identification.description,
          tagFound: identification.tagFound || false,
          serialNumber: identification.serialNumber || null,
          searchTerms: identification.searchTerms || [],
          userLocation: location || null,
          detailedLocation: detailedLocation || null,
          imageQualityPassed: true,
          apiCostSaved: true, // This scan saved API costs through caching
          purchaseOptionsFound: webResults.length,
          assemblyVideosFound: webResults.filter((r: any) => r.type === 'video').length,
          reviewsFound: webResults.filter((r: any) => r.type === 'review').length,
          matchesFound: matches.length,
          isSuccessfulScan: true
        };

        await db.insert(aiScanResults).values(scanResultData);
        console.log(`✓ Saved cached scan result (confidence: ${identification.confidence}, API cost saved) to AI scan results`);
      } catch (saveError) {
        console.error('Warning: Failed to save cached scan result:', saveError);
      }
    }
  }

  /**
   * Get image data by hash for serving
   */
  async getImageData(imageHash: string): Promise<Buffer | null> {
    try {
      const [cachedEntry] = await db
        .select()
        .from(imageCacheEntries)
        .where(eq(imageCacheEntries.imageHash, imageHash))
        .limit(1);

      if (!cachedEntry) {
        console.log(`Image not found for hash: ${imageHash.substring(0, 12)}...`);
        return null;
      }

      if (cachedEntry.imageData) {
        console.log(`📸 Found image data for hash: ${imageHash.substring(0, 12)}...`);
        return Buffer.from(cachedEntry.imageData, 'base64');
      } else {
        console.log(`📸 No image data stored for hash: ${imageHash.substring(0, 12)}...`);
        return null;
      }
    } catch (error) {
      console.error('Error getting image data:', error);
      return null;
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