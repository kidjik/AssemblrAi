// Performance monitoring and optimization utilities
import { cache } from './cache.js';

interface PerformanceMetrics {
  endpoint: string;
  duration: number;
  timestamp: Date;
  cacheHit: boolean;
  success: boolean;
}

class PerformanceMonitor {
  private metrics: PerformanceMetrics[] = [];
  
  // Track API performance
  startTimer(endpoint: string) {
    const startTime = process.hrtime.bigint();
    
    return {
      end: (success: boolean = true, cacheHit: boolean = false) => {
        const endTime = process.hrtime.bigint();
        const duration = Number(endTime - startTime) / 1_000_000; // Convert to milliseconds
        
        this.metrics.push({
          endpoint,
          duration,
          timestamp: new Date(),
          cacheHit,
          success
        });
        
        // Keep only last 1000 metrics
        if (this.metrics.length > 1000) {
          this.metrics = this.metrics.slice(-1000);
        }
        
        console.log(`⚡ ${endpoint}: ${duration.toFixed(2)}ms ${cacheHit ? '(cached)' : ''} ${success ? '✅' : '❌'}`);
        
        return duration;
      }
    };
  }
  
  // Get performance stats
  getStats() {
    const now = Date.now();
    const lastHour = this.metrics.filter(m => now - m.timestamp.getTime() < 60 * 60 * 1000);
    
    if (lastHour.length === 0) {
      return {
        totalRequests: 0,
        averageResponseTime: 0,
        cacheHitRate: 0,
        successRate: 0
      };
    }
    
    const totalRequests = lastHour.length;
    const averageResponseTime = lastHour.reduce((sum, m) => sum + m.duration, 0) / totalRequests;
    const cacheHits = lastHour.filter(m => m.cacheHit).length;
    const successes = lastHour.filter(m => m.success).length;
    
    return {
      totalRequests,
      averageResponseTime: Math.round(averageResponseTime),
      cacheHitRate: Math.round((cacheHits / totalRequests) * 100),
      successRate: Math.round((successes / totalRequests) * 100),
      cacheStats: cache.getStats()
    };
  }
  
  // Get slow endpoints
  getSlowEndpoints(threshold: number = 1000) {
    const recent = this.metrics.filter(m => Date.now() - m.timestamp.getTime() < 60 * 60 * 1000);
    const slow = recent.filter(m => m.duration > threshold);
    
    const grouped = slow.reduce((acc, metric) => {
      acc[metric.endpoint] = acc[metric.endpoint] || [];
      acc[metric.endpoint].push(metric.duration);
      return acc;
    }, {} as Record<string, number[]>);
    
    return Object.entries(grouped).map(([endpoint, durations]) => ({
      endpoint,
      count: durations.length,
      averageDuration: Math.round(durations.reduce((a, b) => a + b, 0) / durations.length),
      maxDuration: Math.round(Math.max(...durations))
    })).sort((a, b) => b.averageDuration - a.averageDuration);
  }
}

export const performanceMonitor = new PerformanceMonitor();

// Decorator for automatic performance tracking
export function trackPerformance(endpoint: string) {
  return function (target: any, propertyKey: string, descriptor: PropertyDescriptor) {
    const originalMethod = descriptor.value;
    
    descriptor.value = async function (...args: any[]) {
      const timer = performanceMonitor.startTimer(`${endpoint}.${propertyKey}`);
      
      try {
        const result = await originalMethod.apply(this, args);
        timer.end(true);
        return result;
      } catch (error) {
        timer.end(false);
        throw error;
      }
    };
    
    return descriptor;
  };
}

// Memory usage monitoring
export function getMemoryUsage() {
  const usage = process.memoryUsage();
  return {
    heapUsed: Math.round(usage.heapUsed / 1024 / 1024),
    heapTotal: Math.round(usage.heapTotal / 1024 / 1024),
    external: Math.round(usage.external / 1024 / 1024),
    rss: Math.round(usage.rss / 1024 / 1024)
  };
}