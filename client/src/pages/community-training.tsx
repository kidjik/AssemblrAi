import { useState } from "react";
import { Link } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { 
  Brain, 
  Flag, 
  CheckCircle, 
  XCircle, 
  AlertTriangle,
  Award,
  Star,
  TrendingUp,
  Users,
  Eye,
  ThumbsUp,
  ThumbsDown,
  Edit3,
  Filter,
  Search,
  ArrowRight,
  Target,
  Trophy,
  Clock,
  User
} from "lucide-react";

interface FlaggedScan {
  id: number;
  aiScanResultId: number;
  flagReason: string;
  priority: string;
  correctionCount: number;
  isResolved: boolean;
  flaggedAt: string;
  resolvedAt?: string;
  flaggedByUserId: string;
  resolvedByUserId?: string;
  aiPredictedName?: string;
  aiPredictedBrand?: string;
  imageUrl?: string;
  metadata?: any;
}

interface CommunityCorrection {
  id: number;
  flaggedScanId: number;
  userId: string;
  correctedProductName?: string;
  correctedBrand?: string;
  correctedCategory?: string;
  correctedTags?: string[];
  notes?: string;
  confidence: number;
  status: 'pending' | 'validated' | 'rejected';
  submittedAt: string;
  validatedAt?: string;
  validatedByUserId?: string;
}

interface CommunityContributions {
  userId: string;
  correctionsSubmitted: number;
  correctionsValidated: number;
  correctionsRejected: number;
  consensusAchieved: number;
  reputationPoints: number;
  contributionLevel: 'newcomer' | 'contributor' | 'expert' | 'master';
  lastContributionAt?: string;
  firstContributionAt?: string;
}

