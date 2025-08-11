import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/hooks/use-auth";

interface CacheStatistics {
  summary: {
    totalRequests: number;
    totalHits: number;
    totalMisses: number;
    hitRate: number;
    totalCostSaved: string;
    apiCallsSaved: number;
  };
  dailyStats: Array<{
    date: string;
    totalRequests: number;
    cacheHits: number;
    cacheMisses: number;
    costSaved: string;
  }>;
  period: string;
}

export function CacheStatistics() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [days, setDays] = useState(7);

  const { data: stats, isLoading, error } = useQuery<CacheStatistics>({
    queryKey: ['/api/cache/statistics', days],
    queryFn: () => apiRequest(`/api/cache/statistics?days=${days}`),
    enabled: !!user && (user.role === 'admin' || user.role === 'super-admin'),
  });

  const cleanupMutation = useMutation({
    mutationFn: () => apiRequest('/api/cache/cleanup', { method: 'POST' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/cache/statistics'] });
    },
  });

  if (!user || (user.role !== 'admin' && user.role !== 'super-admin')) {
    return null;
  }

  if (isLoading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="animate-pulse space-y-4">
            <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/4"></div>
            <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error || !stats) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="text-red-600 dark:text-red-400">
            Failed to load cache statistics
          </div>
        </CardContent>
      </Card>
    );
  }

  const hitRateColor = stats.summary.hitRate >= 70 ? 'bg-green-500' : 
                       stats.summary.hitRate >= 50 ? 'bg-yellow-500' : 'bg-red-500';

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            AI Image Cache Statistics
            <div className="flex gap-2">
              <Button
                variant={days === 7 ? "default" : "outline"}
                size="sm"
                onClick={() => setDays(7)}
              >
                7d
              </Button>
              <Button
                variant={days === 30 ? "default" : "outline"}
                size="sm"
                onClick={() => setDays(30)}
              >
                30d
              </Button>
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="space-y-2">
              <div className="text-sm font-medium text-gray-600 dark:text-gray-300">
                Total Requests
              </div>
              <div className="text-2xl font-bold">
                {stats.summary.totalRequests.toLocaleString()}
              </div>
            </div>
            
            <div className="space-y-2">
              <div className="text-sm font-medium text-gray-600 dark:text-gray-300">
                Cache Hit Rate
              </div>
              <div className="flex items-center gap-2">
                <div className="text-2xl font-bold">
                  {stats.summary.hitRate.toFixed(1)}%
                </div>
                <Badge className={`text-white ${hitRateColor}`}>
                  {stats.summary.totalHits}/{stats.summary.totalRequests}
                </Badge>
              </div>
            </div>
            
            <div className="space-y-2">
              <div className="text-sm font-medium text-gray-600 dark:text-gray-300">
                API Calls Saved
              </div>
              <div className="text-2xl font-bold text-green-600">
                {stats.summary.apiCallsSaved.toLocaleString()}
              </div>
            </div>
            
            <div className="space-y-2">
              <div className="text-sm font-medium text-gray-600 dark:text-gray-300">
                Cost Saved
              </div>
              <div className="text-2xl font-bold text-green-600">
                ${stats.summary.totalCostSaved}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {user.role === 'super-admin' && (
        <Card>
          <CardHeader>
            <CardTitle>Cache Management</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <p className="text-sm text-gray-600 dark:text-gray-300">
                Clean up expired cache entries to free up database storage.
              </p>
              <Button
                onClick={() => cleanupMutation.mutate()}
                disabled={cleanupMutation.isPending}
                variant="outline"
              >
                {cleanupMutation.isPending ? "Cleaning..." : "Clean Expired Entries"}
              </Button>
              {cleanupMutation.data && (
                <div className="text-sm text-green-600 dark:text-green-400">
                  ✓ {cleanupMutation.data.entriesRemoved} entries cleaned
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {stats.dailyStats.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Daily Statistics ({stats.period})</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {stats.dailyStats.slice(-10).map((stat, index) => {
                const date = new Date(stat.date).toLocaleDateString();
                const hitRate = stat.totalRequests > 0 ? 
                  (stat.cacheHits / stat.totalRequests * 100).toFixed(1) : 0;
                
                return (
                  <div key={index} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded">
                    <div className="text-sm font-medium">{date}</div>
                    <div className="flex gap-4 text-sm">
                      <span>Requests: {stat.totalRequests}</span>
                      <span className="text-green-600">Hits: {stat.cacheHits}</span>
                      <span className="text-blue-600">Hit Rate: {hitRate}%</span>
                      <span className="text-purple-600">Saved: ${stat.costSaved}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}