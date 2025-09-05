import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { 
  MessageSquare, 
  HelpCircle, 
  Lightbulb, 
  Star, 
  AlertCircle, 
  Loader2, 
  Plus 
} from "lucide-react";

interface DiscussionModalProps {
  children: React.ReactNode;
  onSuccess?: () => void;
}

interface DiscussionFormData {
  title: string;
  content: string;
  postType: string;
  category: string;
  productType: string;
  tags: string[];
}

const POST_TYPES = [
  { value: "question", label: "Question", icon: HelpCircle, description: "Ask for help with assembly problems" },
  { value: "tip", label: "Tip", icon: Lightbulb, description: "Share helpful assembly advice" },
  { value: "showcase", label: "Showcase", icon: Star, description: "Show off your completed project" },
  { value: "help-request", label: "Help Request", icon: AlertCircle, description: "Need urgent assistance" },
  { value: "discussion", label: "Discussion", icon: MessageSquare, description: "General conversation about assembly" }
];

const CATEGORIES = [
  "Living Room",
  "Kitchen", 
  "Bedroom",
  "Office",
  "Bathroom",
  "Outdoor",
  "Storage",
  "Other"
];

const PRODUCT_TYPES = [
  "Furniture",
  "Appliance",
  "Fixture",
  "Decor",
  "Electronics",
  "Tool",
  "Other"
];

