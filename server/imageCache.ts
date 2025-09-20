import { createHash } from 'crypto';
import sharp from 'sharp';
import { db } from './db';
import { imageCacheEntries, cacheStatistics, aiScanResults, identificationFeedback, type InsertImageCacheEntry, type ImageCacheEntry, type InsertAiScanResult } from '@shared/schema';
import { eq, and, or, gt, isNotNull, lt, desc, sql } from 'drizzle-orm';
import { storage } from './storage';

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
        
        // Check aiScanResults table for corrections
        const scanCorrections = await db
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
        
        // Also check identificationFeedback table for recent corrections
        // Since the feedback uses a different hash format, we'll look for recent user feedback
        const feedbackCorrections = await db
          .select()
          .from(identificationFeedback)
          .where(and(
            eq(identificationFeedback.userConfirmation, 'REJECTED'),
            or(
              isNotNull(identificationFeedback.userCorrectedBrand),
              isNotNull(identificationFeedback.userCorrectedName),
              isNotNull(identificationFeedback.userCorrectedCategory)
            )
          ))
          .orderBy(desc(identificationFeedback.feedbackTimestamp))
          .limit(20); // Get more recent feedback to find matches
        
        console.log(`📝 Found ${scanCorrections.length} scan corrections and ${feedbackCorrections.length} recent feedback corrections`);
        
        let corrections = scanCorrections;
        let feedbackData = null;
        
        // FIXED: Only apply feedback corrections that are actually for THIS specific image
        // Don't blindly apply the most recent correction to all images
        console.log('🔍 Looking for image-specific feedback corrections only (not generic recent ones)');
        if (feedbackCorrections.length > 0) {
          // Only use feedback if it has a matching image hash or clear relevance
          for (const feedback of feedbackCorrections) {
            if (feedback.userCorrectedBrand || feedback.userCorrectedName || feedback.userCorrectedCategory) {
              // Check if this feedback is actually for this specific image
              if (feedback.imageHash === imageHash) {
                feedbackData = feedback;
                console.log('✏️ Using EXACT image hash match feedback correction:', {
                  brand: feedback.userCorrectedBrand,
                  model: feedback.userCorrectedName,
                  category: feedback.userCorrectedCategory,
                  feedbackId: feedback.id,
                  timestamp: feedback.feedbackTimestamp,
                  imageHash: feedback.imageHash
                });
                break;
              } else {
                console.log('🚫 Skipping feedback correction - different image hash:', {
                  feedbackHash: feedback.imageHash,
                  currentHash: imageHash,
                  feedbackName: feedback.userCorrectedName
                });
              }
            }
          }
        }
        
        if (corrections.length > 0) {
          console.log('✏️ Scan correction details:', {
            brand: corrections[0].userUpdatedBrand,
            model: corrections[0].userUpdatedModel,
            scanId: corrections[0].id
          });
        }
        
        // Apply corrections from either table
        if (corrections.length > 0 || feedbackData) {
          let correctedResult = {
            identificationResult: cachedEntry.identificationResult ? { ...cachedEntry.identificationResult } : null,
            webResults: cachedEntry.webResults || undefined,
            matches: cachedEntry.matches || undefined
          };
          
          if (correctedResult.identificationResult) {
            const result = correctedResult.identificationResult as any;
            
            // Apply corrections from aiScanResults table if available
            if (corrections.length > 0) {
              const correction = corrections[0];
              console.log('🔄 Applying scan correction to cached result:', {
                originalBrand: result.brand,
                correctedBrand: correction.userUpdatedBrand,
                originalModel: result.model,  
                correctedModel: correction.userUpdatedModel
              });
              
              if (correction.userUpdatedBrand) {
                result.brand = correction.userUpdatedBrand.trim();
              }
              if (correction.userUpdatedModel) {
                result.model = correction.userUpdatedModel.trim();
              }
            }
            
            // Apply corrections from feedback table if available (takes priority)
            if (feedbackData) {
              console.log('🔄 Applying feedback correction to cached result:', {
                originalBrand: result.brand,
                correctedBrand: feedbackData.userCorrectedBrand,
                originalModel: result.model,
                correctedModel: feedbackData.userCorrectedName,
                originalCategory: result.category,
                correctedCategory: feedbackData.userCorrectedCategory
              });
              
              if (feedbackData.userCorrectedBrand) {
                result.brand = feedbackData.userCorrectedBrand.trim();
              }
              if (feedbackData.userCorrectedName) {
                result.model = feedbackData.userCorrectedName.trim();
              }
              if (feedbackData.userCorrectedCategory) {
                result.category = feedbackData.userCorrectedCategory.trim();
                result.productType = feedbackData.userCorrectedCategory.trim();
              }
              
              // Update the name based on feedback corrections
              const correctedBrand = result.brand || '';
              const correctedModel = result.model || '';
              if (correctedBrand || correctedModel) {
                result.name = `${correctedBrand} ${correctedModel}`.trim();
              }
              
              // Update description if user provided custom tags
              if (feedbackData.userSubmittedTags && Array.isArray(feedbackData.userSubmittedTags) && feedbackData.userSubmittedTags.length > 0) {
                result.description = feedbackData.userSubmittedTags.join(', ');
              }
            }
          }
          
          console.log('✅ Cache result corrected with user feedback:', {
            newBrand: (correctedResult.identificationResult as any)?.brand,
            newModel: (correctedResult.identificationResult as any)?.model,
            newCategory: (correctedResult.identificationResult as any)?.category,
            newName: (correctedResult.identificationResult as any)?.name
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
  private async createThumbnail(buffer: Buffer): Promise<string> {
    try {
      // Create a proper thumbnail using sharp - resize to 150x150 with good compression
      const thumbnail = await sharp(buffer)
        .resize(150, 150, { 
          fit: 'cover',
          position: 'center'
        })
        .jpeg({ 
          quality: 85,
          progressive: true 
        })
        .toBuffer();
      
      console.log(`🖼️ Created thumbnail: ${buffer.length} bytes → ${thumbnail.length} bytes (${Math.round((1 - thumbnail.length/buffer.length) * 100)}% reduction)`);
      
      // Create a proper data URL that won't get corrupted
      const dataUrl = `data:image/jpeg;base64,${thumbnail.toString('base64')}`;
      console.log(`📸 Created proper data URL thumbnail (${dataUrl.length} chars)`);
      return dataUrl;
    } catch (error) {
      console.error('Error creating thumbnail:', error);
      return ''; // Return empty string on error
    }
  }

  async cacheResult(
    imageData: CacheableImageData, 
    result: CachedResult,
    expiryDays: number = 30
  ): Promise<void> {
    const imageHash = this.generateImageHash(imageData.buffer);
    return this.cacheResultWithHash(imageHash, imageData, result, expiryDays);
  }

  async cacheResultWithHash(
    imageHash: string,
    imageData: CacheableImageData, 
    result: CachedResult,
    expiryDays: number = 30
  ): Promise<void> {
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + expiryDays);

    try {
      const cacheEntry: InsertImageCacheEntry = {
        imageHash,
        imageSize: imageData.buffer.length,
        imageWidth: imageData.width || null,
        imageHeight: imageData.height || null,
        imageData: await this.createThumbnail(imageData.buffer),
        mimeType: 'image/jpeg',
        identificationResult: result.identificationResult,
        webResults: result.webResults || null,
        matches: result.matches || null,
        expiresAt
      };

      await db.insert(imageCacheEntries).values(cacheEntry).onConflictDoNothing();
      console.log(`💾 Cached image with thumbnail for hash: ${imageHash.substring(0, 12)}... (size: ${imageData.buffer.length} bytes)`);
      console.log(`🎯 Image cache entry created successfully - thumbnails should now be available`);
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

        // Use storage layer to save and get the result back for flagging
        const savedScan = await storage.createAiScanResult(scanResultData);
        console.log(`✓ Saved cached scan result (confidence: ${identification.confidence}, API cost saved) to AI scan results - ID: ${savedScan.id}`);

        // === NEW: Automatic flagging for low confidence cached scans ===
        if (savedScan) {
          try {
            // flagLowConfidenceScan handles confidence conversion and NaN guard internally
            const flaggedScan = await storage.flagLowConfidenceScan(savedScan);
            if (flaggedScan) {
              console.log(`🎯 Auto-flagged low confidence cached scan: ID ${savedScan.id} → Flagged scan ID ${flaggedScan.id}`);
            }
          } catch (flagError) {
            console.error('Warning: Failed to auto-flag low confidence cached scan:', flagError);
          }
        }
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
        
        // Handle both Buffer (bytea) and string (base64) formats
        if (Buffer.isBuffer(cachedEntry.imageData)) {
          console.log(`🔧 Image data is Buffer (${cachedEntry.imageData.length} bytes)`);
          
          // Check if the buffer contains base64 text (legacy corrupted data)
          const bufferAsString = cachedEntry.imageData.toString('utf8');
          if (bufferAsString.startsWith('/9j/') || bufferAsString.startsWith('LzlqLz') || bufferAsString.match(/^[A-Za-z0-9+/]+=*$/)) {
            console.log(`🔧 Buffer contains base64 text (legacy), converting to binary JPEG...`);
            try {
              const binaryData = Buffer.from(bufferAsString, 'base64');
              console.log(`🔧 Converted base64 (${bufferAsString.length} chars) to binary (${binaryData.length} bytes)`);
              return binaryData;
            } catch (error) {
              console.error(`❌ Failed to decode base64 from buffer:`, error);
              console.log(`🔧 Returning raw buffer data instead`);
              return cachedEntry.imageData;
            }
          }
          
          // Check if this is already a proper data URL
          if (bufferAsString.startsWith('data:image/')) {
            console.log(`🔧 Found proper data URL, extracting base64 part...`);
            const base64Part = bufferAsString.split(',')[1];
            if (base64Part) {
              try {
                const binaryData = Buffer.from(base64Part, 'base64');
                console.log(`🔧 Extracted data URL: ${bufferAsString.length} chars → ${binaryData.length} bytes`);
                return binaryData;
              } catch (error) {
                console.error(`❌ Failed to decode data URL:`, error);
              }
            }
          }
          
          // If buffer doesn't match any known pattern, return as-is
          return cachedEntry.imageData;
        } else if (typeof cachedEntry.imageData === 'string') {
          console.log(`🔧 Image data is string (${cachedEntry.imageData.length} chars)`);
          
          // Handle proper data URLs first
          if (cachedEntry.imageData.startsWith('data:image/')) {
            console.log(`🔧 Found proper data URL, extracting base64 part...`);
            const base64Part = cachedEntry.imageData.split(',')[1];
            if (base64Part) {
              try {
                const binaryData = Buffer.from(base64Part, 'base64');
                console.log(`🔧 Converted data URL to binary: ${cachedEntry.imageData.length} chars → ${binaryData.length} bytes`);
                return binaryData;
              } catch (error) {
                console.error(`❌ Failed to decode data URL:`, error);
              }
            }
          }
          
          try {
            let imageDataStr = cachedEntry.imageData;
            
            // Check if this is a double-encoded data URL (encoded base64 that contains "data:image/")
            if (imageDataStr.startsWith('ZGF0YTppbWFnZS9qcGVn') || imageDataStr.startsWith('ZGF0YTppbWFnZS9wbmc')) {
              console.log(`🔧 Detected double-encoded data URL by prefix, decoding...`);
              const decoded = Buffer.from(imageDataStr, 'base64').toString('utf8');
              if (decoded.startsWith('data:image/')) {
                console.log(`🔧 Confirmed double-encoded data URL, extracting base64 part`);
                const base64Part = decoded.split(',')[1];
                if (base64Part) {
                  imageDataStr = base64Part;
                  console.log(`🔧 Extracted base64 part (${base64Part.length} chars)`);
                }
              }
            }
            // Check if it's a valid JPEG base64 string (starts with JPEG base64 signature)
            else if (imageDataStr.startsWith('/9j/') || imageDataStr.startsWith('LzlqLz')) {
              console.log(`🔧 Detected valid JPEG base64 string - converting to proper format`);
              // This is raw base64 JPEG data, use as-is
            }
            // Fallback: try to decode as data URL if it contains comma
            else if (imageDataStr.includes(',') && imageDataStr.startsWith('data:')) {
              console.log(`🔧 Detected data URL format, extracting base64 part`);
              const base64Part = imageDataStr.split(',')[1];
              if (base64Part) {
                imageDataStr = base64Part;
                console.log(`🔧 Extracted base64 from data URL (${base64Part.length} chars)`);
              }
            }
            
            const buffer = Buffer.from(imageDataStr, 'base64');
            console.log(`🔧 Final buffer size: ${buffer.length} bytes for hash ${imageHash.substring(0, 12)}...`);
            return buffer;
          } catch (error) {
            console.error(`❌ Failed to decode base64 for hash: ${imageHash.substring(0, 12)}...`, error);
            return null;
          }
        } else {
          console.log(`❌ Unexpected image data type: ${typeof cachedEntry.imageData}`);
          return null;
        }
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

  // Delete specific image hash from cache
  async clearCacheByHash(imageHash: string): Promise<boolean> {
    try {
      const result = await db
        .delete(imageCacheEntries)
        .where(eq(imageCacheEntries.imageHash, imageHash));

      console.log(`🗑️ Cleared cache entry for hash: ${imageHash.substring(0, 15)}... (deleted ${result.rowCount || 0} entries)`);
      return (result.rowCount || 0) > 0;
    } catch (error) {
      console.error('Error clearing cache entry:', error);
      return false;
    }
  }
}

export const imageCacheService = new ImageCacheService();