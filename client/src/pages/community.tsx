import { useState } from "react";
import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import VideoTutorialModal from "@/components/VideoTutorialModal";
import DiscussionModal from "@/components/DiscussionModal";
import { 
  Users, 
  MessageSquare, 
  Wrench, 
  HelpCircle, 
  Star, 
  TrendingUp, 
  Camera,
  Search,
  Plus,
  Lightbulb,
  Award,
  ChevronRight,
  Brain
} from "lucide-react";

export default function Community() {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("discover");
  const [discussionFilter, setDiscussionFilter] = useState("all");

  const { user } = useAuth();

  // Fetch real community data
  const { data: featuredProjects = [], isLoading: loadingProjects } = useQuery({
    queryKey: ["/api/community/projects/featured"],
    enabled: true
  }) as { data: any[], isLoading: boolean };

  const { data: projectsResponse, isLoading: loadingAllProjects } = useQuery({
    queryKey: ["/api/community/projects"],
    enabled: true
  });
  const allProjects = (projectsResponse as any)?.data || [];

  const { data: communityStats } = useQuery({
    queryKey: ["/api/community/stats"],
    enabled: true
  }) as { data: any };

  const { data: postsResponse, isLoading: loadingPosts } = useQuery({
    queryKey: ["/api/community/posts"],
    enabled: true
  });
  const recentPosts = (postsResponse as any)?.data || [];
  const allPostsData = (postsResponse as any)?.data || [];
  const loadingAllPosts = loadingPosts;

  // Filter posts based on selected discussion filter
  const allPosts = discussionFilter === "all" 
    ? allPostsData 
    : allPostsData.filter((post: any) => post.postType === discussionFilter);

  const { data: topContributors = [], isLoading: loadingLeaderboard } = useQuery({
    queryKey: ["/api/community/leaderboard"],
    enabled: true
  }) as { data: any[], isLoading: boolean };

  // Fetch AI training statistics
  const { data: aiTrainingStats } = useQuery({
    queryKey: ["/api/community/ai-training/stats"],
    enabled: true
  }) as { data: any };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty.toLowerCase()) {
      case "easy":
      case "beginner": return "bg-green-100 text-green-800";
      case "medium":
      case "intermediate": return "bg-yellow-100 text-yellow-800";
      case "hard":
      case "advanced":
      case "expert": return "bg-red-100 text-red-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const getPostTypeIcon = (type: string) => {
    switch (type) {
      case "question": return <HelpCircle className="h-4 w-4" />;
      case "tip": return <Lightbulb className="h-4 w-4" />;
      case "showcase": return <Star className="h-4 w-4" />;
      default: return <MessageSquare className="h-4 w-4" />;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-100 dark:bg-blue-900 rounded-lg">
                <Users className="h-6 w-6 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                  AssemblrAI Community
                </h1>
                <p className="text-gray-600 dark:text-gray-300">
                  Share projects, get help, and improve AI together
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="relative flex-1 md:w-80">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Search projects, posts, or users..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
              <VideoTutorialModal
                onSuccess={() => {
                  setActiveTab("projects");
                }}
              >
                <Button className="flex items-center gap-2">
                  <Plus className="h-4 w-4" />
                  Create Tutorial
                </Button>
              </VideoTutorialModal>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-4 lg:grid-cols-6">
            <TabsTrigger value="discover" className="cursor-pointer">Discover</TabsTrigger>
            <TabsTrigger value="projects" className="cursor-pointer">Projects</TabsTrigger>
            <TabsTrigger value="discussions" className="cursor-pointer">Discussions</TabsTrigger>
            <TabsTrigger value="ai-training" className="cursor-pointer">AI Training</TabsTrigger>
            <TabsTrigger value="leaderboard" className="hidden lg:flex cursor-pointer">Leaderboard</TabsTrigger>
            <TabsTrigger value="my-activity" className="hidden lg:flex cursor-pointer">My Activity</TabsTrigger>
          </TabsList>

          {/* Discover Tab */}
          <TabsContent value="discover" className="space-y-8">
            {/* Quick Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Card>
                <CardContent className="p-4 text-center">
                  <Wrench className="h-8 w-8 text-blue-600 mx-auto mb-2" />
                  <div className="text-2xl font-bold">{(communityStats as any)?.totalProjects || 0}</div>
                  <div className="text-sm text-gray-600">Assembly Guides</div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4 text-center">
                  <MessageSquare className="h-8 w-8 text-green-600 mx-auto mb-2" />
                  <div className="text-2xl font-bold">{(communityStats as any)?.totalPosts || 0}</div>
                  <div className="text-sm text-gray-600">Community Posts</div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4 text-center">
                  <Users className="h-8 w-8 text-purple-600 mx-auto mb-2" />
                  <div className="text-2xl font-bold">{(communityStats as any)?.activeMembers || 0}</div>
                  <div className="text-sm text-gray-600">Active Members</div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4 text-center">
                  <TrendingUp className="h-8 w-8 text-orange-600 mx-auto mb-2" />
                  <div className="text-2xl font-bold">{(communityStats as any)?.aiAccuracy || 0}%</div>
                  <div className="text-sm text-gray-600">AI Accuracy</div>
                </CardContent>
              </Card>
            </div>

            {/* Featured Projects */}
            <div>
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                  Featured Assembly Projects
                </h2>
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="flex items-center gap-2"
                  onClick={() => setActiveTab("projects")}
                >
                  View All <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {featuredProjects.map((project: any) => (
                  <Card key={project.id} className="overflow-hidden hover:shadow-lg transition-shadow">
                    <div className="aspect-video bg-gray-200 dark:bg-gray-700 relative">
                      <div className="absolute top-3 left-3">
                        <Badge className={getDifficultyColor(project.difficulty)}>
                          {project.difficulty}
                        </Badge>
                      </div>
                      <div className="absolute top-3 right-3 bg-black/50 text-white px-2 py-1 rounded text-sm">
                        {project.estimatedTime}m
                      </div>
                    </div>
                    <CardContent className="p-4">
                      <h3 className="font-semibold mb-2 line-clamp-2">{project.title}</h3>
                      <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400 mb-3">
                        <span>by {project.userId}</span>
                      </div>
                      <div className="flex flex-wrap gap-1 mb-3">
                        {project.tags && project.tags.map((tag: any) => (
                          <Badge key={tag} variant="secondary" className="text-xs">
                            {tag}
                          </Badge>
                        ))}
                      </div>
                      <div className="flex items-center justify-between text-sm text-gray-600 dark:text-gray-400">
                        <span className="flex items-center gap-1">
                          <Star className="h-4 w-4" /> {project.likeCount || 0}
                        </span>
                        <span>{project.viewCount || 0} views</span>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>

            {/* Recent Discussions */}
            <div>
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                  Recent Discussions
                </h2>
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="flex items-center gap-2" 
                  onClick={() => setActiveTab("discussions")}
                >
                  View All <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
              {loadingPosts ? (
                <div className="text-center py-4">
                  <div className="w-6 h-6 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
                  <p className="text-sm text-gray-600">Loading discussions...</p>
                </div>
              ) : recentPosts.length > 0 ? (
                <div className="space-y-4">
                  {recentPosts.slice(0, 5).map((post: any) => (
                    <Card key={post.id} className="hover:shadow-md transition-shadow cursor-pointer">
                      <CardContent className="p-4">
                        <div className="flex items-start gap-3">
                          <div className="p-2 bg-gray-100 dark:bg-gray-700 rounded-lg">
                            {getPostTypeIcon(post.postType || 'discussion')}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between">
                              <h3 className="font-medium text-gray-900 dark:text-white line-clamp-1">
                                {post.title}
                              </h3>
                              {post.isSolved && (
                                <Badge className="bg-green-100 text-green-800 ml-2">
                                  Solved
                                </Badge>
                              )}
                            </div>
                            <div className="flex items-center gap-4 mt-1 text-sm text-gray-600 dark:text-gray-400">
                              <span>by {post.userId}</span>
                              <span>{new Date(post.createdAt).toLocaleDateString()}</span>
                              {post.replyCount > 0 && (
                                <span className="flex items-center gap-1">
                                  <MessageSquare className="h-3 w-3" />
                                  {post.replyCount} replies
                                </span>
                              )}
                              {post.helpfulCount > 0 && (
                                <span className="flex items-center gap-1">
                                  <Lightbulb className="h-3 w-3" />
                                  {post.helpfulCount} helpful
                                </span>
                              )}
                              {post.likeCount > 0 && (
                                <span className="flex items-center gap-1">
                                  <Star className="h-3 w-3" />
                                  {post.likeCount} likes
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <Card>
                  <CardContent className="p-6 text-center text-gray-500">
                    <MessageSquare className="h-8 w-8 mx-auto mb-2 text-gray-400" />
                    <p>No discussions yet</p>
                    <p className="text-sm mt-1">Be the first to start a conversation!</p>
                    {user && (
                      <DiscussionModal
                        onSuccess={() => {
                          setActiveTab("discussions");
                        }}
                      >
                        <Button className="mt-4 flex items-center gap-2 mx-auto">
                          <Plus className="h-4 w-4" />
                          Start Your First Discussion
                        </Button>
                      </DiscussionModal>
                    )}
                  </CardContent>
                </Card>
              )}
            </div>
          </TabsContent>

          {/* Projects Tab */}
          <TabsContent value="projects" className="space-y-6">
            {/* Project Creation */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      <Wrench className="h-5 w-5" />
                      Community Projects
                    </CardTitle>
                    <CardDescription>
                      Step-by-step assembly guides created by the community
                    </CardDescription>
                  </div>
                  {user && (
                    <VideoTutorialModal
                      onSuccess={() => {
                        // Refresh the projects list
                      }}
                    >
                      <Button className="flex items-center gap-2">
                        <Plus className="h-4 w-4" />
                        Share Video Tutorial
                      </Button>
                    </VideoTutorialModal>
                  )}
                </div>
              </CardHeader>
            </Card>

            {/* Projects Grid */}
            {loadingAllProjects ? (
              <div className="text-center py-8">
                <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
                <p className="text-gray-600">Loading projects...</p>
              </div>
            ) : allProjects.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {allProjects.map((project: any) => (
                  <Card key={project.id} className="overflow-hidden hover:shadow-lg transition-shadow cursor-pointer">
                    <div className="aspect-video bg-gray-200 dark:bg-gray-700 relative">
                      {project.coverImageUrl ? (
                        <img 
                          src={project.coverImageUrl} 
                          alt={project.title}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="flex items-center justify-center h-full">
                          <Camera className="h-12 w-12 text-gray-400" />
                        </div>
                      )}
                      <div className="absolute top-3 left-3">
                        <Badge className={getDifficultyColor(project.difficulty)}>
                          {project.difficulty}
                        </Badge>
                      </div>
                      {project.estimatedTime && (
                        <div className="absolute top-3 right-3 bg-black/50 text-white px-2 py-1 rounded text-sm">
                          {project.estimatedTime}m
                        </div>
                      )}
                      {!project.coverImageUrl && (
                        <div className="flex items-center justify-center h-full">
                          <Camera className="h-12 w-12 text-gray-400" />
                        </div>
                      )}
                    </div>
                    <CardContent className="p-4">
                      <h3 className="font-semibold mb-2 line-clamp-2">{project.title}</h3>
                      <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400 mb-3">
                        <span>by {project.userId}</span>
                      </div>
                      {project.tags && project.tags.length > 0 && (
                        <div className="flex flex-wrap gap-1 mb-3">
                          {project.tags.slice(0, 3).map((tag: string) => (
                            <Badge key={tag} variant="secondary" className="text-xs">
                              {tag}
                            </Badge>
                          ))}
                        </div>
                      )}
                      <div className="flex items-center justify-between text-sm text-gray-600 dark:text-gray-400">
                        <span className="flex items-center gap-1">
                          <Star className="h-4 w-4" /> {project.likeCount || 0}
                        </span>
                        <span>{project.viewCount || 0} views</span>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <Card>
                <CardContent className="p-8 text-center text-gray-500">
                  <Camera className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                  <p>No projects shared yet!</p>
                  <p className="text-sm mt-2">Be the first to share your assembly experience.</p>
                  {user && (
                    <VideoTutorialModal
                      onSuccess={() => {
                        // Refresh will happen automatically via React Query
                      }}
                    >
                      <Button className="mt-4 flex items-center gap-2 mx-auto">
                        <Plus className="h-4 w-4" />
                        Share Your First Video Tutorial
                      </Button>
                    </VideoTutorialModal>
                  )}
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* Discussions Tab */}
          <TabsContent value="discussions" className="space-y-6">
            {/* Discussion Creation */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      <MessageSquare className="h-5 w-5" />
                      Community Discussions
                    </CardTitle>
                    <CardDescription>
                      Ask questions, share tips, and connect with other builders
                    </CardDescription>
                  </div>
                  {user && (
                    <DiscussionModal
                      onSuccess={() => {
                        setActiveTab("discussions");
                      }}
                    >
                      <Button className="flex items-center gap-2">
                        <Plus className="h-4 w-4" />
                        Start Discussion
                      </Button>
                    </DiscussionModal>
                  )}
                </div>
              </CardHeader>
            </Card>

            {/* Post Categories Filter */}
            <div className="flex gap-2 overflow-x-auto pb-2">
              <Badge 
                variant={discussionFilter === "all" ? "default" : "outline"} 
                className="cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-800"
                onClick={() => setDiscussionFilter("all")}
              >
                All
              </Badge>
              <Badge 
                variant={discussionFilter === "question" ? "default" : "outline"} 
                className="cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-800"
                onClick={() => setDiscussionFilter("question")}
              >
                Questions
              </Badge>
              <Badge 
                variant={discussionFilter === "tip" ? "default" : "outline"} 
                className="cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-800"
                onClick={() => setDiscussionFilter("tip")}
              >
                Tips
              </Badge>
              <Badge 
                variant={discussionFilter === "showcase" ? "default" : "outline"} 
                className="cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-800"
                onClick={() => setDiscussionFilter("showcase")}
              >
                Showcases
              </Badge>
              <Badge 
                variant={discussionFilter === "help" ? "default" : "outline"} 
                className="cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-800"
                onClick={() => setDiscussionFilter("help")}
              >
                Help Requests
              </Badge>
            </div>

            {/* Discussions List */}
            {loadingAllPosts ? (
              <div className="text-center py-8">
                <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
                <p className="text-gray-600">Loading discussions...</p>
              </div>
            ) : allPosts.length > 0 ? (
              <div className="space-y-4">
                {allPosts.map((post: any) => (
                  <Card key={post.id} className="hover:shadow-md transition-shadow cursor-pointer">
                    <CardContent className="p-4">
                      <div className="flex items-start gap-3">
                        <div className="p-2 bg-gray-100 dark:bg-gray-700 rounded-lg">
                          {getPostTypeIcon(post.postType || 'discussion')}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between">
                            <h3 className="font-medium text-gray-900 dark:text-white line-clamp-2">
                              {post.title}
                            </h3>
                            {post.isSolved && (
                              <Badge className="bg-green-100 text-green-800 ml-2">
                                Solved
                              </Badge>
                            )}
                            {post.isPinned && (
                              <Badge className="bg-blue-100 text-blue-800 ml-2">
                                Pinned
                              </Badge>
                            )}
                          </div>
                          {post.content && (
                            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1 line-clamp-2">
                              {post.content}
                            </p>
                          )}
                          <div className="flex items-center gap-4 mt-2 text-sm text-gray-600 dark:text-gray-400">
                            <span>by {post.userId}</span>
                            <span>{new Date(post.createdAt).toLocaleDateString()}</span>
                            {post.replyCount > 0 && (
                              <span className="flex items-center gap-1">
                                <MessageSquare className="h-3 w-3" />
                                {post.replyCount} replies
                              </span>
                            )}
                            {post.helpfulCount > 0 && (
                              <span className="flex items-center gap-1">
                                <Lightbulb className="h-3 w-3" />
                                {post.helpfulCount} helpful
                              </span>
                            )}
                            {post.likeCount > 0 && (
                              <span className="flex items-center gap-1">
                                <Star className="h-3 w-3" />
                                {post.likeCount} likes
                              </span>
                            )}
                          </div>
                          {post.tags && post.tags.length > 0 && (
                            <div className="flex flex-wrap gap-1 mt-2">
                              {post.tags.slice(0, 3).map((tag: string) => (
                                <Badge key={tag} variant="secondary" className="text-xs">
                                  {tag}
                                </Badge>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <Card>
                <CardContent className="p-8 text-center text-gray-500">
                  <MessageSquare className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                  <p>No discussions yet!</p>
                  <p className="text-sm mt-2">Start the conversation by asking a question or sharing a tip.</p>
                  {user && (
                    <Button className="mt-4 flex items-center gap-2 mx-auto">
                      <Plus className="h-4 w-4" />
                      Start First Discussion
                    </Button>
                  )}
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* AI Training Tab */}
          <TabsContent value="ai-training" className="space-y-6">
            {/* AI Training Overview */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5" />
                  AI Training Hub
                </CardTitle>
                <CardDescription>
                  Help improve scan accuracy through community feedback
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Current AI Performance */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <Card>
                    <CardContent className="p-4 text-center">
                      <div className="text-2xl font-bold text-green-600">94.2%</div>
                      <div className="text-sm text-gray-600">Current Accuracy</div>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="p-4 text-center">
                      <div className="text-2xl font-bold text-blue-600">{aiTrainingStats?.totalCorrections?.toLocaleString() || '0'}</div>
                      <div className="text-sm text-gray-600">Training Corrections</div>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="p-4 text-center">
                      <div className="text-2xl font-bold text-purple-600">{aiTrainingStats?.communityContributions || '0'}</div>
                      <div className="text-sm text-gray-600">Active Trainers</div>
                    </CardContent>
                  </Card>
                </div>

                {/* How It Works */}
                <div>
                  <h3 className="font-semibold mb-4">How AI Training Works</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Card>
                      <CardContent className="p-4">
                        <div className="flex items-start gap-3">
                          <div className="p-2 bg-blue-100 dark:bg-blue-900 rounded-lg">
                            <Camera className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                          </div>
                          <div>
                            <h4 className="font-medium">1. Scan & Identify</h4>
                            <p className="text-sm text-gray-600 mt-1">AI scans your product and provides identification</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                    <Card>
                      <CardContent className="p-4">
                        <div className="flex items-start gap-3">
                          <div className="p-2 bg-orange-100 dark:bg-orange-900 rounded-lg">
                            <Users className="h-4 w-4 text-orange-600 dark:text-orange-400" />
                          </div>
                          <div>
                            <h4 className="font-medium">2. Community Corrects</h4>
                            <p className="text-sm text-gray-600 mt-1">Users provide corrections when AI gets it wrong</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                    <Card>
                      <CardContent className="p-4">
                        <div className="flex items-start gap-3">
                          <div className="p-2 bg-green-100 dark:bg-green-900 rounded-lg">
                            <Award className="h-4 w-4 text-green-600 dark:text-green-400" />
                          </div>
                          <div>
                            <h4 className="font-medium">3. Expert Validation</h4>
                            <p className="text-sm text-gray-600 mt-1">Community experts verify correction quality</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                    <Card>
                      <CardContent className="p-4">
                        <div className="flex items-start gap-3">
                          <div className="p-2 bg-purple-100 dark:bg-purple-900 rounded-lg">
                            <TrendingUp className="h-4 w-4 text-purple-600 dark:text-purple-400" />
                          </div>
                          <div>
                            <h4 className="font-medium">4. AI Improves</h4>
                            <p className="text-sm text-gray-600 mt-1">Validated corrections train the AI for better results</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                </div>

                {/* Call to Action */}
                <div className="text-center p-6 bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 rounded-lg">
                  <h3 className="font-semibold mb-2">Ready to Help Train AssemblrAI?</h3>
                  <p className="text-sm text-gray-600 mb-4">Start correcting AI misidentifications to earn training points!</p>
                  <Link href="/community-training">
                    <Button className="flex items-center gap-2 mx-auto">
                      <Brain className="h-4 w-4" />
                      Start Training
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Leaderboard Tab */}
          <TabsContent value="leaderboard">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Award className="h-5 w-5" />
                  Community Leaderboard
                </CardTitle>
                <CardDescription>
                  Top contributors and their achievements
                </CardDescription>
              </CardHeader>
              <CardContent>
                {loadingLeaderboard ? (
                  <div className="text-center py-8">
                    <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
                    <p className="text-gray-600">Loading leaderboard...</p>
                  </div>
                ) : topContributors.length > 0 ? (
                  <div className="space-y-4">
                    {topContributors.map((contributor: any, index: number) => (
                      <div key={contributor.userId || index} className="flex items-center gap-4 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                        <div className="text-2xl font-bold text-gray-500">#{index + 1}</div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <h3 className="font-semibold">{contributor.userId}</h3>
                            <Badge variant="secondary">{contributor.rank || 'Member'}</Badge>
                            {contributor.badge && (
                              <Badge className="bg-yellow-100 text-yellow-800">{contributor.badge}</Badge>
                            )}
                          </div>
                          <p className="text-sm text-gray-600 dark:text-gray-400">
                            {(contributor.points || contributor.totalPoints || 0).toLocaleString()} points
                          </p>
                        </div>
                        {index === 0 && <Award className="h-6 w-6 text-yellow-500" />}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    <Award className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                    <p>No leaderboard data yet</p>
                    <p className="text-sm mt-2">Start contributing to see community leaders!</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* My Activity Tab */}
          <TabsContent value="my-activity" className="space-y-6">
            {user ? (
              <>
                {/* User Stats */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Users className="h-5 w-5" />
                      My Community Activity
                    </CardTitle>
                    <CardDescription>
                      Your contributions and progress in the AssemblrAI community
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    {/* Activity Overview */}
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                      <Card>
                        <CardContent className="p-4 text-center">
                          <div className="text-2xl font-bold text-blue-600">0</div>
                          <div className="text-sm text-gray-600">Projects Shared</div>
                        </CardContent>
                      </Card>
                      <Card>
                        <CardContent className="p-4 text-center">
                          <div className="text-2xl font-bold text-green-600">0</div>
                          <div className="text-sm text-gray-600">Helpful Replies</div>
                        </CardContent>
                      </Card>
                      <Card>
                        <CardContent className="p-4 text-center">
                          <div className="text-2xl font-bold text-purple-600">0</div>
                          <div className="text-sm text-gray-600">AI Corrections</div>
                        </CardContent>
                      </Card>
                      <Card>
                        <CardContent className="p-4 text-center">
                          <div className="text-2xl font-bold text-orange-600">0</div>
                          <div className="text-sm text-gray-600">Reputation Points</div>
                        </CardContent>
                      </Card>
                    </div>

                    {/* User Profile */}
                    <div className="flex items-center gap-4 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                      <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center">
                        <Users className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-semibold">{user.firstName} {user.lastName}</h3>
                        <p className="text-sm text-gray-600">
                          {user.role === 'business' ? 'Business Account' : 'Community Member'} • Joined recently
                        </p>
                      </div>
                      <Badge variant="secondary">Newcomer</Badge>
                    </div>

                    {/* Recent Activity */}
                    <div>
                      <h3 className="font-semibold mb-4">Recent Activity</h3>
                      <div className="text-center py-8 text-gray-500">
                        <MessageSquare className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                        <p>No activity yet</p>
                        <p className="text-sm mt-2">Start participating in the community to see your activity here!</p>
                      </div>
                    </div>

                    {/* Quick Actions */}
                    <div>
                      <h3 className="font-semibold mb-4">Quick Actions</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <Button 
                          variant="outline" 
                          className="flex items-center gap-2 h-auto p-4 justify-start"
                          onClick={() => setActiveTab("projects")}
                        >
                          <Plus className="h-4 w-4" />
                          <div className="text-left">
                            <div className="font-medium">Share a Project</div>
                            <div className="text-sm text-gray-500">Document your assembly experience</div>
                          </div>
                        </Button>
                        <Button 
                          variant="outline" 
                          className="flex items-center gap-2 h-auto p-4 justify-start"
                          onClick={() => setActiveTab("discussions")}
                        >
                          <MessageSquare className="h-4 w-4" />
                          <div className="text-left">
                            <div className="font-medium">Start Discussion</div>
                            <div className="text-sm text-gray-500">Ask questions or share tips</div>
                          </div>
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </>
            ) : (
              <Card>
                <CardHeader>
                  <CardTitle>My Community Activity</CardTitle>
                  <CardDescription>
                    Sign in to track your contributions and progress
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-8 text-gray-500">
                    <Users className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                    <p>Sign in to see your activity</p>
                    <p className="text-sm mt-2">Track projects, discussions, and achievements.</p>
                    <Button className="mt-4">Sign In</Button>
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}