import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { X, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Product, InsertReview } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";

interface ReviewFormProps {
  isOpen: boolean;
  onClose: () => void;
  product: Product;
}

const DIFFICULTY_OPTIONS = [
  { value: "easy", label: "Easy" },
  { value: "medium", label: "Medium" },
  { value: "hard", label: "Hard" },
];

const DEFECT_OPTIONS = [
  { value: "missing-parts", label: "Missing parts" },
  { value: "damaged-parts", label: "Damaged parts" },
  { value: "unclear-instructions", label: "Unclear instructions" },
];

export default function ReviewForm({ isOpen, onClose, product }: ReviewFormProps) {
  const [rating, setRating] = useState(0);
  const [difficulty, setDifficulty] = useState<string>("");
  const [comment, setComment] = useState("");
  const [selectedDefects, setSelectedDefects] = useState<string[]>([]);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const reviewMutation = useMutation({
    mutationFn: async (review: InsertReview) => {
      // For now, simulate successful review submission without authentication
      // In production, this would require authentication
      console.log("Review submitted:", review);
      return Promise.resolve();
    },
    onSuccess: () => {
      toast({
        title: "Review submitted",
        description: "Thank you for your feedback!",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/reviews"] });
      onClose();
      resetForm();
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to submit review. Please try again.",
        variant: "destructive",
      });
      console.error("Error submitting review:", error);
    },
  });

  const resetForm = () => {
    setRating(0);
    setDifficulty("");
    setComment("");
    setSelectedDefects([]);
  };

  const handleDefectToggle = (defect: string) => {
    setSelectedDefects(prev =>
      prev.includes(defect)
        ? prev.filter(d => d !== defect)
        : [...prev, defect]
    );
  };

  const handleSubmit = () => {
    if (!rating || !difficulty) {
      toast({
        title: "Missing information",
        description: "Please provide a rating and difficulty level.",
        variant: "destructive",
      });
      return;
    }

    const review: InsertReview = {
      productId: product.id,
      userId: 1, // Demo user ID
      rating,
      difficulty,
      comment: comment.trim() || undefined,
      defects: selectedDefects.length > 0 ? selectedDefects : [],
    };

    reviewMutation.mutate(review);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md mx-auto max-h-[90vh] overflow-y-auto">
        <DialogHeader className="border-b pb-4">
          <div className="flex items-center justify-between">
            <div>
              <DialogTitle className="text-app-dark">Leave a Review</DialogTitle>
              <p className="text-sm text-app-medium mt-1">{product.name}</p>
            </div>
            <Button variant="ghost" size="sm" onClick={onClose}>
              <X className="w-5 h-5" />
            </Button>
          </div>
        </DialogHeader>

        <div className="space-y-6 p-4">
          {/* Assembly Difficulty */}
          <div>
            <label className="block text-sm font-medium text-app-dark mb-2">
              Assembly Difficulty
            </label>
            <div className="flex space-x-2">
              {DIFFICULTY_OPTIONS.map((option) => (
                <Button
                  key={option.value}
                  variant={difficulty === option.value ? "default" : "outline"}
                  size="sm"
                  onClick={() => setDifficulty(option.value)}
                  className={
                    difficulty === option.value
                      ? "bg-app-primary text-white border-app-primary"
                      : "border-gray-200 hover:bg-app-primary hover:text-white hover:border-app-primary"
                  }
                >
                  {option.label}
                </Button>
              ))}
            </div>
          </div>

          {/* Rating */}
          <div>
            <label className="block text-sm font-medium text-app-dark mb-2">
              Rating
            </label>
            <div className="flex items-center space-x-1">
              {[1, 2, 3, 4, 5].map((value) => (
                <button
                  key={value}
                  onClick={() => setRating(value)}
                  className={`transition-colors ${
                    value <= rating ? "text-app-accent" : "text-gray-300 hover:text-app-accent"
                  }`}
                >
                  <Star className="w-6 h-6 fill-current" />
                </button>
              ))}
            </div>
          </div>

          {/* Review Text */}
          <div>
            <label className="block text-sm font-medium text-app-dark mb-2">
              Your Review
            </label>
            <Textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Share your assembly experience..."
              rows={4}
              className="resize-none focus:ring-app-primary focus:border-app-primary"
            />
          </div>

          {/* Defects/Issues */}
          <div>
            <label className="block text-sm font-medium text-app-dark mb-2">
              Any defects or issues?
            </label>
            <div className="flex flex-wrap gap-2">
              {DEFECT_OPTIONS.map((option) => (
                <Button
                  key={option.value}
                  variant={selectedDefects.includes(option.value) ? "default" : "outline"}
                  size="sm"
                  onClick={() => handleDefectToggle(option.value)}
                  className={
                    selectedDefects.includes(option.value)
                      ? "bg-red-100 text-red-600 border-red-200"
                      : "border-gray-200 hover:bg-red-50 hover:border-red-200"
                  }
                >
                  {option.label}
                </Button>
              ))}
            </div>
          </div>
        </div>

        <div className="border-t p-4">
          <Button
            onClick={handleSubmit}
            disabled={reviewMutation.isPending}
            className="w-full bg-app-primary text-white hover:bg-blue-600 font-medium"
          >
            {reviewMutation.isPending ? "Submitting..." : "Submit Review"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
