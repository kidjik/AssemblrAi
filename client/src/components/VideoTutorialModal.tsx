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
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Upload, Video, Play, Loader2, X, CheckCircle } from "lucide-react";

interface VideoTutorialModalProps {
  children: React.ReactNode;
  onSuccess?: () => void;
}

interface ProjectFormData {
  title: string;
  description: string;
  category: string;
  difficulty: string;
  estimatedTime: number;
  productType: string;
  videoUrl: string;
  videoFile: File | null;
}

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

const DIFFICULTIES = [
  "Beginner",
  "Intermediate", 
  "Advanced",
  "Expert"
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

export default function VideoTutorialModal({ children, onSuccess }: VideoTutorialModalProps) {
  const [open, setOpen] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [videoPreview, setVideoPreview] = useState<string | null>(null);
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [formData, setFormData] = useState<ProjectFormData>({
    title: "",
    description: "",
    category: "",
    difficulty: "",
    estimatedTime: 60,
    productType: "",
    videoUrl: "",
    videoFile: null
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  // Video upload mutation
  const uploadVideoMutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append('video', file);
      
      return apiRequest('/api/upload-video', {
        method: 'POST',
        body: formData,
      });
    },
    onSuccess: (data) => {
      setFormData(prev => ({ ...prev, videoUrl: data.videoUrl }));
      setVideoPreview(data.videoUrl);
      setIsUploading(false);
      toast({
        title: "Video uploaded successfully!",
        description: "You can now add project details and publish.",
      });
    },
    onError: (error: any) => {
      setIsUploading(false);
      toast({
        title: "Upload failed",
        description: error.message || "Failed to upload video. Please try again.",
        variant: "destructive",
      });
    }
  });

  // Project creation mutation
  const createProjectMutation = useMutation({
    mutationFn: async (projectData: any) => {
      return apiRequest('/api/community/projects', {
        method: 'POST',
        body: JSON.stringify({
          userId: user?.id,
          title: projectData.title,
          description: projectData.description,
          category: projectData.category,
          difficulty: projectData.difficulty,
          estimatedTime: projectData.estimatedTime,
          productType: projectData.productType,
          isPublic: true,
          isFeatured: false,
          status: 'completed',
          assemblySteps: [`Video tutorial: ${projectData.videoUrl}`],
          tags: [projectData.category.toLowerCase(), projectData.difficulty.toLowerCase()]
        }),
        headers: {
          'Content-Type': 'application/json',
        },
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/community/projects'] });
      queryClient.invalidateQueries({ queryKey: ['/api/community/projects/featured'] });
      queryClient.invalidateQueries({ queryKey: ['/api/community/stats'] });
      
      toast({
        title: "Video tutorial published!",
        description: "Your assembly video is now live in the community.",
      });
      
      setOpen(false);
      resetForm();
      onSuccess?.();
    },
    onError: (error: any) => {
      toast({
        title: "Publishing failed",
        description: error.message || "Failed to publish tutorial. Please try again.",
        variant: "destructive",
      });
    }
  });

  const resetForm = () => {
    setFormData({
      title: "",
      description: "",
      category: "",
      difficulty: "",
      estimatedTime: 60,
      productType: "",
      videoUrl: "",
      videoFile: null
    });
    setVideoPreview(null);
    setUploadProgress(0);
    setErrors({});
  };

  const handleVideoUpload = (file: File) => {
    // Validate file
    if (!file.type.startsWith('video/')) {
      toast({
        title: "Invalid file type",
        description: "Please upload a video file (MP4, WebM, MOV, etc.)",
        variant: "destructive",
      });
      return;
    }

    if (file.size > 100 * 1024 * 1024) { // 100MB limit
      toast({
        title: "File too large",
        description: "Video must be under 100MB. Please compress your video.",
        variant: "destructive",
      });
      return;
    }

    setFormData(prev => ({ ...prev, videoFile: file }));
    setIsUploading(true);
    setUploadProgress(0);

    // Simulate upload progress
    const progressInterval = setInterval(() => {
      setUploadProgress(prev => {
        if (prev >= 90) {
          clearInterval(progressInterval);
          return prev;
        }
        return prev + Math.random() * 15;
      });
    }, 200);

    uploadVideoMutation.mutate(file);
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.title.trim()) {
      newErrors.title = "Title is required";
    } else if (formData.title.length < 5) {
      newErrors.title = "Title must be at least 5 characters";
    }

    if (!formData.description.trim()) {
      newErrors.description = "Description is required";
    } else if (formData.description.length < 20) {
      newErrors.description = "Description must be at least 20 characters";
    }

    if (!formData.category) {
      newErrors.category = "Category is required";
    }

    if (!formData.difficulty) {
      newErrors.difficulty = "Difficulty level is required";
    }

    if (!formData.videoUrl) {
      newErrors.video = "Video upload is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = () => {
    if (!validateForm()) {
      toast({
        title: "Please fix the errors",
        description: "Complete all required fields to publish your tutorial.",
        variant: "destructive",
      });
      return;
    }

    createProjectMutation.mutate(formData);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {children}
      </DialogTrigger>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Video className="h-5 w-5" />
            Create Video Tutorial
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-6">
          {/* Video Upload Section */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Upload Assembly Video</CardTitle>
            </CardHeader>
            <CardContent>
              {!videoPreview ? (
                <div
                  className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-gray-400 transition-colors cursor-pointer"
                  onClick={() => document.getElementById('video-upload')?.click()}
                  onDrop={(e) => {
                    e.preventDefault();
                    const file = e.dataTransfer.files[0];
                    if (file) handleVideoUpload(file);
                  }}
                  onDragOver={(e) => e.preventDefault()}
                >
                  <input
                    id="video-upload"
                    type="file"
                    accept="video/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) handleVideoUpload(file);
                    }}
                  />
                  <Upload className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                  <p className="text-lg font-medium mb-2">Drop your video here or click to browse</p>
                  <p className="text-sm text-gray-500">
                    Supports MP4, WebM, MOV • Max 100MB • Best quality: 1080p
                  </p>
                  {isUploading && (
                    <div className="mt-4">
                      <Progress value={uploadProgress} className="w-full" />
                      <p className="text-sm text-gray-500 mt-2">Uploading... {Math.round(uploadProgress)}%</p>
                    </div>
                  )}
                </div>
              ) : (
                <div className="space-y-4">
                  <video
                    src={videoPreview}
                    controls
                    className="w-full rounded-lg"
                    style={{ maxHeight: '300px' }}
                  >
                    Your browser does not support video playback.
                  </video>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-green-600">
                      <CheckCircle className="h-4 w-4" />
                      <span className="text-sm font-medium">Video uploaded successfully</span>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setVideoPreview(null);
                        setFormData(prev => ({ ...prev, videoUrl: "", videoFile: null }));
                      }}
                    >
                      <X className="h-4 w-4 mr-1" />
                      Replace
                    </Button>
                  </div>
                </div>
              )}
              {errors.video && (
                <p className="text-sm text-red-500 mt-2">{errors.video}</p>
              )}
            </CardContent>
          </Card>

          {/* Project Details */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Project Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="title">Tutorial Title *</Label>
                <Input
                  id="title"
                  placeholder="e.g., IKEA HEMNES Dresser Assembly Guide"
                  value={formData.title}
                  onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                  className={errors.title ? "border-red-500" : ""}
                />
                {errors.title && <p className="text-sm text-red-500">{errors.title}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description *</Label>
                <Textarea
                  id="description"
                  placeholder="Describe your assembly process, helpful tips, and what viewers will learn..."
                  value={formData.description}
                  onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                  className={errors.description ? "border-red-500" : ""}
                  rows={3}
                />
                {errors.description && <p className="text-sm text-red-500">{errors.description}</p>}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="category">Category *</Label>
                  <Select
                    value={formData.category}
                    onValueChange={(value) => setFormData(prev => ({ ...prev, category: value }))}
                  >
                    <SelectTrigger className={errors.category ? "border-red-500" : ""}>
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      {CATEGORIES.map((cat) => (
                        <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {errors.category && <p className="text-sm text-red-500">{errors.category}</p>}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="difficulty">Difficulty *</Label>
                  <Select
                    value={formData.difficulty}
                    onValueChange={(value) => setFormData(prev => ({ ...prev, difficulty: value }))}
                  >
                    <SelectTrigger className={errors.difficulty ? "border-red-500" : ""}>
                      <SelectValue placeholder="Select difficulty" />
                    </SelectTrigger>
                    <SelectContent>
                      {DIFFICULTIES.map((diff) => (
                        <SelectItem key={diff} value={diff}>{diff}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {errors.difficulty && <p className="text-sm text-red-500">{errors.difficulty}</p>}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="estimatedTime">Estimated Time (minutes)</Label>
                  <Input
                    id="estimatedTime"
                    type="number"
                    min="15"
                    max="480"
                    value={formData.estimatedTime}
                    onChange={(e) => setFormData(prev => ({ ...prev, estimatedTime: parseInt(e.target.value) || 60 }))}
                  />
                </div>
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
            </CardContent>
          </Card>

          {/* Action Buttons */}
          <div className="flex justify-end gap-3">
            <Button
              variant="outline"
              onClick={() => setOpen(false)}
              disabled={createProjectMutation.isPending}
            >
              Cancel
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={createProjectMutation.isPending || !videoPreview}
              className="min-w-[120px]"
            >
              {createProjectMutation.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Publishing...
                </>
              ) : (
                'Publish Tutorial'
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}