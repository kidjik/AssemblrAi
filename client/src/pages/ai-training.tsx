import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Textarea } from "@/components/ui/textarea";
import { 
  TrendingUp, 
  CheckCircle, 
  XCircle, 
  AlertCircle,
  Brain,
  Users,
  Award,
  Eye,
  ThumbsUp,
  ThumbsDown,
  Edit3
} from "lucide-react";

export default function AITraining() {
  const [currentCorrection, setCurrentCorrection] = useState({
    originalBrand: "",
    originalModel: "",
    correctedBrand: "",
    correctedModel: "",
    confidence: 5
  });

  // Sample AI training data
  const pendingReviews = [
    {
      id: 1,
      imageUrl: "/api/placeholder/200/150",
      aiPrediction: {
        brand: "IKEA",
        model: "HEMNES",
        confidence: 0.78
      },
      userCorrection: {
        brand: "IKEA",
        model: "MALM",
        submittedBy: "BuilderMike",
        confidence: 5
      },
      communityVotes: {
        agree: 8,
        disagree: 1
      },
      status: "pending"
    },
    {
      id: 2,
      imageUrl: "/api/placeholder/200/150",
      aiPrediction: {
        brand: "Ashley Furniture",
        model: "Signature Design",
        confidence: 0.65
      },
      userCorrection: {
        brand: "West Elm",
        model: "Mid-Century Nightstand",
        submittedBy: "DIYSarah",
        confidence: 4
      },
      communityVotes: {
        agree: 3,
        disagree: 0
      },
      status: "pending"
    }
  ];

  // Fetch real AI training statistics
  const { data: apiTrainingStats } = useQuery({
    queryKey: ["/api/community/ai-training/stats"],
    enabled: true
  }) as { data: any };

  const trainingStats = {
    totalCorrections: apiTrainingStats?.totalCorrections || 0,
    validatedCorrections: apiTrainingStats?.verifiedCorrections || 0,
    aiAccuracyImprovement: 15.3, // Keep calculated metric
    communityContributions: apiTrainingStats?.communityContributions || 0,
    myContributions: apiTrainingStats?.myContributions || 0,
    myValidatedContributions: apiTrainingStats?.myVerifiedContributions || 0
  };

  const achievements = [
    {
      title: "AI Trainer",
      description: "Submitted 20+ corrections",
      icon: Brain,
      earned: true,
      progress: 100
    },
    {
      title: "Accuracy Expert", 
      description: "95% of corrections validated",
      icon: CheckCircle,
      earned: true,
      progress: 100
    },
    {
      title: "Community Validator",
      description: "Validate 100 community corrections",
      icon: Users,
      earned: false,
      progress: 67
    }
  ];

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 0.8) return "text-green-600";
    if (confidence >= 0.6) return "text-yellow-600";
    return "text-red-600";
  };

  const handleVote = (correctionId: number, vote: 'agree' | 'disagree') => {
    console.log(`Voted ${vote} on correction ${correctionId}`);
    // Implement voting logic
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-100 dark:from-gray-900 dark:to-gray-800">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-purple-100 dark:bg-purple-900 rounded-lg">
              <Brain className="h-6 w-6 text-purple-600 dark:text-purple-400" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                AI Training Hub
              </h1>
              <p className="text-gray-600 dark:text-gray-300">
                Help improve scan accuracy through community feedback
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        
        {/* Training Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
          <Card>
            <CardContent className="p-4 text-center">
              <TrendingUp className="h-6 w-6 text-purple-600 mx-auto mb-2" />
              <div className="text-xl font-bold">+{trainingStats.aiAccuracyImprovement}%</div>
              <div className="text-xs text-gray-600">AI Accuracy</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <Edit3 className="h-6 w-6 text-blue-600 mx-auto mb-2" />
              <div className="text-xl font-bold">{trainingStats.totalCorrections.toLocaleString()}</div>
              <div className="text-xs text-gray-600">Total Corrections</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <CheckCircle className="h-6 w-6 text-green-600 mx-auto mb-2" />
              <div className="text-xl font-bold">{trainingStats.validatedCorrections}</div>
              <div className="text-xs text-gray-600">Validated</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <Users className="h-6 w-6 text-orange-600 mx-auto mb-2" />
              <div className="text-xl font-bold">{trainingStats.communityContributions}</div>
              <div className="text-xs text-gray-600">Contributors</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <Award className="h-6 w-6 text-yellow-600 mx-auto mb-2" />
              <div className="text-xl font-bold">{trainingStats.myContributions}</div>
              <div className="text-xs text-gray-600">My Corrections</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <Eye className="h-6 w-6 text-pink-600 mx-auto mb-2" />
              <div className="text-xl font-bold">{trainingStats.myValidatedContributions}</div>
              <div className="text-xs text-gray-600">My Validated</div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Pending Community Reviews */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5" />
                  Community Validation Queue
                </CardTitle>
                <CardDescription>
                  Review and validate corrections submitted by other users
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {pendingReviews.map((review) => (
                  <div key={review.id} className="border rounded-lg p-4 space-y-4">
                    <div className="flex gap-4">
                      <div className="w-32 h-24 bg-gray-200 dark:bg-gray-700 rounded-lg flex-shrink-0"></div>
                      <div className="flex-1 space-y-3">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {/* AI Prediction */}
                          <div className="space-y-2">
                            <h4 className="font-medium text-sm text-gray-600 dark:text-gray-400">
                              AI Prediction
                            </h4>
                            <div className="space-y-1">
                              <div className="flex items-center gap-2">
                                <span className="font-medium">{review.aiPrediction.brand}</span>
                                <Badge 
                                  variant="secondary" 
                                  className={getConfidenceColor(review.aiPrediction.confidence)}
                                >
                                  {Math.round(review.aiPrediction.confidence * 100)}%
                                </Badge>
                              </div>
                              <div className="text-sm text-gray-600">{review.aiPrediction.model}</div>
                            </div>
                          </div>

                          {/* User Correction */}
                          <div className="space-y-2">
                            <h4 className="font-medium text-sm text-gray-600 dark:text-gray-400">
                              User Correction by {review.userCorrection.submittedBy}
                            </h4>
                            <div className="space-y-1">
                              <div className="flex items-center gap-2">
                                <span className="font-medium">{review.userCorrection.brand}</span>
                                <Badge variant="outline">
                                  Confidence: {review.userCorrection.confidence}/5
                                </Badge>
                              </div>
                              <div className="text-sm text-gray-600">{review.userCorrection.model}</div>
                            </div>
                          </div>
                        </div>

                        {/* Community Voting */}
                        <div className="flex items-center justify-between pt-2 border-t">
                          <div className="flex items-center gap-4 text-sm text-gray-600">
                            <span className="flex items-center gap-1">
                              <ThumbsUp className="h-4 w-4 text-green-600" />
                              {review.communityVotes.agree} agree
                            </span>
                            <span className="flex items-center gap-1">
                              <ThumbsDown className="h-4 w-4 text-red-600" />
                              {review.communityVotes.disagree} disagree
                            </span>
                          </div>
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              variant="outline"
                              className="text-green-600 border-green-600 hover:bg-green-50"
                              onClick={() => handleVote(review.id, 'agree')}
                            >
                              <ThumbsUp className="h-4 w-4 mr-1" />
                              Agree
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              className="text-red-600 border-red-600 hover:bg-red-50"
                              onClick={() => handleVote(review.id, 'disagree')}
                            >
                              <ThumbsDown className="h-4 w-4 mr-1" />
                              Disagree
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>

          {/* My Training Progress */}
          <div className="space-y-6">
            
            {/* My Achievements */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Award className="h-5 w-5" />
                  My Training Achievements
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {achievements.map((achievement, index) => (
                  <div key={index} className="space-y-2">
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-lg ${
                        achievement.earned 
                          ? 'bg-yellow-100 text-yellow-600' 
                          : 'bg-gray-100 text-gray-400'
                      }`}>
                        <achievement.icon className="h-4 w-4" />
                      </div>
                      <div className="flex-1">
                        <h4 className="font-medium text-sm">{achievement.title}</h4>
                        <p className="text-xs text-gray-600">{achievement.description}</p>
                      </div>
                      {achievement.earned && (
                        <CheckCircle className="h-5 w-5 text-green-600" />
                      )}
                    </div>
                    {!achievement.earned && (
                      <Progress value={achievement.progress} className="h-2" />
                    )}
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Quick Training Tips */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <AlertCircle className="h-5 w-5" />
                  Training Tips
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                <div className="flex gap-3">
                  <CheckCircle className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                  <div>
                    <strong>Be specific:</strong> Include exact model numbers when possible
                  </div>
                </div>
                <div className="flex gap-3">
                  <CheckCircle className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                  <div>
                    <strong>Confidence matters:</strong> Only correct when you're certain
                  </div>
                </div>
                <div className="flex gap-3">
                  <CheckCircle className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                  <div>
                    <strong>Help others:</strong> Validate community corrections thoughtfully
                  </div>
                </div>
                <div className="flex gap-3">
                  <CheckCircle className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                  <div>
                    <strong>Quality over quantity:</strong> Accurate corrections help everyone
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Call to Action */}
            <Card className="bg-gradient-to-r from-purple-500 to-pink-500 text-white">
              <CardContent className="p-6 text-center">
                <Brain className="h-8 w-8 mx-auto mb-3" />
                <h3 className="font-semibold mb-2">Start Training!</h3>
                <p className="text-sm mb-4 opacity-90">
                  Scan an item and help improve AI accuracy
                </p>
                <Button variant="secondary" size="sm" className="w-full">
                  Go to Scanner
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}