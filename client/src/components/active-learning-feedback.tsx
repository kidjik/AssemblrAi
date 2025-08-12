import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { ThumbsUp, ThumbsDown, AlertCircle, CheckCircle, Search, Tag } from 'lucide-react';
import { toast } from '@/hooks/use-toast';

interface ScanResult {
  identifiedName: string;
  identifiedBrand?: string;
  category: string;
  confidence: number;
  description: string;
  alternatives?: Array<{
    name: string;
    brand?: string;
    category: string;
    confidence: number;
  }>;
  imageUrl?: string;
}

interface ActiveLearningFeedbackProps {
  scanResult: ScanResult;
  imageUrl: string;
  onFeedbackSubmitted: () => void;
  onClose: () => void;
}

const FURNITURE_CATEGORIES = [
  'Chair', 'Table', 'Sofa', 'Lamp', 'Bed', 'Dresser', 'Bookshelf', 'Desk', 'Cabinet', 'Other'
];

export function ActiveLearningFeedback({ 
  scanResult, 
  imageUrl, 
  onFeedbackSubmitted, 
  onClose 
}: ActiveLearningFeedbackProps) {
  const [feedbackStep, setFeedbackStep] = useState<'initial' | 'correction' | 'category' | 'details'>('initial');
  const [userConfirmation, setUserConfirmation] = useState<'CONFIRMED' | 'REJECTED' | null>(null);
  const [selectedAlternative, setSelectedAlternative] = useState<number | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [correctedName, setCorrectedName] = useState('');
  const [correctedBrand, setCorrectedBrand] = useState('');
  const [userTags, setUserTags] = useState('');
  const queryClient = useQueryClient();

  const submitFeedbackMutation = useMutation({
    mutationFn: async (feedbackData: any) => {
      return apiRequest('/api/identification-feedback', 'POST', feedbackData);
    },
    onSuccess: () => {
      toast({ 
        title: "Thank you!", 
        description: "Your feedback helps improve our AI scanner.",
        duration: 3000 
      });
      queryClient.invalidateQueries({ queryKey: ['/api/identification-feedback'] });
      onFeedbackSubmitted();
    },
    onError: (error: any) => {
      toast({ 
        title: "Feedback submission failed", 
        description: error.message || "Please try again",
        variant: "destructive" 
      });
    }
  });

  const handleInitialFeedback = (confirmation: 'CONFIRMED' | 'REJECTED') => {
    setUserConfirmation(confirmation);
    
    if (confirmation === 'CONFIRMED') {
      // Submit positive feedback immediately
      submitFeedbackMutation.mutate({
        scanImageUrl: imageUrl,
        aiPredictedName: scanResult.identifiedName,
        aiPredictedBrand: scanResult.identifiedBrand,
        aiConfidenceScore: scanResult.confidence.toString(),
        userConfirmation: 'CONFIRMED',
        alternativesShown: scanResult.alternatives || [],
      });
    } else {
      // Start correction flow
      setFeedbackStep('correction');
    }
  };

  const handleAlternativeSelection = (alternativeIndex: number) => {
    setSelectedAlternative(alternativeIndex);
    const selectedAlt = scanResult.alternatives?.[alternativeIndex];
    
    if (selectedAlt) {
      // Submit feedback with selected alternative
      submitFeedbackMutation.mutate({
        scanImageUrl: imageUrl,
        aiPredictedName: scanResult.identifiedName,
        aiPredictedBrand: scanResult.identifiedBrand,
        aiConfidenceScore: scanResult.confidence.toString(),
        userConfirmation: 'REJECTED',
        userCorrectedName: selectedAlt.name,
        userCorrectedBrand: selectedAlt.brand,
        userCorrectedCategory: selectedAlt.category,
        selectedAlternative: alternativeIndex,
        alternativesShown: scanResult.alternatives || [],
      });
    }
  };

  const handleCategorySelection = () => {
    if (selectedCategory) {
      setFeedbackStep('details');
    }
  };

  const handleFinalSubmission = () => {
    const tags = userTags ? userTags.split(',').map(tag => tag.trim()).filter(Boolean) : [];
    
    submitFeedbackMutation.mutate({
      scanImageUrl: imageUrl,
      aiPredictedName: scanResult.identifiedName,
      aiPredictedBrand: scanResult.identifiedBrand,
      aiConfidenceScore: scanResult.confidence.toString(),
      userConfirmation: 'REJECTED',
      userCorrectedName: correctedName || undefined,
      userCorrectedBrand: correctedBrand || undefined,
      userCorrectedCategory: selectedCategory,
      userSubmittedTags: tags.length > 0 ? tags : undefined,
      alternativesShown: scanResult.alternatives || [],
    });
  };

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Search className="h-5 w-5" />
            Help Improve Our AI Scanner
          </DialogTitle>
          <DialogDescription>
            Your feedback helps us provide better product identification
          </DialogDescription>
        </DialogHeader>

        {feedbackStep === 'initial' && (
          <div className="space-y-4">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-lg">AI Identification Result</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-lg">{scanResult.identifiedName}</p>
                    {scanResult.identifiedBrand && (
                      <p className="text-sm text-gray-600">by {scanResult.identifiedBrand}</p>
                    )}
                    <Badge variant="secondary" className="mt-1">
                      {(scanResult.confidence * 100).toFixed(0)}% confident
                    </Badge>
                  </div>
                </div>
                <p className="text-sm text-gray-600">{scanResult.description}</p>
              </CardContent>
            </Card>

            <div className="text-center space-y-4">
              <p className="text-lg font-medium">Is this identification correct?</p>
              <div className="flex gap-3 justify-center">
                <Button
                  onClick={() => handleInitialFeedback('CONFIRMED')}
                  className="flex items-center gap-2 bg-green-600 hover:bg-green-700"
                  disabled={submitFeedbackMutation.isPending}
                >
                  <ThumbsUp className="h-4 w-4" />
                  Yes, that's it!
                </Button>
                <Button
                  onClick={() => handleInitialFeedback('REJECTED')}
                  variant="outline"
                  className="flex items-center gap-2 border-red-200 text-red-700 hover:bg-red-50"
                  disabled={submitFeedbackMutation.isPending}
                >
                  <ThumbsDown className="h-4 w-4" />
                  No, that's not right
                </Button>
              </div>
            </div>
          </div>
        )}

        {feedbackStep === 'correction' && (
          <div className="space-y-4">
            <div className="text-center">
              <AlertCircle className="h-8 w-8 text-orange-500 mx-auto mb-2" />
              <h3 className="text-lg font-medium">Sorry about that!</h3>
              <p className="text-sm text-gray-600">Let's find the correct item together</p>
            </div>

            {scanResult.alternatives && scanResult.alternatives.length > 0 && (
              <div className="space-y-3">
                <p className="font-medium">Were any of these suggestions correct?</p>
                <div className="space-y-2">
                  {scanResult.alternatives.map((alt, index) => (
                    <Button
                      key={index}
                      variant="outline"
                      className="w-full text-left justify-start h-auto p-3"
                      onClick={() => handleAlternativeSelection(index)}
                      disabled={submitFeedbackMutation.isPending}
                    >
                      <div>
                        <p className="font-medium">{alt.name}</p>
                        {alt.brand && <p className="text-sm text-gray-600">by {alt.brand}</p>}
                        <Badge variant="secondary" className="mt-1">
                          {(alt.confidence * 100).toFixed(0)}% match
                        </Badge>
                      </div>
                    </Button>
                  ))}
                </div>
              </div>
            )}

            <div className="border-t pt-4">
              <p className="font-medium mb-3">None of these? Let's narrow it down.</p>
              <p className="text-sm text-gray-600 mb-3">What kind of furniture is it?</p>
              <Button
                onClick={() => setFeedbackStep('category')}
                className="w-full"
                disabled={submitFeedbackMutation.isPending}
              >
                Select Category
              </Button>
            </div>
          </div>
        )}

        {feedbackStep === 'category' && (
          <div className="space-y-4">
            <h3 className="text-lg font-medium">What type of furniture is this?</h3>
            <RadioGroup value={selectedCategory} onValueChange={setSelectedCategory}>
              <div className="grid grid-cols-2 gap-2">
                {FURNITURE_CATEGORIES.map((category) => (
                  <div key={category} className="flex items-center space-x-2">
                    <RadioGroupItem value={category} id={category} />
                    <Label htmlFor={category} className="text-sm">{category}</Label>
                  </div>
                ))}
              </div>
            </RadioGroup>
            <Button
              onClick={handleCategorySelection}
              disabled={!selectedCategory || submitFeedbackMutation.isPending}
              className="w-full"
            >
              Continue
            </Button>
          </div>
        )}

        {feedbackStep === 'details' && (
          <div className="space-y-4">
            <h3 className="text-lg font-medium">Help us learn more</h3>
            <p className="text-sm text-gray-600">
              Please provide the correct details (optional but very helpful)
            </p>
            
            <div className="space-y-3">
              <div>
                <Label htmlFor="correctedName">Product Name</Label>
                <Input
                  id="correctedName"
                  value={correctedName}
                  onChange={(e) => setCorrectedName(e.target.value)}
                  placeholder="e.g., POÄNG Armchair"
                />
              </div>
              
              <div>
                <Label htmlFor="correctedBrand">Brand</Label>
                <Input
                  id="correctedBrand"
                  value={correctedBrand}
                  onChange={(e) => setCorrectedBrand(e.target.value)}
                  placeholder="e.g., IKEA"
                />
              </div>
              
              <div>
                <Label htmlFor="userTags">Additional Tags</Label>
                <Input
                  id="userTags"
                  value={userTags}
                  onChange={(e) => setUserTags(e.target.value)}
                  placeholder="e.g., modern, oak, reclining (comma separated)"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Add descriptive words like color, material, style
                </p>
              </div>
            </div>

            <div className="flex gap-2">
              <Button
                onClick={handleFinalSubmission}
                disabled={submitFeedbackMutation.isPending}
                className="flex-1"
              >
                <CheckCircle className="h-4 w-4 mr-2" />
                Submit Feedback
              </Button>
              <Button
                onClick={onClose}
                variant="outline"
                disabled={submitFeedbackMutation.isPending}
              >
                Cancel
              </Button>
            </div>
          </div>
        )}

        {submitFeedbackMutation.isPending && (
          <div className="flex items-center justify-center p-4">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
            <span className="ml-2 text-sm">Submitting feedback...</span>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}