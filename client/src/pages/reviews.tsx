import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, Star } from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Review } from "@shared/schema";

const DIFFICULTY_COLORS = {
  easy: "bg-green-50 text-green-600",
  medium: "bg-orange-50 text-orange-600",
  hard: "bg-red-50 text-red-600",
};

export default function Reviews() {
  const { data: reviews = [], isLoading } = useQuery({
    queryKey: ["/api/reviews"],
    queryFn: async () => {
      const response = await fetch("/api/reviews?recent=true");
      if (!response.ok) {
        throw new Error("Failed to fetch reviews");
      }
      return response.json() as Promise<Review[]>;
    },
  });

  const renderStars = (rating: number) => {
    return [...Array(5)].map((_, i) => (
      <Star
        key={i}
        className={`w-4 h-4 ${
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
    if (diffDays < 30) return `${Math.ceil(diffDays / 7)} weeks ago`;
    return `${Math.ceil(diffDays / 30)} months ago`;
  };

  return (
    <div className="pb-nav">
      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-40">
        <div className="max-w-md mx-auto px-4 py-3 flex items-center justify-between">
          <Link href="/">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="w-5 h-5" />
            </Button>
          </Link>
          <h1 className="text-xl font-bold text-app-dark">Reviews</h1>
          <div></div>
        </div>
      </header>

      {/* Reviews List */}
      <div className="max-w-md mx-auto px-4 py-6">
        {isLoading ? (
          <div className="space-y-4">
            {[...Array(5)].map((_, i) => (
              <Card key={i}>
                <CardContent className="p-4">
                  <div className="animate-pulse">
                    <div className="flex items-start space-x-3">
                      <div className="w-10 h-10 bg-gray-200 rounded-full" />
                      <div className="flex-1">
                        <div className="h-4 bg-gray-200 rounded mb-2" />
                        <div className="h-3 bg-gray-200 rounded w-1/2 mb-2" />
                        <div className="h-3 bg-gray-200 rounded" />
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : reviews.length === 0 ? (
          <Card>
            <CardContent className="p-6 text-center">
              <p className="text-app-medium">No reviews found.</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {reviews.map((review) => (
              <Card key={review.id}>
                <CardContent className="p-4">
                  <div className="flex items-start space-x-3">
                    <div className="w-10 h-10 bg-app-medium rounded-full flex-shrink-0 flex items-center justify-center">
                      <span className="text-white text-sm font-medium">
                        U{review.userId}
                      </span>
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-1">
                        <h4 className="font-medium text-app-dark text-sm">
                          User {review.userId}
                        </h4>
                        <div className="flex items-center">
                          {renderStars(review.rating)}
                        </div>
                      </div>
                      <p className="text-xs text-app-medium mb-2">
                        Product ID: {review.productId}
                      </p>
                      {review.comment && (
                        <p className="text-sm text-app-dark mb-3">
                          "{review.comment}"
                        </p>
                      )}
                      <div className="flex items-center space-x-4">
                        <span
                          className={`text-xs px-2 py-1 rounded-full ${
                            DIFFICULTY_COLORS[review.difficulty as keyof typeof DIFFICULTY_COLORS]
                          }`}
                        >
                          {review.difficulty} Assembly
                        </span>
                        <span className="text-xs text-app-medium">
                          {formatDate(review.createdAt!)}
                        </span>
                      </div>
                      {review.defects && review.defects.length > 0 && (
                        <div className="mt-2">
                          <div className="flex flex-wrap gap-1">
                            {review.defects.map((defect, index) => (
                              <span
                                key={index}
                                className="text-xs bg-red-50 text-red-600 px-2 py-1 rounded-full"
                              >
                                {defect.replace("-", " ")}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
