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
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogTrigger } from "@/components/ui/dialog";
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

// Form schemas
const partnerRegistrationSchema = z.object({
  companyName: z.string().min(2, "Company name is required"),
  contactName: z.string().min(2, "Contact name is required"),
  contactEmail: z.string().email("Valid email is required"),
  phoneNumber: z.string().optional(),
  website: z.string().url("Valid website URL required").optional().or(z.literal("")),
  description: z.string().min(10, "Description must be at least 10 characters"),
  monthlyVolume: z.number().min(1, "Monthly volume must be at least 1"),
  primaryCategory: z.string().min(1, "Primary category is required"),
});

const applicationSchema = z.object({
  manufacturerId: z.number(),
  retailerName: z.string().min(1, "Retailer is required"),
  productCategories: z.array(z.string()).min(1, "At least one category required"),
  estimatedVolume: z.number().min(1, "Estimated volume required"),
  businessPlan: z.string().min(50, "Business plan must be at least 50 characters"),
});

type PartnerRegistrationForm = z.infer<typeof partnerRegistrationSchema>;
type ApplicationForm = z.infer<typeof applicationSchema>;

const RETAILER_OPTIONS = [
  { value: "ikea", label: "IKEA" },
  { value: "wayfair", label: "Wayfair" },
  { value: "homedepot", label: "Home Depot" },
  { value: "amazon", label: "Amazon" },
  { value: "target", label: "Target" },
];

const CATEGORY_OPTIONS = [
  { value: "kitchen", label: "Kitchen" },
  { value: "living-room", label: "Living Room" },
  { value: "bedroom", label: "Bedroom" },
  { value: "bathroom", label: "Bathroom" },
  { value: "office", label: "Office" },
  { value: "nursery", label: "Nursery" },
  { value: "miscellaneous", label: "Miscellaneous" },
];

const STATUS_COLORS = {
  pending: "bg-yellow-100 text-yellow-800",
  approved: "bg-green-100 text-green-800",
  rejected: "bg-red-100 text-red-800",
  active: "bg-blue-100 text-blue-800",
  suspended: "bg-gray-100 text-gray-800",
  "under-review": "bg-orange-100 text-orange-800",
  draft: "bg-gray-100 text-gray-600",
  submitted: "bg-blue-100 text-blue-600",
};

