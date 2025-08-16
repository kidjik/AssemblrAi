import { useState } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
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
  ChevronRight
} from "lucide-react";

export default function Community() {
  const [searchQuery, setSearchQuery] = useState("");

  // Sample community data for demonstration
  const featuredProjects = [
    {
      id: 1,
      title: "Complete IKEA HEMNES Daybed Assembly",
      author: "BuilderMike",
      difficulty: "Medium",
      estimatedTime: 45,
      likes: 23,
      views: 156,
      coverImage: "/api/placeholder/300/200",
      tags: ["ikea", "bedroom", "tools-required"]
    },
    {
      id: 2,
      title: "Quick TV Stand Setup - No Tools Needed",
      author: "DIYSarah",
      difficulty: "Easy",
      estimatedTime: 15,
      likes: 18,
      views: 89,
      coverImage: "/api/placeholder/300/200",
      tags: ["living-room", "no-tools", "quick-setup"]
    }
  ];

  const recentPosts = [
    {
      id: 1,
      title: "Help identifying this cabinet door handle",
      author: "HomeOwner123",
      type: "question",
      replies: 3,
      timeAgo: "2 hours ago",
      isAnswered: false
    },
    {
      id: 2,
      title: "Pro tip: Use magnetic screwdriver for IKEA assembly",
      author: "ExpertBuilder",
      type: "tip",
      helpful: 15,
      timeAgo: "4 hours ago",
      isExpert: true
    },
    {
      id: 3,
      title: "My finished living room setup with AI-scanned items",
      author: "DesignLover",
      type: "showcase",
      likes: 28,
      timeAgo: "6 hours ago"
    }
  ];

  const topContributors = [
    { name: "BuilderMike", points: 2340, rank: "Expert", badge: "AI Trainer" },
    { name: "DIYSarah", points: 1890, rank: "Expert", badge: "Project Master" },
    { name: "ExpertBuilder", points: 1650, rank: "Contributor", badge: "Helper" }
  ];

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty.toLowerCase()) {
      case "easy": return "bg-green-100 text-green-800";
      case "medium": return "bg-yellow-100 text-yellow-800";
      case "hard": return "bg-red-100 text-red-800";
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
              <Button className="flex items-center gap-2">
                <Plus className="h-4 w-4" />
                Create
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Tabs defaultValue="discover" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4 lg:grid-cols-6">
            <TabsTrigger value="discover">Discover</TabsTrigger>
            <TabsTrigger value="projects">Projects</TabsTrigger>
            <TabsTrigger value="discussions">Discussions</TabsTrigger>
            <TabsTrigger value="ai-training">AI Training</TabsTrigger>
            <TabsTrigger value="leaderboard" className="hidden lg:flex">Leaderboard</TabsTrigger>
            <TabsTrigger value="my-activity" className="hidden lg:flex">My Activity</TabsTrigger>
          </TabsList>

          {/* Discover Tab */}
          <TabsContent value="discover" className="space-y-8">
            {/* Quick Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Card>
                <CardContent className="p-4 text-center">
                  <Wrench className="h-8 w-8 text-blue-600 mx-auto mb-2" />
                  <div className="text-2xl font-bold">342</div>
                  <div className="text-sm text-gray-600">Assembly Guides</div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4 text-center">
                  <MessageSquare className="h-8 w-8 text-green-600 mx-auto mb-2" />
                  <div className="text-2xl font-bold">1,203</div>
                  <div className="text-sm text-gray-600">Community Posts</div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4 text-center">
                  <Users className="h-8 w-8 text-purple-600 mx-auto mb-2" />
                  <div className="text-2xl font-bold">856</div>
                  <div className="text-sm text-gray-600">Active Members</div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4 text-center">
                  <TrendingUp className="h-8 w-8 text-orange-600 mx-auto mb-2" />
                  <div className="text-2xl font-bold">94%</div>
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
                <Link href="/community/projects">
                  <Button variant="outline" size="sm" className="flex items-center gap-2">
                    View All <ChevronRight className="h-4 w-4" />
                  </Button>
                </Link>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {featuredProjects.map((project) => (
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
                        <span>by {project.author}</span>
                      </div>
                      <div className="flex flex-wrap gap-1 mb-3">
                        {project.tags.map((tag) => (
                          <Badge key={tag} variant="secondary" className="text-xs">
                            {tag}
                          </Badge>
                        ))}
                      </div>
                      <div className="flex items-center justify-between text-sm text-gray-600 dark:text-gray-400">
                        <span className="flex items-center gap-1">
                          <Star className="h-4 w-4" /> {project.likes}
                        </span>
                        <span>{project.views} views</span>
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
                <Link href="/community/discussions">
                  <Button variant="outline" size="sm" className="flex items-center gap-2">
                    View All <ChevronRight className="h-4 w-4" />
                  </Button>
                </Link>
              </div>
              <div className="space-y-4">
                {recentPosts.map((post) => (
                  <Card key={post.id}>
                    <CardContent className="p-4">
                      <div className="flex items-start gap-3">
                        <div className="p-2 bg-gray-100 dark:bg-gray-700 rounded-lg">
                          {getPostTypeIcon(post.type)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between">
                            <h3 className="font-medium text-gray-900 dark:text-white line-clamp-1">
                              {post.title}
                            </h3>
                            {post.isAnswered && (
                              <Badge className="bg-green-100 text-green-800 ml-2">
                                Solved
                              </Badge>
                            )}
                          </div>
                          <div className="flex items-center gap-4 mt-1 text-sm text-gray-600 dark:text-gray-400">
                            <span className="flex items-center gap-1">
                              by {post.author}
                              {post.isExpert && (
                                <Award className="h-3 w-3 text-yellow-500" />
                              )}
                            </span>
                            <span>{post.timeAgo}</span>
                            {post.replies && (
                              <span className="flex items-center gap-1">
                                <MessageSquare className="h-3 w-3" />
                                {post.replies} replies
                              </span>
                            )}
                            {post.helpful && (
                              <span className="flex items-center gap-1">
                                <Lightbulb className="h-3 w-3" />
                                {post.helpful} helpful
                              </span>
                            )}
                            {post.likes && (
                              <span className="flex items-center gap-1">
                                <Star className="h-3 w-3" />
                                {post.likes} likes
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          </TabsContent>

          {/* Projects Tab */}
          <TabsContent value="projects">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Wrench className="h-5 w-5" />
                  Assembly Projects
                </CardTitle>
                <CardDescription>
                  Step-by-step guides created by the community
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8 text-gray-500">
                  <Camera className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                  <p>Project gallery coming soon!</p>
                  <p className="text-sm mt-2">Share your assembly experiences with photos and tips.</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Discussions Tab */}
          <TabsContent value="discussions">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MessageSquare className="h-5 w-5" />
                  Community Discussions
                </CardTitle>
                <CardDescription>
                  Ask questions, share tips, and help others
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8 text-gray-500">
                  <MessageSquare className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                  <p>Discussion forum coming soon!</p>
                  <p className="text-sm mt-2">Connect with other builders and share your knowledge.</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* AI Training Tab */}
          <TabsContent value="ai-training">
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
              <CardContent>
                <div className="text-center py-8 text-gray-500">
                  <TrendingUp className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                  <p>AI training interface coming soon!</p>
                  <p className="text-sm mt-2">Correct AI identifications to help everyone get better results.</p>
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
                <div className="space-y-4">
                  {topContributors.map((contributor, index) => (
                    <div key={contributor.name} className="flex items-center gap-4 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                      <div className="text-2xl font-bold text-gray-500">#{index + 1}</div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <h3 className="font-semibold">{contributor.name}</h3>
                          <Badge variant="secondary">{contributor.rank}</Badge>
                          <Badge className="bg-yellow-100 text-yellow-800">{contributor.badge}</Badge>
                        </div>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          {contributor.points.toLocaleString()} points
                        </p>
                      </div>
                      {index === 0 && <Award className="h-6 w-6 text-yellow-500" />}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* My Activity Tab */}
          <TabsContent value="my-activity">
            <Card>
              <CardHeader>
                <CardTitle>My Community Activity</CardTitle>
                <CardDescription>
                  Your contributions, achievements, and progress
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8 text-gray-500">
                  <Users className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                  <p>Activity dashboard coming soon!</p>
                  <p className="text-sm mt-2">Track your community contributions and achievements.</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}