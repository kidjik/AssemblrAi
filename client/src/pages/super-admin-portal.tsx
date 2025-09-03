import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { 
  Shield, 
  Users, 
  Building2, 
  Zap, 
  BarChart3, 
  Database, 
  Settings, 
  Trash2,
  Edit,
  Eye,
  Plus,
  AlertTriangle,
  CheckCircle,
  X,
  Crown,
  Activity,
  FileText,
  DollarSign
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { User } from "@shared/schema";

interface SystemStats {
  totalUsers: number;
  activeUsers: number;
  totalProducts: number;
  totalScans: number;
  totalRevenue: number;
  monthlyGrowth: number;
}

interface DiscountCode {
  id: number;
  code: string;
  discountType: "percentage" | "fixed_amount" | "free_trial";
  discountValue: number;
  minOrderAmount?: number;
  maxUsageCount?: number;
  currentUsageCount: number;
  validFrom: string;
  validUntil: string;
  isActive: boolean;
  createdAt: string;
  createdBy: string;
}

function DiscountCodeManager() {
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [newDiscountCode, setNewDiscountCode] = useState<{
    code: string;
    discountType: "percentage" | "fixed_amount" | "free_trial";
    discountValue: number;
    minOrderAmount: number;
    maxUsageCount: number;
    validUntil: string;
  }>({
    code: "",
    discountType: "percentage",
    discountValue: 0,
    minOrderAmount: 0,
    maxUsageCount: 100,
    validUntil: ""
  });
  const { toast } = useToast();

  // Fetch discount codes
  const { data: discountCodes = [], isLoading: codesLoading, refetch: refetchCodes } = useQuery({
    queryKey: ['/api/admin/discount-codes'],
    queryFn: () => apiRequest('/api/admin/discount-codes', 'GET').catch(() => [])
  });

  // Create discount code mutation
  const createCodeMutation = useMutation({
    mutationFn: (codeData: any) => apiRequest('/api/admin/discount-codes', 'POST', codeData),
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Discount code created successfully",
      });
      setShowCreateDialog(false);
      setNewDiscountCode({
        code: "",
        discountType: "percentage",
        discountValue: 0,
        minOrderAmount: 0,
        maxUsageCount: 100,
        validUntil: ""
      });
      refetchCodes();
      queryClient.invalidateQueries({ queryKey: ['/api/admin/discount-codes'] });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create discount code",
        variant: "destructive",
      });
    }
  });

  // Deactivate discount code mutation
  const deactivateCodeMutation = useMutation({
    mutationFn: (id: number) => apiRequest(`/api/admin/discount-codes/${id}`, 'DELETE'),
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Discount code deactivated",
      });
      refetchCodes();
      queryClient.invalidateQueries({ queryKey: ['/api/admin/discount-codes'] });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to deactivate code",
        variant: "destructive",
      });
    }
  });

  const generateRandomCode = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let result = '';
    for (let i = 0; i < 8; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setNewDiscountCode({ ...newDiscountCode, code: result });
  };

  const create30DayTrial = () => {
    const trialCode = `BUSINESS30_${Date.now()}`;
    const validUntil = new Date();
    validUntil.setMonth(validUntil.getMonth() + 6); // 6 months validity
    
    setNewDiscountCode({
      code: trialCode,
      discountType: "free_trial",
      discountValue: 30, // 30 days
      minOrderAmount: 0,
      maxUsageCount: 500, // Business-focused usage limit
      validUntil: validUntil.toISOString().split('T')[0]
    });
    setShowCreateDialog(true);
  };

  const handleCreateCode = () => {
    if (!newDiscountCode.code || !newDiscountCode.validUntil) {
      toast({
        title: "Error",
        description: "Please fill in all required fields",
        variant: "destructive",
      });
      return;
    }

    // Transform frontend data to match backend schema
    const codeData = {
      code: newDiscountCode.code,
      name: newDiscountCode.code, // Use code as name for now
      description: `${newDiscountCode.discountType} discount code`,
      type: newDiscountCode.discountType,
      value: newDiscountCode.discountValue.toString(),
      trialDays: newDiscountCode.discountType === 'free_trial' ? newDiscountCode.discountValue : null,
      maxUses: newDiscountCode.maxUsageCount,
      validFrom: new Date().toISOString(),
      validUntil: new Date(newDiscountCode.validUntil + "T23:59:59").toISOString(),
    };

    createCodeMutation.mutate(codeData);
  };

  return (
    <div className="space-y-6">
      {/* Action Buttons */}
      <div className="flex flex-wrap gap-3">
        <Button onClick={() => setShowCreateDialog(true)} className="flex items-center gap-2">
          <Plus className="h-4 w-4" />
          Create Discount Code
        </Button>
        <Button onClick={create30DayTrial} variant="outline" className="flex items-center gap-2">
          <Crown className="h-4 w-4" />
          Generate Business 30-Day Free Trial
        </Button>
      </div>

      {/* Discount Codes Table */}
      <div className="border rounded-lg">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Code</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Value</TableHead>
              <TableHead>Usage</TableHead>
              <TableHead>Valid Until</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {codesLoading ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-8">Loading discount codes...</TableCell>
              </TableRow>
            ) : discountCodes.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-8 text-gray-500">
                  No discount codes created yet
                </TableCell>
              </TableRow>
            ) : (
              discountCodes.map((code: DiscountCode) => (
                <TableRow key={code.id}>
                  <TableCell className="font-mono font-medium">{code.code}</TableCell>
                  <TableCell>
                    <Badge variant={code.discountType === 'free_trial' ? 'default' : 'secondary'}>
                      {code.discountType === 'free_trial' ? 'Free Trial' : 
                       code.discountType === 'percentage' ? 'Percentage' : 'Fixed Amount'}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {code.discountType === 'free_trial' ? `${code.discountValue} days` :
                     code.discountType === 'percentage' ? `${code.discountValue}%` : 
                     `$${code.discountValue}`}
                  </TableCell>
                  <TableCell>
                    {code.currentUsageCount} / {code.maxUsageCount || '∞'}
                  </TableCell>
                  <TableCell>
                    {new Date(code.validUntil).toLocaleDateString()}
                  </TableCell>
                  <TableCell>
                    <Badge variant={code.isActive ? 'default' : 'secondary'}>
                      {code.isActive ? 'Active' : 'Inactive'}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {code.isActive && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          if (confirm('Are you sure you want to deactivate this discount code?')) {
                            deactivateCodeMutation.mutate(code.id);
                          }
                        }}
                        disabled={deactivateCodeMutation.isPending}
                        className="text-red-600 hover:text-red-700"
                      >
                        <X className="h-4 w-4" />
                        Deactivate
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Create Discount Code Dialog */}
      <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
        <DialogContent className="max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Create New Discount Code</DialogTitle>
            <DialogDescription>
              Generate discount codes or free trial codes for business users
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-2">
            <div>
              <Label htmlFor="code">Discount Code</Label>
              <div className="flex gap-2">
                <Input
                  id="code"
                  value={newDiscountCode.code}
                  onChange={(e) => setNewDiscountCode({ ...newDiscountCode, code: e.target.value.toUpperCase() })}
                  placeholder="Enter code or generate random"
                  className="font-mono"
                />
                <Button type="button" variant="outline" onClick={generateRandomCode}>
                  Generate
                </Button>
              </div>
            </div>

            <div>
              <Label htmlFor="discountType">Discount Type</Label>
              <Select value={newDiscountCode.discountType} onValueChange={(value: any) => setNewDiscountCode({ ...newDiscountCode, discountType: value })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="percentage">Percentage Discount</SelectItem>
                  <SelectItem value="fixed_amount">Fixed Amount Discount</SelectItem>
                  <SelectItem value="free_trial">Business 30-Day Free Trial</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="discountValue">
                {newDiscountCode.discountType === 'free_trial' ? 'Trial Days' :
                 newDiscountCode.discountType === 'percentage' ? 'Percentage (%)' : 'Amount ($)'}
              </Label>
              <Input
                id="discountValue"
                type="number"
                value={newDiscountCode.discountValue}
                onChange={(e) => setNewDiscountCode({ ...newDiscountCode, discountValue: parseFloat(e.target.value) || 0 })}
                min="0"
                max={newDiscountCode.discountType === 'percentage' ? '100' : undefined}
              />
            </div>

            <div>
              <Label htmlFor="maxUsageCount">Maximum Usage Count</Label>
              <Input
                id="maxUsageCount"
                type="number"
                value={newDiscountCode.maxUsageCount}
                onChange={(e) => setNewDiscountCode({ ...newDiscountCode, maxUsageCount: parseInt(e.target.value) || 0 })}
                min="1"
              />
            </div>

            <div>
              <Label htmlFor="validUntil">Valid Until</Label>
              <Input
                id="validUntil"
                type="date"
                value={newDiscountCode.validUntil}
                onChange={(e) => setNewDiscountCode({ ...newDiscountCode, validUntil: e.target.value })}
              />
            </div>

            <div className="flex justify-end gap-2 pt-4">
              <Button variant="outline" onClick={() => setShowCreateDialog(false)}>
                Cancel
              </Button>
              <Button onClick={handleCreateCode} disabled={createCodeMutation.isPending}>
                {createCodeMutation.isPending ? 'Creating...' : 'Create Code'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default function SuperAdminPortal() {
  const [selectedTab, setSelectedTab] = useState("dashboard");
  const [showUserDialog, setShowUserDialog] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [userFormData, setUserFormData] = useState({
    role: "",
    isActive: true
  });
  
  const { toast } = useToast();

  // Fetch all users
  const { data: users = [], isLoading: usersLoading } = useQuery({
    queryKey: ['/api/admin/users'],
    queryFn: () => apiRequest('/api/admin/users', 'GET').catch(() => []),
    enabled: true
  });

  // Fetch system statistics
  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ['/api/admin/system-stats'],
    queryFn: () => apiRequest('/api/admin/system-stats', 'GET').catch(() => ({}))
  });

  // Fetch cache statistics 
  const { data: cacheStats = { totalEntries: 0, totalSize: 0, hitRate: 0 } } = useQuery({
    queryKey: ['/api/cache/statistics'],
    queryFn: () => apiRequest('/api/cache/statistics', 'GET').catch(() => ({ totalEntries: 0, totalSize: 0, hitRate: 0 })),
    enabled: true
  });

  // Update user mutation
  const updateUserMutation = useMutation({
    mutationFn: async ({ userId, data }: { userId: string; data: any }) => {
      return await apiRequest(`/api/admin/users/${userId}`, 'PATCH', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/users'] });
      toast({ title: "User updated successfully" });
      setShowUserDialog(false);
      setSelectedUser(null);
    },
    onError: (error: any) => {
      toast({ title: "Error updating user", description: error.message, variant: "destructive" });
    }
  });

  // Delete user mutation
  const deleteUserMutation = useMutation({
    mutationFn: async (userId: string) => {
      return await apiRequest(`/api/admin/users/${userId}`, 'DELETE');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/users'] });
      toast({ title: "User deleted successfully" });
    },
    onError: (error: any) => {
      toast({ title: "Error deleting user", description: error.message, variant: "destructive" });
    }
  });

  // Cache cleanup mutation
  const cleanupCacheMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest('/api/cache/cleanup', 'POST');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/cache/statistics'] });
      toast({ title: "Cache cleanup completed successfully" });
    },
    onError: (error: any) => {
      toast({ title: "Error cleaning cache", description: error.message, variant: "destructive" });
    }
  });

  // Quality flags queries and mutations
  const { data: qualityFlags = [], isLoading: qualityFlagsLoading } = useQuery({
    queryKey: ['/api/admin/quality-flags'],
    queryFn: () => apiRequest('/api/admin/quality-flags?pending=true', 'GET').catch(() => []),
    enabled: selectedTab === 'quality'
  });

  const updateQualityFlagMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: any }) => {
      return await apiRequest(`/api/admin/quality-flags/${id}`, 'PATCH', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/quality-flags'] });
      toast({ title: "Quality flag updated successfully" });
    },
    onError: (error: any) => {
      toast({ title: "Error updating quality flag", description: error.message, variant: "destructive" });
    }
  });

  const deleteQualityFlagMutation = useMutation({
    mutationFn: async (id: number) => {
      return await apiRequest(`/api/admin/quality-flags/${id}`, 'DELETE');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/quality-flags'] });
      toast({ title: "Quality flag deleted successfully" });
    },
    onError: (error: any) => {
      toast({ title: "Error deleting quality flag", description: error.message, variant: "destructive" });
    }
  });

  const handleEditUser = (user: User) => {
    setSelectedUser(user);
    setUserFormData({
      role: user.role,
      isActive: user.isActive ?? true
    });
    setShowUserDialog(true);
  };

  const handleUpdateUser = () => {
    if (!selectedUser) return;
    updateUserMutation.mutate({
      userId: selectedUser.id,
      data: userFormData
    });
  };

  const handleDeleteUser = (userId: string) => {
    if (confirm('Are you sure you want to delete this user? This action cannot be undone.')) {
      deleteUserMutation.mutate(userId);
    }
  };

  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case 'super-admin': return 'bg-purple-600 text-white';
      case 'admin': return 'bg-red-600 text-white';
      case 'manufacturer': return 'bg-blue-600 text-white';
      case 'sponsor': return 'bg-yellow-600 text-white';
      default: return 'bg-gray-600 text-white';
    }
  };

  if (statsLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-pulse text-lg">Loading Super Admin Portal...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-gradient-to-r from-purple-600 to-indigo-600 text-white">
        <div className="max-w-7xl mx-auto px-3 sm:px-4 py-4 sm:py-8">
          <div className="flex items-center gap-2 sm:gap-3 mb-2 sm:mb-4">
            <Crown className="h-6 w-6 sm:h-8 sm:w-8" />
            <h1 className="text-lg sm:text-3xl font-bold truncate">Super Admin Portal</h1>
          </div>
          <p className="text-purple-100 text-sm sm:text-base">Complete system administration and oversight</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-3 sm:p-6">
        <Tabs value={selectedTab} onValueChange={setSelectedTab} className="w-full">
          {/* Mobile scrollable tab list */}
          <div className="w-full overflow-x-auto pb-2">
            <TabsList className="inline-flex h-10 items-center justify-start rounded-md bg-muted p-1 text-muted-foreground w-max min-w-full">
              <TabsTrigger value="dashboard" className="inline-flex items-center justify-center whitespace-nowrap rounded-sm px-3 py-1.5 text-xs font-medium ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-sm">
                <BarChart3 className="h-3 w-3 mr-1" />
                Dash
              </TabsTrigger>
              <TabsTrigger value="users" className="inline-flex items-center justify-center whitespace-nowrap rounded-sm px-3 py-1.5 text-xs font-medium ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-sm">
                <Users className="h-3 w-3 mr-1" />
                Users
              </TabsTrigger>
              <TabsTrigger value="quality" className="inline-flex items-center justify-center whitespace-nowrap rounded-sm px-3 py-1.5 text-xs font-medium ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-sm">
                <Shield className="h-3 w-3 mr-1" />
                Quality
              </TabsTrigger>
              <TabsTrigger value="partnerships" className="inline-flex items-center justify-center whitespace-nowrap rounded-sm px-3 py-1.5 text-xs font-medium ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-sm">
                <Building2 className="h-3 w-3 mr-1" />
                Partners
              </TabsTrigger>
              <TabsTrigger value="analytics" className="inline-flex items-center justify-center whitespace-nowrap rounded-sm px-3 py-1.5 text-xs font-medium ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-sm">
                <Activity className="h-3 w-3 mr-1" />
                Analytics
              </TabsTrigger>
              <TabsTrigger value="system" className="inline-flex items-center justify-center whitespace-nowrap rounded-sm px-3 py-1.5 text-xs font-medium ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-sm">
                <Database className="h-3 w-3 mr-1" />
                System
              </TabsTrigger>
              <TabsTrigger value="finance" className="inline-flex items-center justify-center whitespace-nowrap rounded-sm px-3 py-1.5 text-xs font-medium ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-sm">
                <DollarSign className="h-3 w-3 mr-1" />
                Finance
              </TabsTrigger>
            </TabsList>
          </div>

          {/* Dashboard Tab */}
          <TabsContent value="dashboard" className="space-y-4 sm:space-y-6">
            <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Users</CardTitle>
                  <Users className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats?.totalUsers?.toLocaleString()}</div>
                  <p className="text-xs text-muted-foreground">
                    {stats?.activeUsers} active
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Products</CardTitle>
                  <Building2 className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats?.totalProducts?.toLocaleString()}</div>
                  <p className="text-xs text-muted-foreground">
                    Across all manufacturers
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">AI Scans</CardTitle>
                  <Zap className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats?.totalScans?.toLocaleString()}</div>
                  <p className="text-xs text-muted-foreground">
                    Total processed
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Revenue</CardTitle>
                  <DollarSign className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">${stats?.totalRevenue?.toLocaleString()}</div>
                  <p className="text-xs text-green-600">
                    +{stats?.monthlyGrowth}% this month
                  </p>
                </CardContent>
              </Card>
            </div>

            <Alert>
              <Crown className="h-4 w-4" />
              <AlertDescription>
                <strong>Super Admin Access:</strong> You have unrestricted access to all system functions. 
                Use this power responsibly to maintain platform integrity and user trust.
              </AlertDescription>
            </Alert>
          </TabsContent>

          {/* Quality Control Tab */}
          <TabsContent value="quality" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="h-5 w-5" />
                  Quality Control - Flagged Scans for Review
                </CardTitle>
              </CardHeader>
              <CardContent>
                {qualityFlagsLoading ? (
                  <div className="text-center py-8">
                    <div className="animate-pulse">Loading flagged scans...</div>
                  </div>
                ) : qualityFlags.length === 0 ? (
                  <div className="text-center py-8 text-green-600">
                    <CheckCircle className="h-12 w-12 mx-auto mb-4" />
                    <h3 className="text-lg font-medium">No Quality Issues Found</h3>
                    <p className="text-gray-600">All scan results are performing well with positive user feedback.</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {qualityFlags.map((flag: any) => (
                      <div key={flag.id} className="border border-red-200 rounded-lg p-4 bg-red-50">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <AlertTriangle className="h-5 w-5 text-red-600" />
                              <Badge variant="destructive" className="text-xs">
                                {flag.flagType?.replace('_', ' ').toUpperCase()}
                              </Badge>
                              <span className="text-sm text-gray-500">
                                {new Date(flag.flaggedAt).toLocaleDateString()}
                              </span>
                            </div>
                            
                            <div className="mb-3">
                              <p className="text-sm font-medium text-gray-900 mb-1">Image Hash:</p>
                              <code className="text-xs bg-gray-100 px-2 py-1 rounded font-mono">
                                {flag.imageHash}
                              </code>
                            </div>
                            
                            <div className="mb-3">
                              <p className="text-sm font-medium text-gray-900 mb-1">Reason:</p>
                              <p className="text-sm text-gray-700">{flag.flagReason}</p>
                            </div>
                            
                            <div className="flex items-center gap-4 text-sm">
                              <div className="flex items-center gap-1">
                                <span className="text-red-600">👎 {flag.negativeVoteCount}</span>
                              </div>
                              <div className="flex items-center gap-1">
                                <span className="text-green-600">👍 {flag.positiveVoteCount}</span>
                              </div>
                              <div className="text-gray-600">
                                Total: {flag.totalVoteCount} votes
                              </div>
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-2 ml-4">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => updateQualityFlagMutation.mutate({
                                id: flag.id,
                                data: { 
                                  reviewStatus: 'approved',
                                  adminNotes: 'Scan result approved - negative feedback deemed invalid',
                                  isResolved: true
                                }
                              })}
                              className="text-green-600 hover:text-green-700"
                              disabled={updateQualityFlagMutation.isPending}
                            >
                              <CheckCircle className="h-4 w-4" />
                              Approve
                            </Button>
                            
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => updateQualityFlagMutation.mutate({
                                id: flag.id,
                                data: { 
                                  reviewStatus: 'corrected',
                                  adminNotes: 'Scan result needs correction - will be improved',
                                  isResolved: true
                                }
                              })}
                              className="text-blue-600 hover:text-blue-700"
                              disabled={updateQualityFlagMutation.isPending}
                            >
                              <Edit className="h-4 w-4" />
                              Needs Correction
                            </Button>
                            
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                if (confirm('Are you sure you want to delete this flagged scan? This will remove it from the system permanently.')) {
                                  deleteQualityFlagMutation.mutate(flag.id);
                                }
                              }}
                              className="text-red-600 hover:text-red-700"
                              disabled={deleteQualityFlagMutation.isPending}
                            >
                              <Trash2 className="h-4 w-4" />
                              Delete
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Users Tab */}
          <TabsContent value="users" className="space-y-4 sm:space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
                  <Users className="h-4 w-4 sm:h-5 sm:w-5" />
                  User Management
                </CardTitle>
              </CardHeader>
              <CardContent className="p-3 sm:p-6">
                {usersLoading ? (
                  <div className="text-center py-8">Loading users...</div>
                ) : (
                  <div className="space-y-3 sm:space-y-4">
                    {users.map((user: User) => (
                      <div key={user.id} className="flex flex-col sm:flex-row sm:items-center justify-between p-3 sm:p-4 border rounded-lg gap-3">
                        <div className="flex-1 min-w-0">
                          <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3">
                            <div className="min-w-0 flex-1">
                              <p className="font-medium text-sm sm:text-base truncate">{user.firstName} {user.lastName}</p>
                              <p className="text-xs sm:text-sm text-gray-600 truncate">{user.email}</p>
                            </div>
                            <div className="flex gap-2 flex-wrap">
                              <Badge className={`${getRoleBadgeColor(user.role)} text-xs`}>
                                {user.role}
                              </Badge>
                              {!user.isActive && (
                                <Badge variant="secondary" className="text-xs">Inactive</Badge>
                              )}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 self-end sm:self-center">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleEditUser(user)}
                            className="text-xs sm:text-sm"
                          >
                            <Edit className="h-3 w-3 sm:h-4 sm:w-4" />
                            <span className="hidden sm:inline ml-1">Edit</span>
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleDeleteUser(user.id)}
                            className="text-red-600 hover:text-red-700 text-xs sm:text-sm"
                          >
                            <Trash2 className="h-3 w-3 sm:h-4 sm:w-4" />
                            <span className="hidden sm:inline ml-1">Delete</span>
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* System Tab */}
          <TabsContent value="system" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Database className="h-5 w-5" />
                  System Administration
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <h3 className="text-lg font-medium mb-4">Cache Management</h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                    <Card>
                      <CardContent className="p-4">
                        <div className="text-2xl font-bold">{(cacheStats as any)?.totalEntries || 0}</div>
                        <p className="text-sm text-gray-600">Cache Entries</p>
                      </CardContent>
                    </Card>
                    <Card>
                      <CardContent className="p-4">
                        <div className="text-2xl font-bold">{(((cacheStats as any)?.totalSize || 0) / 1024 / 1024).toFixed(1)}MB</div>
                        <p className="text-sm text-gray-600">Cache Size</p>
                      </CardContent>
                    </Card>
                    <Card>
                      <CardContent className="p-4">
                        <div className="text-2xl font-bold">{(cacheStats as any)?.hitRate || 0}%</div>
                        <p className="text-sm text-gray-600">Hit Rate</p>
                      </CardContent>
                    </Card>
                  </div>
                  <Button 
                    onClick={() => cleanupCacheMutation.mutate()}
                    disabled={cleanupCacheMutation.isPending}
                    variant="outline"
                  >
                    {cleanupCacheMutation.isPending ? 'Cleaning...' : 'Cleanup Cache'}
                  </Button>
                </div>

                <Alert className="border-amber-200 bg-amber-50">
                  <AlertTriangle className="h-4 w-4 text-amber-600" />
                  <AlertDescription className="text-amber-800">
                    <strong>Warning:</strong> System operations affect all users. Proceed with caution.
                  </AlertDescription>
                </Alert>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Finance Tab */}
          <TabsContent value="finance" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <DollarSign className="h-5 w-5" />
                  Financial Overview
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <Card>
                      <CardContent className="p-4">
                        <div className="text-2xl font-bold text-green-600">$45,600</div>
                        <p className="text-sm text-gray-600">Total Revenue</p>
                      </CardContent>
                    </Card>
                    <Card>
                      <CardContent className="p-4">
                        <div className="text-2xl font-bold text-blue-600">$12,400</div>
                        <p className="text-sm text-gray-600">This Month</p>
                      </CardContent>
                    </Card>
                    <Card>
                      <CardContent className="p-4">
                        <div className="text-2xl font-bold text-purple-600">+12.5%</div>
                        <p className="text-sm text-gray-600">Growth Rate</p>
                      </CardContent>
                    </Card>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Discount Code Management */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="h-5 w-5" />
                  Discount Code Management
                </CardTitle>
              </CardHeader>
              <CardContent>
                <DiscountCodeManager />
              </CardContent>
            </Card>
          </TabsContent>

          {/* Analytics Tab */}
          <TabsContent value="analytics" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Activity className="h-5 w-5" />
                  Platform Analytics
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8 text-gray-500">
                  Advanced analytics dashboard coming soon...
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Partnerships Tab */}
          <TabsContent value="partnerships" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Building2 className="h-5 w-5" />
                  Partnership Management
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8 text-gray-500">
                  Partnership management tools coming soon...
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* User Edit Dialog */}
      <Dialog open={showUserDialog} onOpenChange={setShowUserDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit User</DialogTitle>
            <DialogDescription>
              Update user role and status. Changes take effect immediately.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="role">Role</Label>
              <Select value={userFormData.role} onValueChange={(value) => 
                setUserFormData(prev => ({ ...prev, role: value }))
              }>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="user">User</SelectItem>
                  <SelectItem value="manufacturer">Manufacturer</SelectItem>
                  <SelectItem value="sponsor">Sponsor</SelectItem>
                  <SelectItem value="admin">Admin</SelectItem>
                  <SelectItem value="super-admin">Super Admin</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="isActive">Status</Label>
              <Select 
                value={userFormData.isActive ? "active" : "inactive"} 
                onValueChange={(value) => 
                  setUserFormData(prev => ({ ...prev, isActive: value === "active" }))
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="inactive">Inactive</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setShowUserDialog(false)}>
                Cancel
              </Button>
              <Button onClick={handleUpdateUser} disabled={updateUserMutation.isPending}>
                {updateUserMutation.isPending ? 'Updating...' : 'Update User'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}