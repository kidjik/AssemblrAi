import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { 
  Building2, 
  FileText, 
  CheckCircle, 
  Clock, 
  AlertCircle, 
  Users, 
  TrendingUp,
  Upload,
  Eye,
  Edit3,
  Plus,
  Shield,
  Lock,
  X
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import type { ManufacturerPartner, PartnershipApplication, PartnershipDocument } from "@shared/schema";

interface PartnershipDashboardProps {
  isOpen: boolean;
  onClose: () => void;
}

export function PartnershipDashboard({ isOpen, onClose }: PartnershipDashboardProps) {
  const [activeTab, setActiveTab] = useState("overview");
  const { isAuthenticated, isLoading, user } = useAuth();
  const { toast } = useToast();

  // Simple authentication check
  const userRole = (user as any)?.role;
  if (!isAuthenticated || !['admin', 'manufacturer', 'sponsor'].includes(userRole)) {
    return (
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Lock className="w-5 h-5 text-red-600" />
              Authentication Required
            </DialogTitle>
            <DialogDescription>
              Access restricted to admin, manufacturer, and sponsor accounts.
            </DialogDescription>
          </DialogHeader>
          <div className="text-center py-6">
            <Shield className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Access Restricted</h3>
            <p className="text-gray-600 mb-6">
              This Partnership Dashboard is only available to administrators, manufacturers, and sponsors.
            </p>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent 
        className="w-[95vw] max-w-none sm:max-w-[90vw] md:max-w-4xl lg:max-w-5xl h-[90vh] max-h-[90vh] overflow-hidden flex flex-col p-0"
        style={{ 
          maxWidth: 'min(95vw, 1200px)',
          maxHeight: 'min(90vh, 800px)'
        }}
      >
        <DialogHeader className="px-4 sm:px-6 py-3 sm:py-4 border-b flex-shrink-0">
          <DialogTitle className="flex items-center gap-2 text-base sm:text-lg font-semibold">
            <Building2 className="w-4 h-4 sm:w-5 sm:h-5 text-blue-600" />
            <span className="hidden sm:inline">Retailer Partnership Dashboard</span>
            <span className="sm:hidden">Partnership</span>
            <Badge variant="outline" className="ml-auto text-xs">
              {(user as any)?.role || 'user'} - {(user as any)?.firstName || (user as any)?.email || 'User'}
            </Badge>
          </DialogTitle>
          <DialogDescription className="text-xs sm:text-sm text-gray-600">
            <span className="hidden sm:inline">Manage manufacturer partnerships, applications, and document verification processes.</span>
            <span className="sm:hidden">Manage partnerships & applications</span>
          </DialogDescription>
        </DialogHeader>
        
        <div className="flex-1 overflow-y-auto px-3 sm:px-6 py-3 sm:py-4">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid w-full grid-cols-4 gap-0.5 sm:gap-1 mb-4 sm:mb-6 p-0.5 sm:p-1 bg-gray-100 rounded-lg">
              <TabsTrigger 
                value="overview" 
                className="text-xs sm:text-sm font-medium px-1 sm:px-4 py-1.5 sm:py-3 data-[state=active]:bg-white data-[state=active]:shadow-sm"
              >
                <span className="hidden sm:inline">Overview</span>
                <span className="sm:hidden">Home</span>
              </TabsTrigger>
              <TabsTrigger 
                value="partners" 
                className="text-xs sm:text-sm font-medium px-1 sm:px-4 py-1.5 sm:py-3 data-[state=active]:bg-white data-[state=active]:shadow-sm"
              >
                Partners
              </TabsTrigger>
              <TabsTrigger 
                value="applications" 
                className="text-xs sm:text-sm font-medium px-1 sm:px-4 py-1.5 sm:py-3 data-[state=active]:bg-white data-[state=active]:shadow-sm"
              >
                <span className="hidden sm:inline">Applications</span>
                <span className="sm:hidden">Apps</span>
              </TabsTrigger>
              <TabsTrigger 
                value="documents" 
                className="text-xs sm:text-sm font-medium px-1 sm:px-4 py-1.5 sm:py-3 data-[state=active]:bg-white data-[state=active]:shadow-sm"
              >
                <span className="hidden sm:inline">Documents</span>
                <span className="sm:hidden">Docs</span>
              </TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="space-y-6">
              <div className="text-center py-8">
                <Building2 className="w-16 h-16 text-blue-600 mx-auto mb-4" />
                <h3 className="text-xl font-semibold mb-2">Partnership Dashboard</h3>
                <p className="text-gray-600 mb-4">
                  Welcome to the Partnership Management System. Use the tabs above to manage partners, applications, and documents.
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6">
                  <Card>
                    <CardContent className="p-4 text-center">
                      <Users className="w-8 h-8 text-blue-600 mx-auto mb-2" />
                      <div className="text-2xl font-bold">0</div>
                      <div className="text-sm text-gray-600">Total Partners</div>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="p-4 text-center">
                      <CheckCircle className="w-8 h-8 text-green-600 mx-auto mb-2" />
                      <div className="text-2xl font-bold">0</div>
                      <div className="text-sm text-gray-600">Active</div>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="p-4 text-center">
                      <Clock className="w-8 h-8 text-yellow-600 mx-auto mb-2" />
                      <div className="text-2xl font-bold">0</div>
                      <div className="text-sm text-gray-600">Pending</div>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="p-4 text-center">
                      <FileText className="w-8 h-8 text-purple-600 mx-auto mb-2" />
                      <div className="text-2xl font-bold">0</div>
                      <div className="text-sm text-gray-600">Applications</div>
                    </CardContent>
                  </Card>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="partners" className="space-y-4">
              <div className="text-center py-8">
                <Users className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No Partners Yet</h3>
                <p className="text-gray-600 mb-6">
                  Start by registering new manufacturer partners to build your network.
                </p>
                <Button>
                  <Plus className="w-4 h-4 mr-2" />
                  Add Partner
                </Button>
              </div>
            </TabsContent>

            <TabsContent value="applications" className="space-y-4">
              <div className="text-center py-8">
                <FileText className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No Applications</h3>
                <p className="text-gray-600 mb-6">
                  Partnership applications will appear here for review and approval.
                </p>
                <Button>
                  <Plus className="w-4 h-4 mr-2" />
                  New Application
                </Button>
              </div>
            </TabsContent>

            <TabsContent value="documents" className="space-y-4">
              <div className="text-center py-8">
                <Upload className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No Documents</h3>
                <p className="text-gray-600 mb-6">
                  Partnership documents and verification files will be displayed here.
                </p>
                <Button>
                  <Upload className="w-4 h-4 mr-2" />
                  Upload Document
                </Button>
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default PartnershipDashboard;