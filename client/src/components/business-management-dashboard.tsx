import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Separator } from '@/components/ui/separator';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { TrendingUp, DollarSign, Building2, Users, FileText, Calendar, Eye } from 'lucide-react';

interface BusinessManagementDashboardProps {
  isOpen: boolean;
  onClose: () => void;
}

export function BusinessManagementDashboard({ isOpen, onClose }: BusinessManagementDashboardProps) {
  const [activeTab, setActiveTab] = useState<"sponsorship" | "partnerships">("sponsorship");

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-2">
            <Building2 className="w-5 h-5 text-blue-600" />
            <span>Business Management Dashboard</span>
            <Badge variant="secondary" className="ml-2 bg-purple-100 text-purple-700">
              Super Admin Only
            </Badge>
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as "sponsorship" | "partnerships")}>
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="sponsorship" className="flex items-center space-x-2">
                <TrendingUp className="w-4 h-4" />
                <span>Sponsorship Management</span>
              </TabsTrigger>
              <TabsTrigger value="partnerships" className="flex items-center space-x-2">
                <Building2 className="w-4 h-4" />
                <span>Partnership Management</span>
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
                      <Card>
                        <CardContent className="p-4 text-center">
                          <Users className="w-8 h-8 mx-auto mb-2 text-blue-600" />
                          <div className="text-2xl font-bold">0</div>
                          <div className="text-sm text-gray-500">Active Partners</div>
                        </CardContent>
                      </Card>
                      <Card>
                        <CardContent className="p-4 text-center">
                          <FileText className="w-8 h-8 mx-auto mb-2 text-orange-600" />
                          <div className="text-2xl font-bold">0</div>
                          <div className="text-sm text-gray-500">Pending Applications</div>
                        </CardContent>
                      </Card>
                      <Card>
                        <CardContent className="p-4 text-center">
                          <Calendar className="w-8 h-8 mx-auto mb-2 text-green-600" />
                          <div className="text-2xl font-bold">0</div>
                          <div className="text-sm text-gray-500">Documents Reviewed</div>
                        </CardContent>
                      </Card>
                    </div>
                    <div className="text-center py-8 text-gray-500">
                      <Building2 className="w-12 h-12 mx-auto mb-2 text-gray-300" />
                      <p>No partnerships configured</p>
                      <p className="text-sm">Partnership management features available for super admins</p>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          </Tabs>

          <div className="flex justify-between items-center pt-4 border-t">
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