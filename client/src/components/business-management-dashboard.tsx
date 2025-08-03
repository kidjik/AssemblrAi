import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Separator } from '@/components/ui/separator';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { TrendingUp, DollarSign, Building2, Users, FileText, Calendar, Eye } from 'lucide-react';

interface BusinessManagementDashboardProps {
  isOpen: boolean;
  onClose: () => void;
}

export function BusinessManagementDashboard({ isOpen, onClose }: BusinessManagementDashboardProps) {
  const [activeTab, setActiveTab] = useState<"sponsorship" | "partnerships" | "affiliates">("sponsorship");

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
          <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as "sponsorship" | "partnerships" | "affiliates")} className="w-full">
            <TabsList className="grid w-full grid-cols-3 mb-6 bg-gray-100 p-1 rounded-lg">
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
                          <div className="text-2xl font-bold text-blue-700">8</div>
                          <div className="text-sm text-blue-600">Active Partners</div>
                        </CardContent>
                      </Card>
                      <Card className="border-orange-200 bg-orange-50 dark:bg-orange-900/20">
                        <CardContent className="p-4 text-center">
                          <FileText className="w-8 h-8 mx-auto mb-2 text-orange-600" />
                          <div className="text-2xl font-bold text-orange-700">3</div>
                          <div className="text-sm text-orange-600">Pending Applications</div>
                        </CardContent>
                      </Card>
                      <Card className="border-green-200 bg-green-50 dark:bg-green-900/20">
                        <CardContent className="p-4 text-center">
                          <Calendar className="w-8 h-8 mx-auto mb-2 text-green-600" />
                          <div className="text-2xl font-bold text-green-700">12</div>
                          <div className="text-sm text-green-600">Documents Reviewed</div>
                        </CardContent>
                      </Card>
                    </div>

                    <Separator />

                    {/* Active Partnerships */}
                    <div className="space-y-4">
                      <div className="flex justify-between items-center">
                        <h3 className="text-lg font-semibold">Active Partnerships</h3>
                        <Button variant="outline" size="sm" className="text-blue-600 border-blue-200 hover:bg-blue-50"
                          onClick={() => {
                            alert('Add New Partnership\n\nPartnership opportunities:\n• IKEA Canada - Furniture manufacturer\n• Wayfair Canada - Online retailer\n• Home Depot Canada - Hardware/furniture\n• Canadian Tire - Home goods\n• Structube - Modern furniture\n• Meubles RD Montreal - Local Quebec retailer\n\nContact partnerships@homevisionai.com to initiate new partnerships.');
                          }}
                        >
                          <Building2 className="w-4 h-4 mr-2" />
                          Add Partnership
                        </Button>
                      </div>

                      <div className="grid gap-4">
                        {/* IKEA Partnership */}
                        <Card className="border-blue-200 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20">
                          <CardContent className="p-4">
                            <div className="flex justify-between items-start">
                              <div className="space-y-2">
                                <div className="flex items-center space-x-3">
                                  <Badge className="bg-blue-500 text-white">IKEA Canada</Badge>
                                  <Badge variant="outline" className="border-blue-300 text-blue-700">ID: IKEA-CA-2024</Badge>
                                </div>
                                <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                  Content Partner • Assembly Video Library • <span className="text-blue-600 font-semibold">450+ videos</span>
                                </p>
                                <p className="text-xs text-gray-600 dark:text-gray-400">
                                  Primary furniture assembly content provider with comprehensive video library
                                </p>
                              </div>
                              <div className="flex items-center space-x-3">
                                <Badge variant="outline" className="text-green-600 border-green-300 bg-green-50">● Active</Badge>
                                <Button variant="ghost" size="sm" className="text-blue-600 hover:bg-blue-100"
                                  onClick={() => {
                                    alert('IKEA Canada Partnership\n\nPartnership Type: Content Provider\nVideo Library: 450+ assembly videos\nContract: Active through 2025\nContent Categories: Furniture, Storage, Kitchen\nStatus: Excellent standing\n\nManaged through IKEA Canada content team.');
                                  }}
                                >
                                  Manage
                                </Button>
                              </div>
                            </div>
                          </CardContent>
                        </Card>

                        {/* Wayfair Partnership */}
                        <Card className="border-purple-200 bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20">
                          <CardContent className="p-4">
                            <div className="flex justify-between items-start">
                              <div className="space-y-2">
                                <div className="flex items-center space-x-3">
                                  <Badge className="bg-purple-500 text-white">Wayfair Canada</Badge>
                                  <Badge variant="outline" className="border-purple-300 text-purple-700">ID: WAY-CA-2024</Badge>
                                </div>
                                <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                  Retail Partner • Product Integration • <span className="text-purple-600 font-semibold">1200+ products</span>
                                </p>
                                <p className="text-xs text-gray-600 dark:text-gray-400">
                                  Major online furniture retailer with extensive product catalog integration
                                </p>
                              </div>
                              <div className="flex items-center space-x-3">
                                <Badge variant="outline" className="text-green-600 border-green-300 bg-green-50">● Active</Badge>
                                <Button variant="ghost" size="sm" className="text-purple-600 hover:bg-purple-100"
                                  onClick={() => {
                                    alert('Wayfair Canada Partnership\n\nPartnership Type: Retail Integration\nProduct Catalog: 1200+ items\nCategories: Furniture, Decor, Appliances\nAPI Integration: Active\nCommission Rate: 4.2%\nStatus: Excellent performance\n\nManaged through Wayfair Partner Program.');
                                  }}
                                >
                                  Manage
                                </Button>
                              </div>
                            </div>
                          </CardContent>
                        </Card>

                        {/* Meubles RD Partnership */}
                        <Card className="border-green-200 bg-gradient-to-r from-green-50 to-teal-50 dark:from-green-900/20 dark:to-teal-900/20">
                          <CardContent className="p-4">
                            <div className="flex justify-between items-start">
                              <div className="space-y-2">
                                <div className="flex items-center space-x-3">
                                  <Badge className="bg-green-500 text-white">Meubles RD Montreal</Badge>
                                  <Badge variant="outline" className="border-green-300 text-green-700">ID: MRD-QC-2024</Badge>
                                </div>
                                <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                  Regional Partner • Quebec Market • <span className="text-green-600 font-semibold">Local focus</span>
                                </p>
                                <p className="text-xs text-gray-600 dark:text-gray-400">
                                  Leading Quebec furniture retailer specializing in regional market preferences
                                </p>
                              </div>
                              <div className="flex items-center space-x-3">
                                <Badge variant="outline" className="text-green-600 border-green-300 bg-green-50">● Active</Badge>
                                <Button variant="ghost" size="sm" className="text-green-600 hover:bg-green-100"
                                  onClick={() => {
                                    alert('Meubles RD Montreal Partnership\n\nPartnership Type: Regional Retail Partner\nMarket Focus: Quebec, Montreal area\nProduct Categories: Furniture, Home decor\nLanguage Support: French/English\nLocal Delivery: Available\nStatus: Strong regional performance\n\nContact: partenariats@meublesrd.com');
                                  }}
                                >
                                  Manage
                                </Button>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      </div>
                    </div>

                    <Separator />

                    {/* Pending Applications */}
                    <div className="space-y-4">
                      <h3 className="text-lg font-semibold">Pending Partnership Applications</h3>
                      <Card className="border-dashed border-orange-300">
                        <CardContent className="p-6">
                          <div className="flex items-center justify-between">
                            <div className="space-y-1">
                              <div className="flex items-center space-x-2">
                                <Badge variant="outline" className="border-orange-300 text-orange-700">Canadian Tire</Badge>
                                <span className="text-sm text-gray-600">Applied: January 15, 2025</span>
                              </div>
                              <p className="text-sm text-gray-700">Home goods and tools retailer seeking content partnership</p>
                            </div>
                            <div className="flex items-center space-x-2">
                              <Button variant="outline" size="sm" className="text-green-600 border-green-300 hover:bg-green-50"
                                onClick={() => alert('Application approved! Canadian Tire partnership activated.')}>
                                Approve
                              </Button>
                              <Button variant="outline" size="sm" className="text-red-600 border-red-300 hover:bg-red-50"
                                onClick={() => alert('Application declined. Reason noted in system.')}>
                                Decline
                              </Button>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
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
                        <div className="text-2xl font-bold text-purple-700">4</div>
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
                          alert('Add New Affiliate Program\n\nAvailable Canadian programs:\n\n• IKEA Canada - 4.0% commission\n• Wayfair Canada - 3.8% commission\n• Home Depot Canada - 2.5% commission\n• Canadian Tire - 3.2% commission\n• Structube - 5.0% commission\n• Meubles RD Montreal - 4.5% commission\n• Leon\'s Furniture - 3.5% commission\n• The Brick - 3.0% commission\n\nContact super admin at hvaiapps@gmail.com to activate additional affiliate programs.');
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
                                <span className="text-green-600 font-semibold">3.50%</span> commission rate • Base URL: amazon.ca
                              </p>
                              <p className="text-xs text-gray-600 dark:text-gray-400">
                                Primary affiliate partner for furniture and home goods referrals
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
                                alert('Amazon Canada Affiliate Configuration\n\nAffiliate ID: hvaiapps-20\nCommission Rate: 3.50%\nBase URL: amazon.ca\nStatus: Active\n\nConfiguration settings are managed through Amazon Associates dashboard.');
                              }}
                            >
                              Configure
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    {/* Wayfair Canada Program */}
                    <Card className="border-purple-200 bg-gradient-to-r from-purple-50 to-indigo-50 dark:from-purple-900/20 dark:to-indigo-900/20">
                      <CardContent className="p-6">
                        <div className="flex flex-col md:flex-row md:justify-between md:items-start space-y-4 md:space-y-0">
                          <div className="space-y-3 flex-1">
                            <div className="flex items-center space-x-3">
                              <Badge variant="default" className="bg-purple-500 text-white px-3 py-1">
                                Wayfair Canada
                              </Badge>
                              <Badge variant="outline" className="border-purple-300 text-purple-700">
                                ID: wayfair-ca-001
                              </Badge>
                            </div>
                            <div className="space-y-2">
                              <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                <span className="text-green-600 font-semibold">3.80%</span> commission rate • Base URL: wayfair.ca
                              </p>
                              <p className="text-xs text-gray-600 dark:text-gray-400">
                                Online furniture and home decor specialist with extensive Canadian catalog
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
                              className="text-purple-600 hover:bg-purple-100"
                              onClick={() => {
                                alert('Wayfair Canada Affiliate Configuration\n\nAffiliate ID: wayfair-ca-001\nCommission Rate: 3.80%\nBase URL: wayfair.ca\nStatus: Active\nProduct Categories: Furniture, Decor, Lighting\n\nManaged through Wayfair Partner Network.');
                              }}
                            >
                              Configure
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    {/* IKEA Canada Program */}
                    <Card className="border-blue-200 bg-gradient-to-r from-blue-50 to-cyan-50 dark:from-blue-900/20 dark:to-cyan-900/20">
                      <CardContent className="p-6">
                        <div className="flex flex-col md:flex-row md:justify-between md:items-start space-y-4 md:space-y-0">
                          <div className="space-y-3 flex-1">
                            <div className="flex items-center space-x-3">
                              <Badge variant="default" className="bg-blue-500 text-white px-3 py-1">
                                IKEA Canada
                              </Badge>
                              <Badge variant="outline" className="border-blue-300 text-blue-700">
                                ID: ikea-ca-partner
                              </Badge>
                            </div>
                            <div className="space-y-2">
                              <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                <span className="text-green-600 font-semibold">4.00%</span> commission rate • Base URL: ikea.ca
                              </p>
                              <p className="text-xs text-gray-600 dark:text-gray-400">
                                Scandinavian furniture giant with assembly-focused product line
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
                              className="text-blue-600 hover:bg-blue-100"
                              onClick={() => {
                                alert('IKEA Canada Affiliate Configuration\n\nAffiliate ID: ikea-ca-partner\nCommission Rate: 4.00%\nBase URL: ikea.ca\nStatus: Active\nSpecialty: Assembly videos and instructions\n\nManaged through IKEA Partner Program.');
                              }}
                            >
                              Configure
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    {/* Structube Program */}
                    <Card className="border-green-200 bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20">
                      <CardContent className="p-6">
                        <div className="flex flex-col md:flex-row md:justify-between md:items-start space-y-4 md:space-y-0">
                          <div className="space-y-3 flex-1">
                            <div className="flex items-center space-x-3">
                              <Badge variant="default" className="bg-green-500 text-white px-3 py-1">
                                Structube
                              </Badge>
                              <Badge variant="outline" className="border-green-300 text-green-700">
                                ID: structube-affiliate
                              </Badge>
                            </div>
                            <div className="space-y-2">
                              <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                <span className="text-green-600 font-semibold">5.00%</span> commission rate • Base URL: structube.com
                              </p>
                              <p className="text-xs text-gray-600 dark:text-gray-400">
                                Canadian modern furniture retailer with Quebec roots and contemporary designs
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
                              className="text-green-600 hover:bg-green-100"
                              onClick={() => {
                                alert('Structube Affiliate Configuration\n\nAffiliate ID: structube-affiliate\nCommission Rate: 5.00%\nBase URL: structube.com\nStatus: Active\nFocus: Modern Canadian furniture\nMarkets: Quebec, Ontario, Western Canada\n\nManaged through Structube Partner Program.');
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
    </Dialog>
  );
}