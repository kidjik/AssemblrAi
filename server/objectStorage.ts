import { Storage, File } from "@google-cloud/storage";
import { Response } from "express";
import { randomUUID } from "crypto";

const REPLIT_SIDECAR_ENDPOINT = "http://127.0.0.1:1106";

// Object storage client for video files
export const objectStorageClient = new Storage({
  credentials: {
    audience: "replit",
    subject_token_type: "access_token",
    token_url: `${REPLIT_SIDECAR_ENDPOINT}/token`,
    type: "external_account",
    credential_source: {
      url: `${REPLIT_SIDECAR_ENDPOINT}/credential`,
      format: {
        type: "json",
        subject_token_field_name: "access_token",
      },
    },
    universe_domain: "googleapis.com",
  },
  projectId: "",
});

export class VideoStorageService {
  private bucketId: string;

  constructor() {
    this.bucketId = process.env.DEFAULT_OBJECT_STORAGE_BUCKET_ID || "";
    if (!this.bucketId) {
      throw new Error("DEFAULT_OBJECT_STORAGE_BUCKET_ID environment variable is required");
    }
  }

  // Get public video directory path
  getPublicVideoDir(): string {
    return `/${this.bucketId}/public/videos`;
  }

  // Upload video to object storage
  async uploadVideo(videoBuffer: Buffer, originalName: string): Promise<string> {
    const timestamp = Date.now();
    const randomId = Math.random().toString(36).substring(2, 8);
    const fileExtension = originalName.split('.').pop() || 'mp4';
    const filename = `video-${timestamp}-${randomId}.${fileExtension}`;
    
    const bucket = objectStorageClient.bucket(this.bucketId);
    const file = bucket.file(`public/videos/${filename}`);
    
    await file.save(videoBuffer, {
      metadata: {
        contentType: this.getVideoMimeType(fileExtension),
        cacheControl: 'public, max-age=3600',
      },
    });

    return `/public-objects/videos/${filename}`;
  }

  // Serve video from object storage
  async serveVideo(filename: string, res: Response): Promise<void> {
    try {
      const bucket = objectStorageClient.bucket(this.bucketId);
      const file = bucket.file(`public/videos/${filename}`);
      
      const [exists] = await file.exists();
      if (!exists) {
        res.status(404).json({ error: 'Video not found' });
        return;
      }

      const [metadata] = await file.getMetadata();
      const fileSize = parseInt(metadata.size || '0');
      
      // Set headers for video streaming
      res.setHeader('Content-Type', metadata.contentType || 'video/mp4');
      res.setHeader('Accept-Ranges', 'bytes');
      res.setHeader('Cache-Control', 'public, max-age=3600');

      const range = res.req.headers.range;
      
      if (range) {
        // Handle range requests for better streaming
        const parts = range.replace(/bytes=/, "").split("-");
        const start = parseInt(parts[0], 10);
        const end = parts[1] ? parseInt(parts[1], 10) : fileSize - 1;
        const chunksize = (end - start) + 1;
        
        if (start >= fileSize || end >= fileSize) {
          res.status(416).setHeader('Content-Range', `bytes */${fileSize}`);
          return res.end();
        }

        const stream = file.createReadStream({ start, end });
        res.status(206);
        res.setHeader('Content-Range', `bytes ${start}-${end}/${fileSize}`);
        res.setHeader('Content-Length', chunksize);
        
        stream.on('error', (error) => {
          console.error('Stream error:', error);
          if (!res.headersSent) {
            res.status(500).json({ error: 'Stream error' });
          }
        });

        stream.pipe(res);
      } else {
        // Serve full file
        res.setHeader('Content-Length', fileSize);
        const stream = file.createReadStream();
        
        stream.on('error', (error) => {
          console.error('Stream error:', error);
          if (!res.headersSent) {
            res.status(500).json({ error: 'Stream error' });
          }
        });

        stream.pipe(res);
      }
    } catch (error) {
      console.error('Error serving video from object storage:', error);
      if (!res.headersSent) {
        res.status(500).json({ error: 'Internal server error' });
      }
    }
  }

  // Get video file from object storage
  async getVideoFile(filePath: string): Promise<File> {
    const bucket = objectStorageClient.bucket(this.bucketId);
    const filename = filePath.replace('/objects/videos/', '').replace('/public-objects/videos/', '');
    const file = bucket.file(`public/videos/${filename}`);
    
    const [exists] = await file.exists();
    if (!exists) {
      throw new Error('Video file not found');
    }
    
    return file;
  }

  // Download video from object storage
  async downloadVideo(file: File, res: Response): Promise<void> {
    try {
      const [metadata] = await file.getMetadata();
      
      res.setHeader('Content-Type', metadata.contentType || 'video/mp4');
      res.setHeader('Cache-Control', 'public, max-age=3600');
      
      const stream = file.createReadStream();
      stream.pipe(res);
      
      stream.on('error', (error) => {
        console.error('Stream error:', error);
        if (!res.headersSent) {
          res.status(500).json({ error: 'Error streaming video' });
        }
      });
    } catch (error) {
      console.error('Error downloading video:', error);
      if (!res.headersSent) {
        res.status(500).json({ error: 'Error downloading video' });
      }
    }
  }

  // Check if video exists
  async videoExists(filename: string): Promise<boolean> {
    try {
      const bucket = objectStorageClient.bucket(this.bucketId);
      const file = bucket.file(`public/videos/${filename}`);
      const [exists] = await file.exists();
      return exists;
    } catch (error) {
      console.error('Error checking video existence:', error);
      return false;
    }
  }

  // Create sample/demo videos for testing
  async createSampleVideos(): Promise<void> {
    try {
      const sampleVideoUrls = [
        'https://example.com/sample-video1.mp4',
        'https://example.com/sample-video2.mp4'
      ];

      console.log('Note: In production, sample videos would be uploaded to object storage');
      console.log('For now, using YouTube URLs as video sources for demo products');
    } catch (error) {
      console.error('Error creating sample videos:', error);
    }
  }

  private getVideoMimeType(extension: string): string {
    const mimeTypes: { [key: string]: string } = {
      'mp4': 'video/mp4',
      'avi': 'video/x-msvideo',
      'mov': 'video/quicktime',
      'wmv': 'video/x-ms-wmv',
      'flv': 'video/x-flv',
      'webm': 'video/webm',
      'mkv': 'video/x-matroska'
    };
    return mimeTypes[extension.toLowerCase()] || 'video/mp4';
  }
}