export default function DiscussionModal({ children, onSuccess }: DiscussionModalProps) {
  const [open, setOpen] = useState(false);
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [formData, setFormData] = useState<DiscussionFormData>({
    title: "",
    content: "",
    postType: "",
    category: "",
    productType: "",
    tags: []
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [tagInput, setTagInput] = useState("");

  // Discussion creation mutation
  const createDiscussionMutation = useMutation({
    mutationFn: async (discussionData: any) => {
      const response = await fetch('/api/community/posts', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId: user?.id,
          title: discussionData.title,
          content: discussionData.content,
          postType: discussionData.postType,
          category: discussionData.category || null,
          productType: discussionData.productType || null,
          tags: discussionData.tags.length > 0 ? discussionData.tags : null,
          isPublic: true,
          isPinned: false,
          isSolved: false,
          isModerated: false
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to create discussion');
      }

      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/community/posts'] });
      queryClient.invalidateQueries({ queryKey: ['/api/community/stats'] });
      
      toast({
        title: "Discussion created!",
        description: "Your post is now live in the community.",
      });
      
      setOpen(false);
      resetForm();
      onSuccess?.();
    },
    onError: (error: any) => {
      toast({
        title: "Failed to create discussion",
        description: error.message || "Please try again.",
        variant: "destructive",
      });
    }
  });

  const resetForm = () => {
    setFormData({
      title: "",
      content: "",
      postType: "",
      category: "",
      productType: "",
      tags: []
    });
    setTagInput("");
    setErrors({});
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.title.trim()) {
      newErrors.title = "Title is required";
    } else if (formData.title.length < 5) {
      newErrors.title = "Title must be at least 5 characters";
    } else if (formData.title.length > 200) {
      newErrors.title = "Title must be under 200 characters";
    }

    if (!formData.content.trim()) {
      newErrors.content = "Content is required";
    } else if (formData.content.length < 10) {
      newErrors.content = "Content must be at least 10 characters";
    }

    if (!formData.postType) {
      newErrors.postType = "Please select a discussion type";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = () => {
    if (!validateForm()) {
      toast({
        title: "Please fix the errors",
        description: "Complete all required fields to create your discussion.",
        variant: "destructive",
      });
      return;
    }

    createDiscussionMutation.mutate(formData);
  };

  const addTag = () => {
    if (tagInput.trim() && !formData.tags.includes(tagInput.trim()) && formData.tags.length < 5) {
      setFormData(prev => ({
        ...prev,
        tags: [...prev.tags, tagInput.trim()]
      }));
      setTagInput("");
    }
  };

  const removeTag = (tagToRemove: string) => {
    setFormData(prev => ({
      ...prev,
      tags: prev.tags.filter(tag => tag !== tagToRemove)
    }));
  };

  const getPostTypeIcon = (postType: string) => {
    const type = POST_TYPES.find(t => t.value === postType);
    if (!type) return <MessageSquare className="h-5 w-5" />;
    const IconComponent = type.icon;
    return <IconComponent className="h-5 w-5" />;
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {children}
      </DialogTrigger>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <MessageSquare className="h-5 w-5" />
            Start a Discussion
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-6">
          {/* Post Type Selection */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">What type of discussion?</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {POST_TYPES.map((type) => {
                  const IconComponent = type.icon;
                  return (
                    <div
                      key={type.value}
                      className={`p-4 rounded-lg border cursor-pointer transition-all hover:border-blue-300 ${
                        formData.postType === type.value 
                          ? "border-blue-500 bg-blue-50 dark:bg-blue-950/20" 
                          : "border-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800"
                      }`}
                      onClick={() => setFormData(prev => ({ ...prev, postType: type.value }))}
                    >
                      <div className="flex items-start gap-3">
                        <IconComponent className="h-5 w-5 mt-1 text-blue-600" />
                        <div>
                          <h3 className="font-medium">{type.label}</h3>
                          <p className="text-sm text-gray-600 dark:text-gray-400">{type.description}</p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
              {errors.postType && (
                <p className="text-sm text-red-500 mt-2">{errors.postType}</p>
              )}
            </CardContent>
          </Card>

          {/* Discussion Content */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                {formData.postType && getPostTypeIcon(formData.postType)}
                Discussion Details
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="title">Title *</Label>
                <Input
                  id="title"
                  placeholder={
                    formData.postType === "question" ? "How do I...?" :
                    formData.postType === "tip" ? "Pro tip: ..." :
                    formData.postType === "showcase" ? "My completed ..." :
                    formData.postType === "help-request" ? "Need help with ..." :
                    "Discuss: ..."
                  }
                  value={formData.title}
                  onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                  className={errors.title ? "border-red-500" : ""}
                />
                {errors.title && <p className="text-sm text-red-500">{errors.title}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="content">
                  {formData.postType === "question" ? "Describe your question" :
                   formData.postType === "tip" ? "Share your tip" :
                   formData.postType === "showcase" ? "Tell us about your project" :
                   formData.postType === "help-request" ? "What help do you need?" :
                   "Discussion content"} *
                </Label>
                <Textarea
                  id="content"
                  placeholder={
                    formData.postType === "question" ? "What specific problem are you facing? Include details about the product, step you're stuck on, etc." :
                    formData.postType === "tip" ? "Share your helpful assembly tip or trick..." :
                    formData.postType === "showcase" ? "Tell us about your assembly experience, challenges you overcame, etc." :
                    formData.postType === "help-request" ? "Describe what you need help with in detail..." :
                    "Start your discussion..."
                  }
                  value={formData.content}
                  onChange={(e) => setFormData(prev => ({ ...prev, content: e.target.value }))}
                  className={errors.content ? "border-red-500" : ""}
                  rows={4}
                />
                {errors.content && <p className="text-sm text-red-500">{errors.content}</p>}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="category">Category</Label>
                  <Select
                    value={formData.category}
                    onValueChange={(value) => setFormData(prev => ({ ...prev, category: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      {CATEGORIES.map((cat) => (
                        <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="productType">Product Type</Label>
                  <Select
                    value={formData.productType}
                    onValueChange={(value) => setFormData(prev => ({ ...prev, productType: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select product type" />
                    </SelectTrigger>
                    <SelectContent>
                      {PRODUCT_TYPES.map((type) => (
                        <SelectItem key={type} value={type}>{type}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Tags */}
              <div className="space-y-2">
                <Label htmlFor="tags">Tags (optional)</Label>
                <div className="flex gap-2">
                  <Input
                    id="tags"
                    placeholder="Add a tag..."
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addTag())}
                    disabled={formData.tags.length >= 5}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={addTag}
                    disabled={!tagInput.trim() || formData.tags.length >= 5}
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
                {formData.tags.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-2">
                    {formData.tags.map((tag, index) => (
                      <span
                        key={index}
                        className="inline-flex items-center gap-1 px-2 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-200 text-sm rounded-md"
                      >
                        {tag}
                        <button
                          onClick={() => removeTag(tag)}
                          className="text-blue-600 hover:text-blue-800 dark:text-blue-300"
                        >
                          ×
                        </button>
                      </span>
                    ))}
                  </div>
                )}
                <p className="text-xs text-gray-500">Maximum 5 tags</p>
              </div>
            </CardContent>
          </Card>

          {/* Action Buttons */}
          <div className="flex justify-end gap-3">
            <Button
              variant="outline"
              onClick={() => setOpen(false)}
              disabled={createDiscussionMutation.isPending}
            >
              Cancel
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={createDiscussionMutation.isPending}
              className="min-w-[120px]"
            >
              {createDiscussionMutation.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Publishing...
                </>
              ) : (
                'Start Discussion'
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}