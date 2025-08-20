import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Separator } from '@/components/ui/separator';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { TrendingUp, DollarSign, Building2, Users, FileText, Calendar, Eye, UserCog } from 'lucide-react';
import UserManagementDashboard from './user-management-dashboard';
import { useAuth } from '@/hooks/useAuth';

interface BusinessManagementDashboardProps {
  isOpen: boolean;
  onClose: () => void;
}

export function BusinessManagementDashboard({ isOpen, onClose }: BusinessManagementDashboardProps) {
  const [activeTab, setActiveTab] = useState<"sponsorship" | "partnerships" | "affiliates" | "users">("sponsorship");
  const [showUserManagement, setShowUserManagement] = useState(false);
  const { user } = useAuth();

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto p-0">
        <DialogHeader className="p-6 pb-0">
          <DialogTitle className="flex items-center space-x-2">
            <Building2 className="w-5 h-5 text-blue-600" />
            <span>Business Management Dashboard</span>
            <Badge variant="secondary" className="ml-2 bg-purple-100 text-purple-700">
              Super Admin Only
            </Badge>
          </DialogTitle>
          <DialogDescription>
            Comprehensive business management interface for super administrators to manage sponsorships, partnerships, and affiliate programs
          </DialogDescription>
        </DialogHeader>

        <div className="px-6 pb-6">
          <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as "sponsorship" | "partnerships" | "affiliates" | "users")} className="w-full">
            <TabsList className="grid w-full grid-cols-4 mb-6 bg-gray-100 p-1 rounded-lg">
              <TabsTrigger value="sponsorship" className="flex items-center space-x-2 data-[state=active]:bg-white data-[state=active]:shadow-sm">
                <TrendingUp className="w-4 h-4" />
                <span className="hidden sm:inline">Sponsorship</span>
                <span className="sm:hidden">Sponsors</span>
              </TabsTrigger>
              <TabsTrigger value="partnerships" className="flex items-center space-x-2 data-[state=active]:bg-white data-[state=active]:shadow-sm">
                <Building2 className="w-4 h-4" />
                <span className="hidden sm:inline">Partnerships</span>
                <span className="sm:hidden">Partners</span>
              </TabsTrigger>
              <TabsTrigger value="affiliates" className="flex items-center space-x-2 data-[state=active]:bg-white data-[state=active]:shadow-sm">
                <DollarSign className="w-4 h-4" />
                <span className="hidden sm:inline">Affiliate Programs</span>
                <span className="sm:hidden">Affiliates</span>
              </TabsTrigger>
              <TabsTrigger value="users" className="flex items-center space-x-2 data-[state=active]:bg-white data-[state=active]:shadow-sm">
                <UserCog className="w-4 h-4" />
                <span className="hidden sm:inline">User Management</span>
                <span className="sm:hidden">Users</span>
              </TabsTrigger>
            </TabsList>

            <TabsContent value="sponsorship" className="space-y-4">
              <div className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                      <TrendingUp className="w-5 h-5 text-green-600" />
                      <span>Sponsorship Management</span>
                    </CardTitle>
                    <CardDescription>
                      Manage sponsored content, campaigns, and advertiser relationships
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <Card>
                        <CardContent className="p-4 text-center">
                          <DollarSign className="w-8 h-8 mx-auto mb-2 text-green-600" />
                          <div className="text-2xl font-bold">$0</div>
                          <div className="text-sm text-gray-500">Monthly Revenue</div>
                        </CardContent>
                      </Card>
                      <Card>
                        <CardContent className="p-4 text-center">
                          <Eye className="w-8 h-8 mx-auto mb-2 text-blue-600" />
                          <div className="text-2xl font-bold">0</div>
                          <div className="text-sm text-gray-500">Active Campaigns</div>
                        </CardContent>
                      </Card>
                      <Card>
                        <CardContent className="p-4 text-center">
                          <Users className="w-8 h-8 mx-auto mb-2 text-purple-600" />
                          <div className="text-2xl font-bold">0</div>
                          <div className="text-sm text-gray-500">Active Sponsors</div>
                        </CardContent>
                      </Card>
                    </div>
                    <div className="text-center py-8 text-gray-500">
                      <TrendingUp className="w-12 h-12 mx-auto mb-2 text-gray-300" />
                      <p>No sponsored content configured</p>
                      <p className="text-sm">Sponsor management features available for super admins</p>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="partnerships" className="space-y-4">
              <div className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                      <Building2 className="w-5 h-5 text-blue-600" />
                      <span>Partnership Management</span>
                    </CardTitle>
                    <CardDescription>
                      Manage manufacturer partnerships, applications, and documentation
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <Card className="border-blue-200 bg-blue-50 dark:bg-blue-900/20">
                        <CardContent className="p-4 text-center">
                          <Users className="w-8 h-8 mx-auto mb-2 text-blue-600" />
                          <div className="text-2xl font-bold text-blue-700">0</div>
                          <div className="text-sm text-blue-600">Active Partners</div>
                        </CardContent>
                      </Card>
                      <Card className="border-orange-200 bg-orange-50 dark:bg-orange-900/20">
                        <CardContent className="p-4 text-center">
                          <FileText className="w-8 h-8 mx-auto mb-2 text-orange-600" />
                          <div className="text-2xl font-bold text-orange-700">0</div>
                          <div className="text-sm text-orange-600">Pending Applications</div>
                        </CardContent>
                      </Card>
                      <Card className="border-green-200 bg-green-50 dark:bg-green-900/20">
                        <CardContent className="p-4 text-center">
                          <Calendar className="w-8 h-8 mx-auto mb-2 text-green-600" />
                          <div className="text-2xl font-bold text-green-700">0</div>
                          <div className="text-sm text-green-600">Documents Reviewed</div>
                        </CardContent>
                      </Card>
                    </div>

                    <Separator />

                    <div className="text-center py-8 text-gray-500">
                      <Building2 className="w-12 h-12 mx-auto mb-2 text-gray-300" />
                      <p>No partnerships established</p>
                      <p className="text-sm">Contact partnerships@assemblrai.com to explore partnership opportunities</p>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="affiliates" className="space-y-6">
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <DollarSign className="w-5 h-5 text-green-600" />
                      <span>Affiliate Program Management</span>
                    </div>
                    <Badge variant="secondary" className="bg-green-100 text-green-700">
                      Revenue Generation
                    </Badge>
                  </CardTitle>
                  <CardDescription>
                    Manage affiliate partnerships and track commission earnings from product referrals
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Stats Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <Card className="border-green-200 bg-green-50 dark:bg-green-900/20">
                      <CardContent className="p-4 text-center">
                        <DollarSign className="w-8 h-8 mx-auto mb-2 text-green-600" />
                        <div className="text-2xl font-bold text-green-700">$0.00</div>
                        <div className="text-sm text-green-600">Monthly Earnings</div>
                      </CardContent>
                    </Card>
                    <Card className="border-blue-200 bg-blue-50 dark:bg-blue-900/20">
                      <CardContent className="p-4 text-center">
                        <Eye className="w-8 h-8 mx-auto mb-2 text-blue-600" />
                        <div className="text-2xl font-bold text-blue-700">0</div>
                        <div className="text-sm text-blue-600">Total Clicks</div>
                      </CardContent>
                    </Card>
                    <Card className="border-purple-200 bg-purple-50 dark:bg-purple-900/20">
                      <CardContent className="p-4 text-center">
                        <Building2 className="w-8 h-8 mx-auto mb-2 text-purple-600" />
                        <div className="text-2xl font-bold text-purple-700">1</div>
                        <div className="text-sm text-purple-600">Active Programs</div>
                      </CardContent>
                    </Card>
                  </div>

                  <Separator />

                  {/* Active Programs Section */}
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <h3 className="text-lg font-semibold">Active Affiliate Programs</h3>
                      <Button 
                        variant="outline" 
                        size="sm" 
                        className="text-green-600 border-green-200 hover:bg-green-50"
                        onClick={() => {
                          alert('Add New Affiliate Program\n\nCurrently evaluating potential affiliate partnerships.\n\nContact super admin at hello@assemblrai.ca to explore new affiliate opportunities.');
                        }}
                      >
                        <DollarSign className="w-4 h-4 mr-2" />
                        Add Program
                      </Button>
                    </div>
                    
                    <Card className="border-orange-200 bg-gradient-to-r from-orange-50 to-yellow-50 dark:from-orange-900/20 dark:to-yellow-900/20">
                      <CardContent className="p-6">
                        <div className="flex flex-col md:flex-row md:justify-between md:items-start space-y-4 md:space-y-0">
                          <div className="space-y-3 flex-1">
                            <div className="flex items-center space-x-3">
                              <Badge variant="default" className="bg-orange-500 text-white px-3 py-1">
                                Amazon Canada
                              </Badge>
                              <Badge variant="outline" className="border-orange-300 text-orange-700">
                                ID: hvaiapps-20
                              </Badge>
                            </div>
                            <div className="space-y-2">
                              <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                <span className="text-green-600 font-semibold">Up to 10%</span> commission rate • Base URL: amazon.ca
                              </p>
                              <p className="text-xs text-gray-600 dark:text-gray-400">
                                Official Amazon Associates affiliate program for furniture and home goods referrals
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center space-x-3">
                            <Badge variant="outline" className="text-green-600 border-green-300 bg-green-50">
                              ● Active
                            </Badge>
                            <Button 
                              variant="ghost" 
                              size="sm" 
                              className="text-orange-600 hover:bg-orange-100"
                              onClick={() => {
                                alert('Amazon Canada Affiliate Configuration\n\nAffiliate ID: hvaiapps-20\nCommission Rate: Up to 10% (varies by category)\nBase URL: amazon.ca\nStatus: Active\nProgram: Amazon Associates\n\nConfiguration managed through Amazon Associates dashboard.\nContact: hello@assemblrai.ca');
                              }}
                            >
                              Configure
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </div>

                  <Separator />

                  {/* Click Activity Section */}
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold">Recent Click Activity</h3>
                    <Card className="border-dashed border-gray-300">
                      <CardContent className="text-center py-12">
                        <Eye className="w-16 h-16 mx-auto mb-4 text-gray-400" />
                        <p className="text-lg font-medium text-gray-600 mb-2">No click activity yet</p>
                        <p className="text-sm text-gray-500 mb-4">
                          Affiliate link clicks and conversions will appear here
                        </p>
                        <Badge variant="secondary" className="text-xs">
                          Tracking starts when users click product links
                        </Badge>
                      </CardContent>
                    </Card>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="users" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <UserCog className="w-5 h-5 text-blue-600" />
                    <span>User Account Management</span>
                  </CardTitle>
                  <CardDescription>
                    Manage user accounts, roles, and permissions across the platform
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Button
                    onClick={() => setShowUserManagement(true)}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white"
                  >
                    <UserCog className="w-4 h-4 mr-2" />
                    Open User Management Dashboard
                  </Button>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>

          <div className="flex justify-between items-center pt-6 mt-6 border-t">
            <div className="text-sm text-gray-500">
              Business Management • Super Admin Access Required
            </div>
            <Button 
              onClick={onClose}
              variant="outline"
            >
              Close Dashboard
            </Button>
          </div>
        </div>
      </DialogContent>
      
      {/* User Management Dashboard Modal */}
      <UserManagementDashboard 
        isOpen={showUserManagement} 
        onClose={() => setShowUserManagement(false)} 
      />
    </Dialog>
  );
}