export function PartnershipDashboard({ isOpen, onClose }: PartnershipDashboardProps) {
  const [activeTab, setActiveTab] = useState("overview");
  const [selectedPartner, setSelectedPartner] = useState<ManufacturerPartner | null>(null);
  const [showRegistrationForm, setShowRegistrationForm] = useState(false);
  const [showApplicationForm, setShowApplicationForm] = useState(false);
  const [showLoginForm, setShowLoginForm] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { isAuthenticated, isLoading, user } = useAuth();

  // Queries
  const { data: partners = [], isLoading: partnersLoading, error: partnersError } = useQuery<ManufacturerPartner[]>({
    queryKey: ["/api/manufacturer-partners"],
    enabled: isOpen && isAuthenticated,
    retry: (failureCount, error: any) => {
      // Don't retry on 401 errors - user needs to re-authenticate
      if (error?.message?.includes('401') || error?.status === 401) {
        return false;
      }
      return failureCount < 3;
    },
  });

  const { data: applications = [], isLoading: applicationsLoading, error: applicationsError } = useQuery<PartnershipApplication[]>({
    queryKey: ["/api/partnership-applications"],
    enabled: isOpen && isAuthenticated,
    retry: (failureCount, error: any) => {
      // Don't retry on 401 errors - user needs to re-authenticate
      if (error?.message?.includes('401') || error?.status === 401) {
        return false;
      }
      return failureCount < 3;
    },
  });

  const { data: documents = [] } = useQuery<PartnershipDocument[]>({
    queryKey: ["/api/partnership-documents", selectedPartner?.id],
    enabled: isOpen && selectedPartner?.id !== undefined,
  });

  // Forms
  const registrationForm = useForm<PartnerRegistrationForm>({
    resolver: zodResolver(partnerRegistrationSchema),
    defaultValues: {
      companyName: "",
      contactName: "",
      contactEmail: "",
      phoneNumber: "",
      website: "",
      description: "",
      monthlyVolume: 10,
      primaryCategory: "",
    },
  });

  const applicationForm = useForm<ApplicationForm>({
    resolver: zodResolver(applicationSchema),
    defaultValues: {
      manufacturerId: 0,
      retailerName: "",
      productCategories: [],
      estimatedVolume: 10,
      businessPlan: "",
    },
  });

  // Mutations
  const createPartnerMutation = useMutation({
    mutationFn: async (data: PartnerRegistrationForm) => {
      const response = await fetch("/api/manufacturer-partners", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error('Failed to create partner');
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Partnership application submitted successfully",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/manufacturer-partners"] });
      setShowRegistrationForm(false);
      registrationForm.reset();
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to submit partnership application",
        variant: "destructive",
      });
    },
  });

  const createApplicationMutation = useMutation({
    mutationFn: async (data: ApplicationForm) => {
      const response = await fetch("/api/partnership-applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error('Failed to create application');
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Retailer application submitted successfully",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/partnership-applications"] });
      setShowApplicationForm(false);
      applicationForm.reset();
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to submit retailer application",
        variant: "destructive",
      });
    },
  });

  const updatePartnerMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: Partial<ManufacturerPartner> }) => {
      const response = await fetch(`/api/manufacturer-partners/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error('Failed to update partner');
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Partnership status updated",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/manufacturer-partners"] });
    },
  });

  const onRegistrationSubmit = (data: PartnerRegistrationForm) => {
    createPartnerMutation.mutate(data);
  };

  const onApplicationSubmit = (data: ApplicationForm) => {
    if (selectedPartner) {
      createApplicationMutation.mutate({
        ...data,
        manufacturerId: selectedPartner.id,
      });
    }
  };

  const handleStatusUpdate = (partnerId: number, status: string) => {
    updatePartnerMutation.mutate({
      id: partnerId,
      data: { partnershipStatus: status },
    });
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "approved":
      case "active":
        return <CheckCircle className="w-4 h-4" />;
      case "pending":
      case "under-review":
        return <Clock className="w-4 h-4" />;
      case "rejected":
      case "suspended":
        return <AlertCircle className="w-4 h-4" />;
      default:
        return <Clock className="w-4 h-4" />;
    }
  };

  // Statistics
  const stats = {
    totalPartners: partners.length,
    activePartners: partners.filter(p => p.partnershipStatus === "active").length,
    pendingApplications: partners.filter(p => p.partnershipStatus === "pending").length,
    totalApplications: applications.length,
  };

  if (!isOpen) return null;

  // Loading state
  if (isLoading) {
    return (
      <Dialog open={isOpen} onOpenChange={() => onClose()}>
        <DialogContent className="max-w-md">
          <div className="flex items-center justify-center py-8">
            <div className="text-center">
              <Shield className="w-8 h-8 text-blue-600 mx-auto mb-4" />
              <p className="text-gray-600">Loading...</p>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  // Authentication required
  const userRole = (user as any)?.role;
  if (!isAuthenticated || !['admin', 'manufacturer', 'sponsor'].includes(userRole)) {
    return (
      <Dialog open={isOpen} onOpenChange={() => onClose()}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Lock className="w-5 h-5 text-red-600" />
              Authentication Required
            </DialogTitle>
            <DialogDescription>
              Please log in with an administrator, manufacturer, or sponsor account to access the Partnership Dashboard.
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div className="text-center py-6">
              <Shield className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">Access Restricted</h3>
              <p className="text-gray-600 mb-6">
                This Partnership Dashboard is only available to administrators, manufacturers, and sponsors.
              </p>
              
              <div className="space-y-3">
                <p className="text-sm text-gray-500">Demo accounts available:</p>
                <div className="grid grid-cols-1 gap-2 text-xs">
                  <div className="bg-gray-50 p-2 rounded">
                    <strong>Admin:</strong> admin@example.com / admin123!
                  </div>
                  <div className="bg-gray-50 p-2 rounded">
                    <strong>Manufacturer:</strong> manufacturer@ikea.com / ikea123!
                  </div>
                  <div className="bg-gray-50 p-2 rounded">
                    <strong>Sponsor:</strong> sponsor@wayfair.com / wayfair123!
                  </div>
                </div>
              </div>
            </div>
            
            <div className="flex gap-3">
              <Button 
                onClick={() => window.location.href = '/api/login'} 
                className="flex-1"
              >
                Sign In with Replit
              </Button>
              <Button 
                variant="outline" 
                onClick={onClose}
                className="flex-1"
              >
                Close
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={isOpen} onOpenChange={() => onClose()}>
      <DialogContent className="w-[96vw] max-w-[96vw] sm:max-w-[90vw] md:max-w-4xl lg:max-w-5xl h-[85vh] max-h-[85vh] overflow-y-auto p-0"
        style={{ 
          position: 'fixed',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          margin: 0
        }}>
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

            <TabsContent value="overview" className="space-y-6 mt-0">
              {/* Statistics Cards */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Total Partners</p>
                      <p className="text-2xl font-bold">{stats.totalPartners}</p>
                    </div>
                    <Users className="w-8 h-8 text-blue-600" />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Active Partners</p>
                      <p className="text-2xl font-bold text-green-600">{stats.activePartners}</p>
                    </div>
                    <CheckCircle className="w-8 h-8 text-green-600" />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Pending</p>
                      <p className="text-2xl font-bold text-yellow-600">{stats.pendingApplications}</p>
                    </div>
                    <Clock className="w-8 h-8 text-yellow-600" />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Applications</p>
                      <p className="text-2xl font-bold">{stats.totalApplications}</p>
                    </div>
                    <FileText className="w-8 h-8 text-purple-600" />
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Button
                    onClick={() => setShowRegistrationForm(true)}
                    className="justify-start h-auto p-4"
                    variant="outline"
                  >
                    <div className="text-left">
                      <div className="flex items-center gap-2 mb-1">
                        <Plus className="w-4 h-4" />
                        Register New Manufacturer
                      </div>
                      <p className="text-sm text-gray-600">Submit a new partnership application</p>
                    </div>
                  </Button>

                  <Button
                    onClick={() => setActiveTab("applications")}
                    className="justify-start h-auto p-4"
                    variant="outline"
                  >
                    <div className="text-left">
                      <div className="flex items-center gap-2 mb-1">
                        <TrendingUp className="w-4 h-4" />
                        View Applications
                      </div>
                      <p className="text-sm text-gray-600">Review retailer partnership applications</p>
                    </div>
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Recent Activity */}
            <Card>
              <CardHeader>
                <CardTitle>Recent Partners</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {partners.slice(0, 5).map((partner) => (
                    <div key={partner.id} className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                          <Building2 className="w-5 h-5 text-blue-600" />
                        </div>
                        <div>
                          <p className="font-medium">{partner.companyName}</p>
                          <p className="text-sm text-gray-600">{partner.contactEmail}</p>
                        </div>
                      </div>
                      <Badge className={`${STATUS_COLORS[partner.partnershipStatus as keyof typeof STATUS_COLORS]} flex items-center gap-1`}>
                        {getStatusIcon(partner.partnershipStatus)}
                        {partner.partnershipStatus}
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
            </TabsContent>

            <TabsContent value="partners" className="space-y-6 mt-0">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold">Manufacturer Partners</h3>
              <Button onClick={() => setShowRegistrationForm(true)}>
                <Plus className="w-4 h-4 mr-2" />
                New Partner
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {partners.map((partner) => (
                <Card key={partner.id} className="cursor-pointer hover:shadow-md transition-shadow">
                  <CardContent className="p-4">
                    <div className="space-y-3">
                      <div className="flex items-start justify-between">
                        <div>
                          <h4 className="font-semibold">{partner.companyName}</h4>
                          <p className="text-sm text-gray-600">{partner.contactName}</p>
                        </div>
                        <Badge className={`${STATUS_COLORS[partner.partnershipStatus as keyof typeof STATUS_COLORS]} flex items-center gap-1`}>
                          {getStatusIcon(partner.partnershipStatus)}
                          {partner.partnershipStatus}
                        </Badge>
                      </div>

                      <div className="space-y-2">
                        <p className="text-sm"><strong>Email:</strong> {partner.contactEmail}</p>
                        <p className="text-sm"><strong>Category:</strong> {partner.primaryCategory}</p>
                        <p className="text-sm"><strong>Monthly Volume:</strong> {partner.monthlyVolume} products</p>
                        <p className="text-sm"><strong>Tier:</strong> {partner.partnershipTier}</p>
                      </div>

                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setSelectedPartner(partner)}
                        >
                          <Eye className="w-3 h-3 mr-1" />
                          View
                        </Button>

                        {partner.partnershipStatus === "pending" && (
                          <>
                            <Button
                              size="sm"
                              onClick={() => handleStatusUpdate(partner.id, "approved")}
                              className="bg-green-600 hover:bg-green-700"
                            >
                              Approve
                            </Button>
                            <Button
                              size="sm"
                              variant="destructive"
                              onClick={() => handleStatusUpdate(partner.id, "rejected")}
                            >
                              Reject
                            </Button>
                          </>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
              </div>
            </TabsContent>

            <TabsContent value="applications" className="space-y-6 mt-0">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold">Retailer Applications</h3>
              {selectedPartner && (
                <Button onClick={() => setShowApplicationForm(true)}>
                  <Plus className="w-4 h-4 mr-2" />
                  New Application
                </Button>
              )}
            </div>

            <div className="space-y-4">
              {applicationsLoading ? (
                <Card>
                  <CardContent className="p-8 text-center">
                    <div className="animate-pulse space-y-4">
                      <div className="h-4 bg-gray-200 rounded w-3/4 mx-auto"></div>
                      <div className="h-4 bg-gray-200 rounded w-1/2 mx-auto"></div>
                    </div>
                    <p className="text-gray-600 mt-4">Loading applications...</p>
                  </CardContent>
                </Card>
              ) : applicationsError ? (
                <Card>
                  <CardContent className="p-8 text-center">
                    <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">Unable to Load Applications</h3>
                    <p className="text-gray-600 mb-4">
                      There was an error loading partnership applications. This might be due to authentication issues.
                    </p>
                    <Button 
                      onClick={() => window.location.href = '/api/login'}
                      className="mr-2"
                    >
                      Re-authenticate
                    </Button>
                    <Button 
                      variant="outline"
                      onClick={() => queryClient.invalidateQueries({ queryKey: ["/api/partnership-applications"] })}
                    >
                      Retry
                    </Button>
                  </CardContent>
                </Card>
              ) : applications.length === 0 ? (
                <Card>
                  <CardContent className="p-8 text-center">
                    <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No Applications Yet</h3>
                    <p className="text-gray-600 mb-6">
                      No retailer partnership applications have been submitted yet.
                    </p>
                    {selectedPartner && (
                      <Button onClick={() => setShowApplicationForm(true)}>
                        <Plus className="w-4 h-4 mr-2" />
                        Submit First Application
                      </Button>
                    )}
                  </CardContent>
                </Card>
              ) : (
                applications.map((application) => {
                  const partner = partners.find(p => p.id === application.manufacturerId);
                  return (
                    <Card key={application.id}>
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between mb-4">
                          <div>
                            <h4 className="font-semibold">{partner?.companyName} → {application.retailerName}</h4>
                            <p className="text-sm text-gray-600">Volume: {application.estimatedVolume} products/month</p>
                          </div>
                          <Badge className={`${STATUS_COLORS[application.applicationStatus as keyof typeof STATUS_COLORS]} flex items-center gap-1`}>
                            {getStatusIcon(application.applicationStatus)}
                            {application.applicationStatus}
                          </Badge>
                        </div>

                        <div className="space-y-2">
                          <p className="text-sm"><strong>Categories:</strong> {application.productCategories?.join(", ")}</p>
                          <p className="text-sm"><strong>Business Plan:</strong> {application.businessPlan}</p>
                          {application.submissionDate && (
                            <p className="text-sm"><strong>Submitted:</strong> {new Date(application.submissionDate).toLocaleDateString()}</p>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  );
                })
              )}
              </div>
            </TabsContent>

            <TabsContent value="documents" className="space-y-6 mt-0">
              <h3 className="text-lg font-semibold">Partnership Documents</h3>
            
            {!selectedPartner ? (
              <Card>
                <CardContent className="p-8 text-center">
                  <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600">Select a partner from the Partners tab to view their documents.</p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="font-semibold">Documents for {selectedPartner.companyName}</h4>
                  <Button>
                    <Upload className="w-4 h-4 mr-2" />
                    Upload Document
                  </Button>
                </div>

                <div className="space-y-3">
                  {documents.map((document) => (
                    <Card key={document.id}>
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                          <div>
                            <h5 className="font-medium">{document.fileName}</h5>
                            <p className="text-sm text-gray-600">{document.documentType}</p>
                            <p className="text-xs text-gray-500">
                              Uploaded: {document.uploadDate ? new Date(document.uploadDate).toLocaleDateString() : 'N/A'}
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge className={`${STATUS_COLORS[document.verificationStatus as keyof typeof STATUS_COLORS]}`}>
                              {document.verificationStatus}
                            </Badge>
                            <Button size="sm" variant="outline">
                              <Eye className="w-3 h-3 mr-1" />
                              View
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            )}
            </TabsContent>
          </Tabs>

        {/* Registration Form Dialog */}
        <Dialog open={showRegistrationForm} onOpenChange={setShowRegistrationForm}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Register New Manufacturer Partner</DialogTitle>
            </DialogHeader>

            <form onSubmit={registrationForm.handleSubmit(onRegistrationSubmit)} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="companyName">Company Name</Label>
                  <Input
                    id="companyName"
                    {...registrationForm.register("companyName")}
                    placeholder="Acme Furniture Co."
                  />
                  {registrationForm.formState.errors.companyName && (
                    <p className="text-sm text-red-600">{registrationForm.formState.errors.companyName.message}</p>
                  )}
                </div>

                <div>
                  <Label htmlFor="contactName">Contact Name</Label>
                  <Input
                    id="contactName"
                    {...registrationForm.register("contactName")}
                    placeholder="John Smith"
                  />
                  {registrationForm.formState.errors.contactName && (
                    <p className="text-sm text-red-600">{registrationForm.formState.errors.contactName.message}</p>
                  )}
                </div>

                <div>
                  <Label htmlFor="contactEmail">Contact Email</Label>
                  <Input
                    id="contactEmail"
                    type="email"
                    {...registrationForm.register("contactEmail")}
                    placeholder="john@acmefurniture.com"
                  />
                  {registrationForm.formState.errors.contactEmail && (
                    <p className="text-sm text-red-600">{registrationForm.formState.errors.contactEmail.message}</p>
                  )}
                </div>

                <div>
                  <Label htmlFor="phoneNumber">Phone Number</Label>
                  <Input
                    id="phoneNumber"
                    {...registrationForm.register("phoneNumber")}
                    placeholder="+1 (555) 123-4567"
                  />
                </div>

                <div>
                  <Label htmlFor="website">Website</Label>
                  <Input
                    id="website"
                    {...registrationForm.register("website")}
                    placeholder="https://acmefurniture.com"
                  />
                  {registrationForm.formState.errors.website && (
                    <p className="text-sm text-red-600">{registrationForm.formState.errors.website.message}</p>
                  )}
                </div>

                <div>
                  <Label htmlFor="primaryCategory">Primary Category</Label>
                  <Select onValueChange={(value) => registrationForm.setValue("primaryCategory", value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      {CATEGORY_OPTIONS.map((category) => (
                        <SelectItem key={category.value} value={category.value}>
                          {category.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {registrationForm.formState.errors.primaryCategory && (
                    <p className="text-sm text-red-600">{registrationForm.formState.errors.primaryCategory.message}</p>
                  )}
                </div>
              </div>

              <div>
                <Label htmlFor="description">Company Description</Label>
                <Textarea
                  id="description"
                  {...registrationForm.register("description")}
                  placeholder="Tell us about your company and products..."
                  rows={3}
                />
                {registrationForm.formState.errors.description && (
                  <p className="text-sm text-red-600">{registrationForm.formState.errors.description.message}</p>
                )}
              </div>

              <div>
                <Label htmlFor="monthlyVolume">Expected Monthly Volume</Label>
                <Input
                  id="monthlyVolume"
                  type="number"
                  {...registrationForm.register("monthlyVolume", { valueAsNumber: true })}
                  placeholder="10"
                  min="1"
                />
                {registrationForm.formState.errors.monthlyVolume && (
                  <p className="text-sm text-red-600">{registrationForm.formState.errors.monthlyVolume.message}</p>
                )}
              </div>

              <div className="flex gap-2 pt-4">
                <Button type="submit" disabled={createPartnerMutation.isPending}>
                  {createPartnerMutation.isPending ? "Submitting..." : "Submit Application"}
                </Button>
                <Button type="button" variant="outline" onClick={() => setShowRegistrationForm(false)}>
                  Cancel
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
          </div>
        </div>

        {/* Application Form Dialog */}
        <Dialog open={showApplicationForm} onOpenChange={setShowApplicationForm}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Submit Retailer Application</DialogTitle>
            </DialogHeader>
            <form onSubmit={applicationForm.handleSubmit(onApplicationSubmit)} className="space-y-4">
              <div>
                <Label htmlFor="retailerName">Target Retailer</Label>
                <Select onValueChange={(value) => applicationForm.setValue("retailerName", value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select retailer" />
                  </SelectTrigger>
                  <SelectContent>
                    {RETAILER_OPTIONS.map((retailer) => (
                      <SelectItem key={retailer.value} value={retailer.value}>
                        {retailer.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {applicationForm.formState.errors.retailerName && (
                  <p className="text-sm text-red-600">{applicationForm.formState.errors.retailerName.message}</p>
                )}
              </div>

              <div>
                <Label htmlFor="estimatedVolume">Estimated Monthly Volume</Label>
                <Input
                  id="estimatedVolume"
                  type="number"
                  {...applicationForm.register("estimatedVolume", { valueAsNumber: true })}
                  placeholder="10"
                  min="1"
                />
                {applicationForm.formState.errors.estimatedVolume && (
                  <p className="text-sm text-red-600">{applicationForm.formState.errors.estimatedVolume.message}</p>
                )}
              </div>

              <div>
                <Label htmlFor="businessPlan">Business Plan</Label>
                <Textarea
                  id="businessPlan"
                  {...applicationForm.register("businessPlan")}
                  placeholder="Describe your strategy for partnering with this retailer..."
                  rows={4}
                />
                {applicationForm.formState.errors.businessPlan && (
                  <p className="text-sm text-red-600">{applicationForm.formState.errors.businessPlan.message}</p>
                )}
              </div>

              <div className="flex gap-2 pt-4">
                <Button type="submit" disabled={createApplicationMutation.isPending}>
                  {createApplicationMutation.isPending ? "Submitting..." : "Submit Application"}
                </Button>
                <Button type="button" variant="outline" onClick={() => setShowApplicationForm(false)}>
                  Cancel
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
        
      </DialogContent>
    </Dialog>
  );
}

export default PartnershipDashboard;