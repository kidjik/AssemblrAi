import { Star } from "lucide-react";
import { Product } from "@shared/schema";

interface FeaturedVideosProps {
  onProductSelect: (product: Product) => void;
  onViewAll?: () => void;
}

export default function FeaturedVideos({ onProductSelect, onViewAll }: FeaturedVideosProps) {
  // Show "Coming Soon" for sponsored content since we don't have sponsors yet
  return (
    <section className="container-safe pb-8">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold text-app-dark tracking-tight">Featured Content</h2>
        <div className="text-sm text-orange-600 font-semibold bg-orange-50 px-3 py-1 rounded-full">
          Coming Soon
        </div>
      </div>
      
      <div className="text-center py-12 bg-gradient-to-br from-gray-50 to-blue-50 rounded-xl border-2 border-dashed border-gray-300">
        <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <Star className="w-8 h-8 text-orange-600" />
        </div>
        <h3 className="text-lg font-semibold text-gray-800 mb-2">Sponsored Content Coming Soon</h3>
        <p className="text-gray-600 max-w-sm mx-auto mb-4">
          This section will feature premium assembly videos from our sponsor partners when partnerships are established.
        </p>
        <div className="text-sm text-gray-500">
          Building authentic retailer relationships takes time
        </div>
      </div>
    </section>
  );
}