export default function CommunityTraining() {
  const [activeTab, setActiveTab] = useState("flagged-scans");
  const [selectedScan, setSelectedScan] = useState<FlaggedScan | null>(null);
  const [correctionDialogOpen, setCorrectionDialogOpen] = useState(false);
  const [filterPriority, setFilterPriority] = useState("all");
  const [filterReason, setFilterReason] = useState("all");
  const [filterResolved, setFilterResolved] = useState("unresolved");
  const [searchQuery, setSearchQuery] = useState("");

  const { user } = useAuth();
  const { toast } = useToast();

  // Correction form state
  const [correctionForm, setCorrectionForm] = useState({
    correctedProductName: "",
    correctedBrand: "",
    correctedCategory: "",
    correctedTags: "",
    notes: "",
    confidence: 5
  });

  // Fetch flagged scans
  const { data: flaggedScans = [], isLoading: loadingScans, refetch: refetchScans } = useQuery({
    queryKey: ["/api/community/training/scans", filterPriority, filterReason, filterResolved],
    queryFn: () => {
      const params = new URLSearchParams();
      if (filterPriority !== "all") params.append("priority", filterPriority);
      if (filterReason !== "all") params.append("flagReason", filterReason);
      if (filterResolved !== "all") params.append("isResolved", filterResolved === "resolved" ? "true" : "false");
      params.append("limit", "50");
      
      return fetch(`/api/community/training/scans?${params.toString()}`).then(res => res.json());
    }
  }) as { data: FlaggedScan[], isLoading: boolean, refetch: () => void };

  // Fetch user contributions
  const { data: userContributions } = useQuery({
    queryKey: ["/api/community/training/contributions", user?.id],
    queryFn: () => user?.id ? fetch(`/api/community/training/contributions/${user.id}`).then(res => res.json()) : null,
    enabled: !!user?.id
  }) as { data: CommunityContributions | null };

  // Fetch training leaderboard
  const { data: leaderboard = [] } = useQuery({
    queryKey: ["/api/community/training/leaderboard"],
    queryFn: () => fetch("/api/community/training/leaderboard?limit=10").then(res => res.json())
  }) as { data: any[] };

  // Fetch user's corrections history
  const { data: myCorrections = [] } = useQuery({
    queryKey: ["/api/community/training/my-corrections"],
    enabled: !!user
  }) as { data: CommunityCorrection[] };

  // Submit correction mutation
  const submitCorrectionMutation = useMutation({
    mutationFn: async (data: any) => {
      return apiRequest("/api/community/training/correct", "POST", data);
    },
    onSuccess: () => {
      toast({
        title: "Correction Submitted",
        description: "Thank you for helping improve our AI! Your correction will be reviewed by the community."
      });
      setCorrectionDialogOpen(false);
      setCorrectionForm({
        correctedProductName: "",
        correctedBrand: "",
        correctedCategory: "",
        correctedTags: "",
        notes: "",
        confidence: 5
      });
      queryClient.invalidateQueries({ queryKey: ["/api/community/training"] });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to submit correction",
        variant: "destructive"
      });
    }
  });

  // Validate correction mutation (admin only)
  const validateCorrectionMutation = useMutation({
    mutationFn: async ({ correctionId, status }: { correctionId: number, status: 'validated' | 'rejected' }) => {
      return apiRequest(`/api/community/training/validate/${correctionId}`, "POST", { status });
    },
    onSuccess: () => {
      toast({
        title: "Correction Validated",
        description: "The correction has been processed."
      });
      queryClient.invalidateQueries({ queryKey: ["/api/community/training"] });
    }
  });

  const handleSubmitCorrection = () => {
    if (!selectedScan || !user) return;
    
    const correctionData = {
      flaggedScanId: selectedScan.id,
      correctedProductName: correctionForm.correctedProductName,
      correctedBrand: correctionForm.correctedBrand,
      correctedCategory: correctionForm.correctedCategory,
      correctedTags: correctionForm.correctedTags.split(',').map(tag => tag.trim()).filter(Boolean),
      notes: correctionForm.notes,
      confidence: correctionForm.confidence
    };

    submitCorrectionMutation.mutate(correctionData);
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "urgent": return "bg-red-500";
      case "high": return "bg-orange-500";
      case "medium": return "bg-yellow-500";
      case "low": return "bg-green-500";
      default: return "bg-gray-500";
    }
  };

  const getContributionLevelColor = (level: string) => {
    switch (level) {
      case "master": return "text-purple-600 bg-purple-100";
      case "expert": return "text-blue-600 bg-blue-100";
      case "contributor": return "text-green-600 bg-green-100";
      case "newcomer": return "text-gray-600 bg-gray-100";
      default: return "text-gray-600 bg-gray-100";
    }
  };

  // Filter scans based on search query
  const filteredScans = flaggedScans.filter(scan => 
    searchQuery === "" || 
    scan.aiPredictedName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    scan.aiPredictedBrand?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    scan.flagReason.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-2 sm:px-4 py-4 sm:py-8">
        {/* Header */}
        <div className="mb-6 sm:mb-8">
          <div className="flex items-center gap-2 sm:gap-3 mb-3 sm:mb-4">
            <Brain className="h-6 w-6 sm:h-8 sm:w-8 text-blue-600" />
            <h1 className="text-2xl sm:text-3xl font-bold">Community AI Training</h1>
          </div>
          <p className="text-sm sm:text-lg text-muted-foreground">
            Help improve our AI by correcting misidentified products. Every correction makes our system smarter!
          </p>
        </div>

        {/* User Contributions Overview */}
        {user && userContributions && (
          <Card className="mb-4 sm:mb-6" data-testid="user-contributions-overview">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Award className="h-5 w-5" />
                Your Contributions
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-blue-600" data-testid="text-corrections-submitted">{userContributions.correctionsSubmitted}</div>
                  <div className="text-sm text-muted-foreground">Corrections Submitted</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-600" data-testid="text-corrections-validated">{userContributions.correctionsValidated}</div>
                  <div className="text-sm text-muted-foreground">Validated</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-purple-600" data-testid="text-reputation-points">{userContributions.reputationPoints}</div>
                  <div className="text-sm text-muted-foreground">Reputation Points</div>
                </div>
                <div className="text-center">
                  <Badge className={getContributionLevelColor(userContributions.contributionLevel)} data-testid="badge-contribution-level">
                    {userContributions.contributionLevel}
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4 sm:space-y-6">
          <TabsList className="grid w-full grid-cols-2 sm:grid-cols-4">
            <TabsTrigger value="flagged-scans" data-testid="tab-flagged-scans" className="text-xs sm:text-sm">
              <span className="hidden sm:inline">Flagged Scans</span>
              <span className="sm:hidden">Scans</span>
            </TabsTrigger>
            <TabsTrigger value="my-corrections" data-testid="tab-my-corrections" className="text-xs sm:text-sm">
              <span className="hidden sm:inline">My Corrections</span>
              <span className="sm:hidden">Corrections</span>
            </TabsTrigger>
            <TabsTrigger value="leaderboard" data-testid="tab-leaderboard" className="text-xs sm:text-sm">Leaderboard</TabsTrigger>
            <TabsTrigger value="stats" data-testid="tab-stats" className="text-xs sm:text-sm">Statistics</TabsTrigger>
          </TabsList>

          {/* Flagged Scans Tab */}
          <TabsContent value="flagged-scans" className="space-y-4 sm:space-y-6">
            {/* Filters */}
            <Card data-testid="card-filters">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Filter className="h-5 w-5" />
                  Filters
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                  <div>
                    <Label htmlFor="search">Search</Label>
                    <div className="relative">
                      <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="search"
                        placeholder="Search products..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-8"
                        data-testid="input-search-scans"
                      />
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="priority">Priority</Label>
                    <Select value={filterPriority} onValueChange={setFilterPriority}>
                      <SelectTrigger data-testid="select-filter-priority">
                        <SelectValue placeholder="All priorities" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Priorities</SelectItem>
                        <SelectItem value="urgent">Urgent</SelectItem>
                        <SelectItem value="high">High</SelectItem>
                        <SelectItem value="medium">Medium</SelectItem>
                        <SelectItem value="low">Low</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="reason">Flag Reason</Label>
                    <Select value={filterReason} onValueChange={setFilterReason}>
                      <SelectTrigger data-testid="select-filter-reason">
                        <SelectValue placeholder="All reasons" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Reasons</SelectItem>
                        <SelectItem value="incorrect_identification">Incorrect ID</SelectItem>
                        <SelectItem value="low_confidence">Low Confidence</SelectItem>
                        <SelectItem value="community_feedback">Community Feedback</SelectItem>
                        <SelectItem value="quality_issues">Quality Issues</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="status">Status</Label>
                    <Select value={filterResolved} onValueChange={setFilterResolved}>
                      <SelectTrigger data-testid="select-filter-status">
                        <SelectValue placeholder="Status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="unresolved">Unresolved</SelectItem>
                        <SelectItem value="resolved">Resolved</SelectItem>
                        <SelectItem value="all">All</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Flagged Scans List */}
            {loadingScans ? (
              <div className="space-y-4">
                {[1,2,3].map(i => (
                  <Card key={i} className="animate-pulse">
                    <CardContent className="p-6">
                      <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                      <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="space-y-4">
                {filteredScans.map((scan) => (
                  <Card key={scan.id} className={`transition-all hover:shadow-md ${scan.isResolved ? 'bg-green-50' : ''}`} data-testid={`card-flagged-scan-${scan.id}`}>
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <Flag className="h-5 w-5 text-orange-500" />
                            <h3 className="font-semibold" data-testid={`text-scan-product-${scan.id}`}>
                              {scan.aiPredictedName || "Unknown Product"}
                            </h3>
                            <Badge className={`${getPriorityColor(scan.priority)} text-white`} data-testid={`badge-priority-${scan.id}`}>
                              {scan.priority}
                            </Badge>
                            {scan.isResolved && (
                              <Badge variant="outline" className="bg-green-100 text-green-800" data-testid={`badge-resolved-${scan.id}`}>
                                <CheckCircle className="h-3 w-3 mr-1" />
                                Resolved
                              </Badge>
                            )}
                          </div>
                          <div className="text-sm text-muted-foreground mb-2">
                            <span className="font-medium">Brand:</span> {scan.aiPredictedBrand || "Unknown"} • 
                            <span className="font-medium ml-2">Reason:</span> {scan.flagReason} • 
                            <span className="font-medium ml-2">Corrections:</span> {scan.correctionCount}
                          </div>
                          <div className="text-xs text-muted-foreground">
                            Flagged {new Date(scan.flaggedAt).toLocaleDateString()}
                          </div>
                        </div>
                        <div className="flex gap-2">
                          {!scan.isResolved && user && (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                setSelectedScan(scan);
                                setCorrectionDialogOpen(true);
                              }}
                              data-testid={`button-correct-${scan.id}`}
                            >
                              <Edit3 className="h-4 w-4 mr-2" />
                              Submit Correction
                            </Button>
                          )}
                          <Button variant="ghost" size="sm" data-testid={`button-view-details-${scan.id}`}>
                            <Eye className="h-4 w-4 mr-2" />
                            View Details
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
                
                {filteredScans.length === 0 && (
                  <Card>
                    <CardContent className="p-8 text-center">
                      <Brain className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                      <h3 className="text-lg font-medium mb-2">No flagged scans found</h3>
                      <p className="text-muted-foreground">
                        {filterResolved === "unresolved" 
                          ? "Great! All scans have been resolved or there are no flagged scans matching your filters."
                          : "No scans match your current filters."
                        }
                      </p>
                    </CardContent>
                  </Card>
                )}
              </div>
            )}
          </TabsContent>

          {/* My Corrections Tab */}
          <TabsContent value="my-corrections" className="space-y-6">
            {!user ? (
              <Card>
                <CardContent className="p-8 text-center">
                  <User className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium mb-2">Sign in required</h3>
                  <p className="text-muted-foreground mb-4">
                    Sign in to view your correction history and contributions.
                  </p>
                  <Link href="/login">
                    <Button data-testid="button-sign-in">Sign In</Button>
                  </Link>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                {myCorrections.map((correction) => (
                  <Card key={correction.id} data-testid={`card-my-correction-${correction.id}`}>
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <h3 className="font-semibold" data-testid={`text-correction-product-${correction.id}`}>
                              {correction.correctedProductName}
                            </h3>
                            <Badge 
                              variant={correction.status === 'validated' ? 'default' : correction.status === 'rejected' ? 'destructive' : 'secondary'}
                              data-testid={`badge-correction-status-${correction.id}`}
                            >
                              {correction.status}
                            </Badge>
                          </div>
                          <div className="text-sm text-muted-foreground mb-2">
                            <span className="font-medium">Brand:</span> {correction.correctedBrand} • 
                            <span className="font-medium ml-2">Confidence:</span> {correction.confidence}/10
                          </div>
                          {correction.notes && (
                            <div className="text-sm text-muted-foreground mb-2">
                              <span className="font-medium">Notes:</span> {correction.notes}
                            </div>
                          )}
                          <div className="text-xs text-muted-foreground">
                            Submitted {new Date(correction.submittedAt).toLocaleDateString()}
                            {correction.validatedAt && (
                              <span> • Validated {new Date(correction.validatedAt).toLocaleDateString()}</span>
                            )}
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
                
                {myCorrections.length === 0 && (
                  <Card>
                    <CardContent className="p-8 text-center">
                      <Edit3 className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                      <h3 className="text-lg font-medium mb-2">No corrections yet</h3>
                      <p className="text-muted-foreground mb-4">
                        Start contributing by submitting corrections to flagged scans.
                      </p>
                      <Button onClick={() => setActiveTab("flagged-scans")} data-testid="button-start-correcting">
                        Start Correcting
                        <ArrowRight className="h-4 w-4 ml-2" />
                      </Button>
                    </CardContent>
                  </Card>
                )}
              </div>
            )}
          </TabsContent>

          {/* Leaderboard Tab */}
          <TabsContent value="leaderboard" className="space-y-6">
            <Card data-testid="card-leaderboard">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Trophy className="h-5 w-5 text-yellow-500" />
                  Top Contributors
                </CardTitle>
                <CardDescription>
                  Community members who have made the most valuable contributions to AI training
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {leaderboard.map((contributor, index) => (
                    <div key={contributor.userId} className="flex items-center gap-4 p-4 rounded-lg border" data-testid={`contributor-${index}`}>
                      <div className="flex items-center justify-center w-8 h-8 rounded-full bg-gradient-to-r from-yellow-400 to-orange-500 text-white font-bold">
                        {index + 1}
                      </div>
                      <div className="flex-1">
                        <div className="font-medium" data-testid={`text-contributor-name-${index}`}>
                          {contributor.user?.firstName || contributor.user?.username || 'Anonymous'}
                        </div>
                        <div className="text-sm text-muted-foreground">
                          {contributor.reputationPoints} points • {contributor.correctionsValidated} validated corrections
                        </div>
                      </div>
                      <Badge className={getContributionLevelColor(contributor.contributionLevel)} data-testid={`badge-contributor-level-${index}`}>
                        {contributor.contributionLevel}
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Statistics Tab */}
          <TabsContent value="stats" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card data-testid="card-stat-total-scans">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Target className="h-5 w-5 text-blue-500" />
                    Total Flagged Scans
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">{flaggedScans.length}</div>
                  <p className="text-sm text-muted-foreground">Scans needing attention</p>
                </CardContent>
              </Card>
              
              <Card data-testid="card-stat-resolved-scans">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <CheckCircle className="h-5 w-5 text-green-500" />
                    Resolved Scans
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">{flaggedScans.filter(s => s.isResolved).length}</div>
                  <p className="text-sm text-muted-foreground">Successfully corrected</p>
                </CardContent>
              </Card>
              
              <Card data-testid="card-stat-community-contributors">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Users className="h-5 w-5 text-purple-500" />
                    Contributors
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">{leaderboard.length}</div>
                  <p className="text-sm text-muted-foreground">Active community members</p>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>

        {/* Correction Dialog */}
        <Dialog open={correctionDialogOpen} onOpenChange={setCorrectionDialogOpen}>
          <DialogContent className="max-w-md" data-testid="dialog-submit-correction">
            <DialogHeader>
              <DialogTitle>Submit Correction</DialogTitle>
              <DialogDescription>
                Help improve our AI by providing the correct product information.
              </DialogDescription>
            </DialogHeader>
            
            {selectedScan && (
              <div className="space-y-4">
                <div className="p-3 bg-gray-50 rounded-lg">
                  <div className="text-sm font-medium">AI Prediction:</div>
                  <div className="text-sm text-muted-foreground">
                    {selectedScan.aiPredictedName} • {selectedScan.aiPredictedBrand}
                  </div>
                </div>
                
                <div className="space-y-3">
                  <div>
                    <Label htmlFor="corrected-name">Correct Product Name *</Label>
                    <Input
                      id="corrected-name"
                      value={correctionForm.correctedProductName}
                      onChange={(e) => setCorrectionForm({...correctionForm, correctedProductName: e.target.value})}
                      placeholder="Enter the correct product name"
                      data-testid="input-corrected-name"
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="corrected-brand">Correct Brand</Label>
                    <Input
                      id="corrected-brand"
                      value={correctionForm.correctedBrand}
                      onChange={(e) => setCorrectionForm({...correctionForm, correctedBrand: e.target.value})}
                      placeholder="Enter the correct brand"
                      data-testid="input-corrected-brand"
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="corrected-category">Category</Label>
                    <Input
                      id="corrected-category"
                      value={correctionForm.correctedCategory}
                      onChange={(e) => setCorrectionForm({...correctionForm, correctedCategory: e.target.value})}
                      placeholder="e.g., Furniture, Appliance, etc."
                      data-testid="input-corrected-category"
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="corrected-tags">Tags (comma-separated)</Label>
                    <Input
                      id="corrected-tags"
                      value={correctionForm.correctedTags}
                      onChange={(e) => setCorrectionForm({...correctionForm, correctedTags: e.target.value})}
                      placeholder="e.g., modern, wooden, IKEA"
                      data-testid="input-corrected-tags"
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="confidence">Confidence (1-10)</Label>
                    <Select 
                      value={correctionForm.confidence.toString()} 
                      onValueChange={(value) => setCorrectionForm({...correctionForm, confidence: parseInt(value)})}
                    >
                      <SelectTrigger data-testid="select-confidence">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {[...Array(10)].map((_, i) => (
                          <SelectItem key={i+1} value={(i+1).toString()}>{i+1}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div>
                    <Label htmlFor="notes">Additional Notes (optional)</Label>
                    <Textarea
                      id="notes"
                      value={correctionForm.notes}
                      onChange={(e) => setCorrectionForm({...correctionForm, notes: e.target.value})}
                      placeholder="Any additional context or information..."
                      rows={3}
                      data-testid="textarea-notes"
                    />
                  </div>
                </div>
                
                <div className="flex gap-2 pt-4">
                  <Button
                    variant="outline"
                    onClick={() => setCorrectionDialogOpen(false)}
                    data-testid="button-cancel-correction"
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={handleSubmitCorrection}
                    disabled={!correctionForm.correctedProductName || submitCorrectionMutation.isPending}
                    data-testid="button-submit-correction"
                  >
                    {submitCorrectionMutation.isPending ? "Submitting..." : "Submit Correction"}
                  </Button>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}