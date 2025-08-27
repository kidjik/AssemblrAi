import { useQuery } from "@tanstack/react-query";
import { Star, User, ExternalLink } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Review } from "@shared/schema";
import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useLanguage } from "@/hooks/useLanguage";

interface EnrichedReview extends Review {
  productName: string;
  productBrand: string;
  productThumbnail: string | null;
  productVideoUrl: string;
  userEmail: string | null;
  userName: string | null;
}

const DIFFICULTY_COLORS = {
  easy: "bg-green-50 text-green-600",
  medium: "bg-orange-50 text-orange-600",
  hard: "bg-red-50 text-red-600",
};

export default function RecentReviews() {
  const { t } = useLanguage();
  const [selectedReview, setSelectedReview] = useState<EnrichedReview | null>(null);
  const { data: reviews = [], isLoading } = useQuery({
    queryKey: ["/api/reviews", "recent"],
    queryFn: async () => {
      const response = await fetch("/api/reviews?recent=true");
      if (!response.ok) {
        throw new Error("Failed to fetch reviews");
      }
      return response.json() as Promise<EnrichedReview[]>;
    },
  });

  const renderStars = (rating: number) => {
    return [...Array(5)].map((_, i) => (
      <Star
        key={i}
        className={`w-3 h-3 ${
          i < rating ? "text-app-accent fill-current" : "text-gray-300"
        }`}
      />
    ));
  };

  const formatDate = (date: Date | string) => {
    const d = new Date(date);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - d.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 1) return "1 day ago";
    if (diffDays < 7) return `${diffDays} days ago`;
    return `${Math.ceil(diffDays / 7)} weeks ago`;
  };

  if (isLoading) {
    return (
      <section className="container-safe pb-8">
        <h2 className="text-xl font-bold text-app-dark mb-6 tracking-tight">{t('home.recentReviews')}</h2>
        <div className="space-y-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="card-elevated p-5 animate-pulse">
              <div className="flex items-start space-x-4">
                <div className="w-12 h-12 skeleton rounded-full" />
                <div className="flex-1">
                  <div className="h-5 skeleton mb-3" />
                  <div className="h-4 skeleton w-2/3 mb-3" />
                  <div className="h-4 skeleton w-1/2" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    );
  }

  return (
    <section className="container-safe pb-8">
      <h2 className="text-xl font-bold text-app-dark mb-6 tracking-tight">{t('home.recentReviews')}</h2>
      
      <div className="space-y-4">
        {reviews.slice(0, 3).map((review, index) => (
          <div 
            key={review.id} 
            className="card-elevated p-5 animate-fade-in-up cursor-pointer hover:shadow-lg transition-shadow" 
            style={{animationDelay: `${0.1 * index}s`}}
            onClick={() => setSelectedReview(review)}
          >
            <div className="p-0">
              <div className="flex items-start space-x-3">
                {/* Product Thumbnail */}
                <div className="flex-shrink-0">
                  {review.productThumbnail ? (
                    <img 
                      src={review.productThumbnail}
                      alt={review.productName}
                      className="w-12 h-12 object-cover rounded-lg"
                      onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        // If image fails, try YouTube thumbnail for YouTube videos
                        if (review.productVideoUrl && (review.productVideoUrl.includes('youtube.com') || review.productVideoUrl.includes('youtu.be'))) {
                          let videoId = '';
                          if (review.productVideoUrl.includes('youtube.com/watch')) {
                            videoId = review.productVideoUrl.split('v=')[1]?.split('&')[0];
                          } else if (review.productVideoUrl.includes('youtu.be/')) {
                            videoId = review.productVideoUrl.split('youtu.be/')[1]?.split('?')[0];
                          } else if (review.productVideoUrl.includes('youtube.com/shorts/')) {
                            videoId = review.productVideoUrl.split('shorts/')[1]?.split('?')[0];
                          }
                          if (videoId) {
                            target.src = `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;
                          } else {
                            target.src = "https://via.placeholder.com/48x48?text=No+Image";
                          }
                        } else {
                          target.src = "https://via.placeholder.com/48x48?text=No+Image";
                        }
                      }}
                    />
                  ) : (
                    <div className="w-12 h-12 bg-app-light rounded-lg flex items-center justify-center">
                      <span className="text-xs text-app-medium">No Image</span>
                    </div>
                  )}
                </div>
                
                {/* Review Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between mb-1">
                    <div className="flex-1 min-w-0">
                      <h4 className="font-medium text-app-dark text-sm truncate">
                        {review.productName} {review.productBrand ? `by ${review.productBrand}` : ''}
                      </h4>
                      <p className="text-xs text-app-medium truncate">
                        Review by {review.userName || review.userEmail || `User ${review.userId}`}
                      </p>
                    </div>
                    <div className="flex items-center ml-2">
                      {renderStars(review.rating)}
                    </div>
                  </div>
                  {review.comment && (
                    <p className="text-sm text-app-dark mb-2 line-clamp-2">
                      "{review.comment}"
                    </p>
                  )}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2 flex-wrap">
                      <span
                        className={`text-xs px-2 py-1 rounded-full ${
                          DIFFICULTY_COLORS[review.difficulty as keyof typeof DIFFICULTY_COLORS]
                        }`}
                      >
                        {review.difficulty}
                      </span>
                      {review.defects && review.defects.length > 0 && (
                        <span className="text-xs px-2 py-1 rounded-full bg-red-50 text-red-600">
                          {review.defects.length} issue{review.defects.length > 1 ? 's' : ''}
                        </span>
                      )}
                      <span className="text-xs text-app-medium">
                        {formatDate(review.createdAt!)}
                      </span>
                    </div>
                    <ExternalLink className="w-3 h-3 text-app-medium flex-shrink-0" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Review Detail Modal */}
      {selectedReview && (
        <Dialog open={true} onOpenChange={() => setSelectedReview(null)}>
          <DialogContent className="max-w-md mx-auto max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="text-app-dark">Review Details</DialogTitle>
            </DialogHeader>
            
            <div className="space-y-3 p-1">
              {/* Product Info with Thumbnail */}
              <div className="border-b pb-3">
                <div className="flex items-start space-x-3">
                  {selectedReview.productThumbnail && (
                    <img 
                      src={selectedReview.productThumbnail}
                      alt={selectedReview.productName}
                      className="w-12 h-12 sm:w-16 sm:h-16 object-cover rounded-lg flex-shrink-0"
                      onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        // If image fails, try YouTube thumbnail for YouTube videos
                        if (selectedReview.productVideoUrl && (selectedReview.productVideoUrl.includes('youtube.com') || selectedReview.productVideoUrl.includes('youtu.be'))) {
                          let videoId = '';
                          if (selectedReview.productVideoUrl.includes('youtube.com/watch')) {
                            videoId = selectedReview.productVideoUrl.split('v=')[1]?.split('&')[0];
                          } else if (selectedReview.productVideoUrl.includes('youtu.be/')) {
                            videoId = selectedReview.productVideoUrl.split('youtu.be/')[1]?.split('?')[0];
                          } else if (selectedReview.productVideoUrl.includes('youtube.com/shorts/')) {
                            videoId = selectedReview.productVideoUrl.split('shorts/')[1]?.split('?')[0];
                          }
                          if (videoId) {
                            target.src = `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;
                          } else {
                            target.src = "https://via.placeholder.com/64x64?text=No+Image";
                          }
                        } else {
                          target.src = "https://via.placeholder.com/64x64?text=No+Image";
                        }
                      }}
                    />
                  )}
                  <div className="flex-1 min-w-0">
                    <h3 className="font-medium text-app-dark text-sm sm:text-base truncate">
                      {selectedReview.productName}
                    </h3>
                    <p className="text-xs sm:text-sm text-app-medium truncate">
                      {selectedReview.productBrand ? `by ${selectedReview.productBrand}` : ''}
                    </p>
                    {selectedReview.productVideoUrl && (
                      <p className="text-xs text-app-medium mt-1">
                        {selectedReview.productVideoUrl.includes('youtube') ? 'YouTube Video' : 'Uploaded Video'}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* User Info */}
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 sm:w-10 sm:h-10 bg-app-medium rounded-full flex items-center justify-center flex-shrink-0">
                  <User className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-medium text-app-dark text-sm truncate">
                    {selectedReview.userName || selectedReview.userEmail || `User ${selectedReview.userId}`}
                  </p>
                  <p className="text-xs text-app-medium">
                    {formatDate(selectedReview.createdAt!)}
                  </p>
                </div>
              </div>

              {/* Rating */}
              <div>
                <p className="text-sm font-medium text-app-dark mb-2">Rating</p>
                <div className="flex items-center">
                  {renderStars(selectedReview.rating)}
                  <span className="ml-2 text-sm text-app-medium">
                    {selectedReview.rating}/5 stars
                  </span>
                </div>
              </div>

              {/* Difficulty */}
              <div>
                <p className="text-sm font-medium text-app-dark mb-2">Assembly Difficulty</p>
                <span
                  className={`text-xs px-3 py-1 rounded-full ${
                    DIFFICULTY_COLORS[selectedReview.difficulty as keyof typeof DIFFICULTY_COLORS]
                  }`}
                >
                  {selectedReview.difficulty} Assembly
                </span>
              </div>

              {/* Comment */}
              {selectedReview.comment && (
                <div>
                  <p className="text-sm font-medium text-app-dark mb-2">Comment</p>
                  <p className="text-sm text-app-dark bg-gray-50 p-2 sm:p-3 rounded-lg break-words">
                    "{selectedReview.comment}"
                  </p>
                </div>
              )}

              {/* Defects */}
              {selectedReview.defects && selectedReview.defects.length > 0 && (
                <div>
                  <p className="text-sm font-medium text-app-dark mb-2">Reported Issues</p>
                  <div className="flex flex-wrap gap-1">
                    {selectedReview.defects.map((defect, index) => (
                      <span 
                        key={index}
                        className="inline-block text-xs px-2 py-1 rounded-full bg-red-50 text-red-600"
                      >
                        {defect.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </DialogContent>
        </Dialog>
      )}
    </section>
  );
}
