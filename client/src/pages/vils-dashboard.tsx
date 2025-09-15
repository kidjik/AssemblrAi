import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Monitor, Package, Truck, AlertTriangle, Activity, Plus, Settings, Users, Edit, MoreHorizontal, Brain, BarChart3, TrendingUp, TrendingDown, Target, Zap, Trash2 } from "lucide-react";
import { useLocation, Link } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { apiRequest } from "@/lib/queryClient";
import { EmployeeManagement } from "@/components/employee-management";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";

// System form schema (AI PC or Mobile Device)
const systemSchema = z.object({
  systemName: z.string().min(1, "System name is required"),
  location: z.string().min(1, "Location is required"),
  systemType: z.enum(['ai_pc', 'mobile_device']).default('mobile_device'),
  status: z.enum(['active', 'inactive', 'maintenance']).default('active'),
  ipAddress: z.string().optional(),
  deviceInfo: z.object({
    deviceModel: z.string().optional(),
    operatingSystem: z.string().optional(),
    appVersion: z.string().optional(),
  }).optional(),
});

type SystemFormData = z.infer<typeof systemSchema>;

const editInventoryFormSchema = z.object({
  productName: z.string().min(1, "Product name is required"),
  brand: z.string().optional(),
  category: z.string().optional(),
  costPrice: z.string().min(1, "Cost price is required"),
  sellPrice: z.string().optional(),
  reorderPoint: z.number().min(0, "Reorder point must be non-negative"),
});

const restockFormSchema = z.object({
  quantityToAdd: z.number().min(1, "Quantity must be at least 1"),
});

type EditInventoryFormData = z.infer<typeof editInventoryFormSchema>;
type RestockFormData = z.infer<typeof restockFormSchema>;

interface AiPcSystem {
  id: number;
  systemName: string;
  businessId: string;
  location: string;
  systemType: 'ai_pc' | 'mobile_device';
  status: 'active' | 'inactive' | 'maintenance';
  apiKey: string;
  lastHeartbeat: string;
  ipAddress?: string;
  systemSpecs?: any;
  deviceInfo?: {
    deviceModel?: string;
    operatingSystem?: string;
    appVersion?: string;
  };
  isActive: boolean;
  assignedEmployeeIds: number[];
  maxConcurrentUsers: number;
  createdAt: string;
  updatedAt: string;
}

interface LocalInventory {
  id: number;
  businessId: string;
  aiPcSystemId?: number;
  productId?: number;
  sku: string;
  productName: string;
  brand?: string;
  category?: string;
  quantityOnHand: number;
  reorderPoint: number;
  lastRestocked?: string;
  location: string;
  createdAt: string;
  updatedAt: string;
}

interface VilsScanRequest {
  id: number;
  mobile_user_id: string;  // Database uses snake_case
  ai_pc_system_id: number;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  request_data: any;  // Database field name
  response?: any;
  created_at: string;  // Database field name
  processing_started?: string;
  processing_completed?: string;
}

interface SupplyOrder {
  id: number;
  aiPcSystemId: number;
  orderNumber: string;
  orderStatus: 'pending' | 'approved' | 'ordered' | 'shipped' | 'delivered' | 'cancelled';
  orderData: any;
  totalAmount: number;
  currency: string;
  createdAt: string;
  updatedAt: string;
}

export default function VilsDashboard() {
  const [, setLocation] = useLocation();
  const [selectedSystemId, setSelectedSystemId] = useState<number | null>(null);
  const [selectedScanRequest, setSelectedScanRequest] = useState<VilsScanRequest | null>(null);
  const [isScanDetailsDialogOpen, setIsScanDetailsDialogOpen] = useState(false);
  const [isCreateSystemDialogOpen, setIsCreateSystemDialogOpen] = useState(false);
  const [isEditSystemDialogOpen, setIsEditSystemDialogOpen] = useState(false);
  const [editingSystem, setEditingSystem] = useState<AiPcSystem | null>(null);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<LocalInventory | null>(null);
  const [isEditInventoryDialogOpen, setIsEditInventoryDialogOpen] = useState(false);
  const [isRestockDialogOpen, setIsRestockDialogOpen] = useState(false);
  const [editingInventoryItem, setEditingInventoryItem] = useState<LocalInventory | null>(null);
  const [restockingItem, setRestockingItem] = useState<LocalInventory | null>(null);
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const { toast } = useToast();

  const systemForm = useForm<SystemFormData>({
    resolver: zodResolver(systemSchema),
    defaultValues: {
      systemName: "",
      location: "",
      systemType: "mobile_device",
      status: "active",
      ipAddress: "",
    },
  });

  const editForm = useForm<SystemFormData>({
    resolver: zodResolver(systemSchema),
    defaultValues: {
      systemName: "",
      location: "",
      systemType: "mobile_device",
      status: "active",
      ipAddress: "",
    },
  });

  const editInventoryForm = useForm<EditInventoryFormData>({
    resolver: zodResolver(editInventoryFormSchema),
    defaultValues: {
      productName: "",
      brand: "",
      category: "",
      costPrice: "",
      sellPrice: "",
      reorderPoint: 0,
    },
  });

  const restockForm = useForm<RestockFormData>({
    resolver: zodResolver(restockFormSchema),
    defaultValues: {
      quantityToAdd: 1,
    },
  });

  // Create system mutation (AI PC or Mobile Device)
  const createSystemMutation = useMutation({
    mutationFn: async (data: SystemFormData) => {
      return apiRequest('/api/vils/ai-pc-systems', 'POST', { ...data, businessId: user?.id });
    },
    onSuccess: (newSystem) => {
      queryClient.invalidateQueries({ queryKey: ['/api/vils/ai-pc-systems'] });
      setIsCreateSystemDialogOpen(false);
      systemForm.reset();
      toast({
        title: "Success",
        description: `AI PC System "${newSystem.systemName}" created successfully. API Key: ${newSystem.apiKey}`,
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create AI PC system",
        variant: "destructive",
      });
    },
  });

  // Update system mutation
  const updateSystemMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number, data: SystemFormData }) => {
      return apiRequest(`/api/vils/ai-pc-systems/${id}`, 'PUT', data);
    },
    onSuccess: (updatedSystem) => {
      queryClient.invalidateQueries({ queryKey: ['/api/vils/ai-pc-systems'] });
      setIsEditSystemDialogOpen(false);
      setEditingSystem(null);
      editForm.reset();
      toast({
        title: "Success",
        description: `AI PC System "${updatedSystem.systemName}" updated successfully`,
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update AI PC system",
        variant: "destructive",
      });
    },
  });

  // Fetch AI PC Systems
  const { data: aiPcSystems = [], isLoading: systemsLoading } = useQuery<AiPcSystem[]>({
    queryKey: ["/api/vils/ai-pc-systems"],
    queryFn: async () => await apiRequest("/api/vils/ai-pc-systems", 'GET'),
  });

  // Fetch all business inventory (mobile + AI PC systems)
  const { data: inventory = [], isLoading: inventoryLoading } = useQuery<LocalInventory[]>({
    queryKey: ["/api/vils/inventory", "all-business-inventory"],
    queryFn: async () => {
      // Always show all business inventory (mobile + AI PC items)
      return await apiRequest(`/api/vils/inventory`, 'GET');
    },
    enabled: true // Always enabled so we can see all inventory
  });

  // Fetch scan requests for selected system
  const { data: scanRequests = [], isLoading: requestsLoading } = useQuery<VilsScanRequest[]>({
    queryKey: ["/api/vils/scan-requests", selectedSystemId],
    queryFn: async () => selectedSystemId ? await apiRequest(`/api/vils/scan-requests?aiPcSystemId=${selectedSystemId}`, 'GET') : [],
    enabled: !!selectedSystemId
  });

  // Fetch supply orders for selected system
  const { data: supplyOrders = [], isLoading: ordersLoading } = useQuery<SupplyOrder[]>({
    queryKey: ["/api/vils/supply-orders", selectedSystemId],
    queryFn: async () => selectedSystemId ? await apiRequest(`/api/vils/supply-orders?aiPcSystemId=${selectedSystemId}`, 'GET') : [],
    enabled: !!selectedSystemId
  });

  // Fetch VILS Analytics - The "Brain" of smart inventory
  const { data: analytics, isLoading: analyticsLoading, error: analyticsError } = useQuery({
    queryKey: ["/api/vils/analytics", selectedSystemId],
    queryFn: async () => {
      if (!selectedSystemId) return null;
      try {
        return await apiRequest(`/api/vils/analytics?aiPcSystemId=${selectedSystemId}`, 'GET');
      } catch (error: any) {
        // Handle analytics limit exceeded error
        if (error.message && error.message.includes('analytics limit')) {
          throw new Error(error.message);
        }
        throw new Error('Failed to load analytics');
      }
    },
    enabled: !!selectedSystemId,
    refetchOnWindowFocus: false, // Don't refetch on focus to save GPT-4 costs
    staleTime: 5 * 60 * 1000, // Consider data fresh for 5 minutes
  });

  // Process scan request mutation
  const processScanRequestMutation = useMutation({
    mutationFn: async (requestId: number) => {
      return await apiRequest(`/api/vils/scan-requests/${requestId}/complete`, 'POST', {
        response: { 
          processedBy: user?.email,
          processedAt: new Date().toISOString(),
          status: 'completed'
        }
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/vils/scan-requests"] });
      setIsScanDetailsDialogOpen(false);
      setSelectedScanRequest(null);
      toast({
        title: "Success",
        description: "Scan request processed successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error", 
        description: error.message || "Failed to process scan request",
        variant: "destructive",
      });
    },
  });

  // Delete inventory item mutation
  const deleteInventoryMutation = useMutation({
    mutationFn: async (inventoryId: number) => {
      return await apiRequest(`/api/vils/inventory/${inventoryId}`, 'DELETE');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/vils/inventory"] });
      setDeleteConfirmOpen(false);
      setItemToDelete(null);
      toast({
        title: "Success",
        description: "Product deleted from inventory",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to delete inventory item",
        variant: "destructive",
      });
    },
  });

  // Edit inventory item mutation
  const editInventoryMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: EditInventoryFormData }) => {
      // Convert empty strings to null for numeric fields
      const cleanedData = {
        ...data,
        sellPrice: data.sellPrice === "" ? null : data.sellPrice,
        brand: data.brand === "" ? null : data.brand,
        category: data.category === "" ? null : data.category,
      };
      return await apiRequest(`/api/vils/inventory/${id}`, 'PUT', cleanedData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/vils/inventory"] });
      setIsEditInventoryDialogOpen(false);
      setEditingInventoryItem(null);
      editInventoryForm.reset();
      toast({
        title: "Success",
        description: "Inventory item updated successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update inventory item",
        variant: "destructive",
      });
    },
  });

  // Restock inventory item mutation
  const restockInventoryMutation = useMutation({
    mutationFn: async ({ id, quantityToAdd }: { id: number; quantityToAdd: number }) => {
      return await apiRequest(`/api/vils/inventory/${id}/quantity`, 'POST', { quantityChange: quantityToAdd });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/vils/inventory"] });
      setIsRestockDialogOpen(false);
      setRestockingItem(null);
      restockForm.reset();
      toast({
        title: "Success",
        description: "Inventory restocked successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to restock inventory",
        variant: "destructive",
      });
    },
  });

  // Don't auto-select system - show all business inventory by default
  // This allows mobile-added inventory to be visible immediately
  useEffect(() => {
    // Only auto-select if user explicitly clicks on a system
    // Leave selectedSystemId null to show all business inventory
  }, [aiPcSystems, selectedSystemId]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-500';
      case 'inactive': return 'bg-red-500';
      case 'maintenance': return 'bg-yellow-500';
      case 'pending': return 'bg-blue-500';
      case 'processing': return 'bg-purple-500';
      case 'completed': return 'bg-green-500';
      case 'failed': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  const isOnline = (lastHeartbeat: string) => {
    const heartbeatTime = new Date(lastHeartbeat);
    const now = new Date();
    const diffMinutes = (now.getTime() - heartbeatTime.getTime()) / (1000 * 60);
    return diffMinutes < 5; // Consider online if heartbeat within 5 minutes
  };

  // Open edit dialog
  const openEditDialog = (system: AiPcSystem) => {
    setEditingSystem(system);
    editForm.reset({
      systemName: system.systemName,
      location: system.location || "",
      systemType: system.systemType || "mobile_device",
      status: system.status,
      ipAddress: system.ipAddress || "",
    });
    setIsEditSystemDialogOpen(true);
  };

  // Handle edit form submission
  const handleEditSubmit = (data: SystemFormData) => {
    if (editingSystem) {
      updateSystemMutation.mutate({ id: editingSystem.id, data });
    }
  };

  if (systemsLoading) {
    return (
      <div className="container mx-auto p-6 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">VILS Dashboard</h1>
            <p className="text-muted-foreground">Visual Intelligence & Logistics System</p>
          </div>
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardHeader className="space-y-0 pb-2">
                <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/2"></div>
                <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-3/4 mt-2"></div>
              </CardHeader>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  const selectedSystem = aiPcSystems.find(system => system.id === selectedSystemId);
  const lowStockItems = inventory.filter(item => item.quantityOnHand <= item.reorderPoint);
  const pendingRequests = scanRequests.filter(req => req.status === 'pending');
  const pendingOrders = supplyOrders.filter(order => order.orderStatus === 'pending');

  return (
    <div className="container mx-auto p-6 space-y-6" data-testid="vils-dashboard">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">VILS Dashboard</h1>
          <p className="text-muted-foreground">Visual Intelligence & Logistics System</p>
        </div>
        <Button onClick={() => setLocation("/manufacturer")}>
          <Settings className="h-4 w-4 mr-2" />
          System Settings
        </Button>
      </div>

      {/* Overview Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card data-testid="card-systems">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Systems</CardTitle>
            <Monitor className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{aiPcSystems.length}</div>
            <p className="text-xs text-muted-foreground">
              {aiPcSystems.filter(s => isOnline(s.lastHeartbeat)).length} online
            </p>
          </CardContent>
        </Card>

        <Card data-testid="card-inventory">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Inventory Items</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{inventory.length}</div>
            <p className="text-xs text-muted-foreground">
              {lowStockItems.length} low stock
            </p>
          </CardContent>
        </Card>

        <Card data-testid="card-requests">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Scan Requests</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{scanRequests.length}</div>
            <p className="text-xs text-muted-foreground">
              {pendingRequests.length} pending
            </p>
          </CardContent>
        </Card>

        <Card data-testid="card-orders">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Supply Orders</CardTitle>
            <Truck className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{supplyOrders.length}</div>
            <p className="text-xs text-muted-foreground">
              {pendingOrders.length} pending
            </p>
          </CardContent>
        </Card>
      </div>

      {/* AI PC Systems Management */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0">
          <div>
            <CardTitle>Business Systems</CardTitle>
            <CardDescription>
              Mobile devices (small business) and AI PC systems (large inventory) for VILS management
            </CardDescription>
          </div>
          <Button 
            onClick={() => setIsCreateSystemDialogOpen(true)}
            data-testid="button-add-system"
          >
            <Plus className="h-4 w-4 mr-2" />
            Add System
          </Button>
        </CardHeader>
        {aiPcSystems.length > 0 ? (
          <CardContent>
            <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
              {aiPcSystems.map(system => (
                <Card
                  key={system.id}
                  className={`transition-colors ${
                    selectedSystemId === system.id ? 'ring-2 ring-primary' : 'hover:bg-muted/50'
                  }`}
                  data-testid={`system-card-${system.id}`}
                >
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div 
                        className="cursor-pointer flex-1"
                        onClick={() => setSelectedSystemId(system.id)}
                      >
                        <h3 className="font-semibold">{system.systemName}</h3>
                        <p className="text-sm text-muted-foreground">{system.location}</p>
                        <div className="flex items-center gap-1 mt-1">
                          {system.systemType === 'mobile_device' ? (
                            <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full">
                              📱 Mobile
                            </span>
                          ) : (
                            <span className="text-xs bg-purple-100 text-purple-700 px-2 py-0.5 rounded-full">
                              🖥️ AI PC
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="text-right">
                          <Badge 
                            variant="secondary" 
                            className={`${getStatusColor(system.status)} text-white`}
                          >
                            {system.status}
                          </Badge>
                          <p className="text-xs text-muted-foreground mt-1">
                            {isOnline(system.lastHeartbeat) ? 'Online' : 'Offline'}
                          </p>
                        </div>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={(e) => {
                            e.stopPropagation();
                            openEditDialog(system);
                          }}
                          data-testid={`edit-system-${system.id}`}
                          title="Edit system"
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </CardContent>
        ) : (
          <CardContent>
            <div className="text-center py-8 text-muted-foreground">
              No systems registered yet. Add your first mobile device or AI PC system to get started.
            </div>
          </CardContent>
        )}
      </Card>

      {/* Employee Management - Always Available */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            Employee Management
          </CardTitle>
          <CardDescription>Manage your business employees and their AI PC assignments</CardDescription>
        </CardHeader>
        <CardContent>
          <EmployeeManagement businessId={user?.id || ''} />
        </CardContent>
      </Card>

      {/* System Details */}
      {selectedSystem && (
        <Tabs defaultValue="inventory" className="space-y-4">
          <TabsList className="grid w-full grid-cols-6 h-auto">
            <TabsTrigger value="analytics" className="flex flex-col items-center p-2 text-xs">
              <Brain className="w-4 h-4 mb-1" />
              <span className="hidden sm:inline">Smart Analytics</span>
              <span className="sm:hidden">Analytics</span>
              <Badge variant="secondary" className="text-[10px] px-1 mt-0.5">AI</Badge>
            </TabsTrigger>
            <TabsTrigger value="inventory" className="flex flex-col items-center p-2 text-xs">
              <Package className="w-4 h-4 mb-1" />
              <span className="hidden sm:inline">Inventory</span>
              <span className="sm:hidden">Items</span>
            </TabsTrigger>
            <TabsTrigger value="requests" className="flex flex-col items-center p-2 text-xs">
              <Activity className="w-4 h-4 mb-1" />
              <span className="hidden sm:inline">Scan Requests</span>
              <span className="sm:hidden">Requests</span>
            </TabsTrigger>
            <TabsTrigger value="orders" className="flex flex-col items-center p-2 text-xs">
              <Truck className="w-4 h-4 mb-1" />
              <span className="hidden sm:inline">Supply Orders</span>
              <span className="sm:hidden">Orders</span>
            </TabsTrigger>
            <TabsTrigger value="sales" className="flex flex-col items-center p-2 text-xs">
              <TrendingUp className="w-4 h-4 mb-1" />
              <span className="hidden sm:inline">Sales History</span>
              <span className="sm:hidden">Sales</span>
            </TabsTrigger>
            <TabsTrigger value="system" className="flex flex-col items-center p-2 text-xs">
              <Settings className="w-4 h-4 mb-1" />
              <span className="hidden sm:inline">System Info</span>
              <span className="sm:hidden">System</span>
            </TabsTrigger>
          </TabsList>

          {/* VILS Smart Analytics - GPT-4 Powered Intelligence */}
          <TabsContent value="analytics" className="space-y-4">
            {/* Analytics Usage Display */}
            {analytics?.analyticsUsage && (
              <Card className="border-blue-200 bg-blue-50">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <Brain className="w-4 h-4 text-blue-600" />
                      <span className="text-sm font-medium">AI Analytics Usage</span>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-semibold text-blue-700">
                        {analytics.analyticsUsage.remainingCalls === 999 ? 'Unlimited' : `${analytics.analyticsUsage.remainingCalls} calls remaining`}
                      </div>
                      {analytics.analyticsUsage.remainingCalls !== 999 && (
                        <div className="text-xs text-blue-600">
                          Resets: {new Date(analytics.analyticsUsage.resetDate).toLocaleDateString()}
                        </div>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Analytics Error Handling */}
            {analyticsError && (
              <Card className="border-red-200 bg-red-50">
                <CardContent className="p-4">
                  <div className="flex items-start space-x-3">
                    <AlertTriangle className="w-5 h-5 text-red-600 mt-0.5" />
                    <div className="flex-1">
                      <h4 className="font-medium text-red-900">Analytics Limit Reached</h4>
                      <p className="text-sm text-red-700 mt-1">
                        {analyticsError.message || 'Failed to load analytics'}
                      </p>
                      {analyticsError.message?.includes('weekly analytics limit') && (
                        <div className="mt-3">
                          <Button size="sm" variant="outline" className="text-blue-600 border-blue-300 hover:bg-blue-50">
                            <Link href="/subscription-plans" className="flex items-center space-x-1">
                              <span>Upgrade to Business Tier 1</span>
                            </Link>
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              {/* Overall Stats */}
              {analytics?.overallTrends && (
                <>
                  <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                      <CardTitle className="text-sm font-medium">Total Items</CardTitle>
                      <Package className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">{analytics.overallTrends.totalItems}</div>
                      <p className="text-xs text-muted-foreground">In inventory system</p>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                      <CardTitle className="text-sm font-medium">Low Stock Items</CardTitle>
                      <AlertTriangle className="h-4 w-4 text-orange-500" />
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold text-orange-600">{analytics.overallTrends.lowStockCount}</div>
                      <p className="text-xs text-muted-foreground">Need attention</p>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                      <CardTitle className="text-sm font-medium">Total Value</CardTitle>
                      <Target className="h-4 w-4 text-green-600" />
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">${analytics.overallTrends.totalValue.toLocaleString()}</div>
                      <p className="text-xs text-muted-foreground">Current inventory</p>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                      <CardTitle className="text-sm font-medium">Usage Trend</CardTitle>
                      <BarChart3 className="h-4 w-4 text-blue-600" />
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">{analytics.overallTrends.averageUsage}</div>
                      <p className="text-xs text-muted-foreground">Average change</p>
                    </CardContent>
                  </Card>
                </>
              )}
            </div>

            {analyticsLoading && (
              <Card>
                <CardContent className="flex items-center justify-center py-8">
                  <div className="flex items-center space-x-2">
                    <Brain className="w-6 h-6 animate-pulse text-blue-600" />
                    <span>GPT-4 is analyzing your inventory patterns...</span>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Smart Alerts */}
            {analytics?.alerts && analytics.alerts.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Zap className="w-5 h-5 text-yellow-600" />
                    <span>Smart Alerts</span>
                    <Badge variant="secondary">{analytics.alerts.length}</Badge>
                  </CardTitle>
                  <CardDescription>AI-powered alerts requiring attention</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {analytics.alerts.map((alert, index) => (
                      <div key={index} className={`flex items-start space-x-3 p-3 rounded-lg ${
                        alert.severity === 'critical' ? 'bg-red-50 border-red-200' :
                        alert.severity === 'warning' ? 'bg-yellow-50 border-yellow-200' :
                        'bg-blue-50 border-blue-200'
                      }`}>
                        <AlertTriangle className={`w-5 h-5 mt-0.5 ${
                          alert.severity === 'critical' ? 'text-red-600' :
                          alert.severity === 'warning' ? 'text-yellow-600' :
                          'text-blue-600'
                        }`} />
                        <div className="flex-1">
                          <h4 className="font-medium text-sm">{alert.message}</h4>
                          {alert.actionRequired && (
                            <p className="text-xs text-muted-foreground mt-1">Action: {alert.actionRequired}</p>
                          )}
                          <Badge variant="outline" className="mt-2 text-xs">
                            {alert.affectedItems} items affected
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* AI Recommendations */}
            {analytics?.recommendations && analytics.recommendations.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Brain className="w-5 h-5 text-purple-600" />
                    <span>Smart Recommendations</span>
                    <Badge variant="secondary">{analytics.recommendations.length}</Badge>
                  </CardTitle>
                  <CardDescription>GPT-4 powered inventory optimization suggestions</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {analytics.recommendations.slice(0, 8).map((rec: any, index: number) => (
                      <div key={index} className="flex items-start space-x-3 p-4 rounded-lg border" data-testid={`recommendation-${index}`}>
                        <div className={`w-3 h-3 rounded-full mt-1 ${
                          rec.priority === 'high' ? 'bg-red-500' :
                          rec.priority === 'medium' ? 'bg-yellow-500' :
                          'bg-green-500'
                        }`} />
                        <div className="flex-1">
                          <div className="flex items-center justify-between mb-2">
                            <h4 className="font-semibold text-sm">{rec.productName || rec.sku}</h4>
                            <Badge variant={rec.priority === 'high' ? 'destructive' : rec.priority === 'medium' ? 'default' : 'secondary'} className="text-xs">
                              {rec.priority}
                            </Badge>
                          </div>
                          
                          {/* Clear Action Recommendation */}
                          <div className="mb-2">
                            <p className="font-medium text-sm text-blue-700">
                              💡 {rec.recommendation}
                            </p>
                          </div>
                          
                          {/* Clear Business Reasoning */}
                          <p className="text-xs text-gray-600 mb-3">{rec.businessReasoning}</p>
                          
                          {/* Cost/Savings Information */}
                          <div className="flex flex-wrap gap-2 text-xs">
                            {rec.estimatedCost && (
                              <span className="bg-orange-100 text-orange-800 px-2 py-1 rounded">
                                💰 {rec.estimatedCost}
                              </span>
                            )}
                            {rec.estimatedSavings && (
                              <span className="bg-green-100 text-green-800 px-2 py-1 rounded">
                                💵 Saves: {rec.estimatedSavings}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Usage Patterns */}
            {analytics?.usagePatterns && analytics.usagePatterns.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <TrendingUp className="w-5 h-5 text-green-600" />
                    <span>Usage Patterns</span>
                    <Badge variant="secondary">Last 30 Days</Badge>
                  </CardTitle>
                  <CardDescription>AI-detected inventory usage trends</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {analytics.usagePatterns.slice(0, 10).map((pattern, index) => (
                      <div key={index} className="flex items-center justify-between p-3 rounded-lg bg-gray-50">
                        <div className="flex items-center space-x-3">
                          <div className="flex items-center space-x-2">
                            {pattern.trend === 'increasing' ? (
                              <TrendingUp className="w-4 h-4 text-green-600" />
                            ) : pattern.trend === 'decreasing' ? (
                              <TrendingDown className="w-4 h-4 text-red-600" />
                            ) : (
                              <Activity className="w-4 h-4 text-gray-600" />
                            )}
                            <span className="text-sm font-medium">{pattern.productName}</span>
                          </div>
                        </div>
                        <div className="text-right text-xs space-y-1">
                          <div className={`font-bold ${
                            pattern.usageChange > 0 ? 'text-green-600' : 
                            pattern.usageChange < 0 ? 'text-red-600' : 
                            'text-gray-600'
                          }`}>
                            {pattern.usageChange > 0 ? '+' : ''}{pattern.usageChange}%
                          </div>
                          <div className="text-muted-foreground">
                            Stock: {pattern.currentStock} | Reorder: {pattern.reorderPoint}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {!analytics && !analyticsLoading && selectedSystemId && !analyticsError && (
              <Card>
                <CardContent className="flex items-center justify-center py-8">
                  <div className="text-center">
                    <Brain className="w-12 h-12 text-gray-400 mx-auto mb-2" />
                    <p className="text-muted-foreground">No analytics data available yet.</p>
                    <p className="text-xs text-muted-foreground">Start scanning products to generate insights!</p>
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="inventory" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>
                  {selectedSystemId && selectedSystem 
                    ? `Local Inventory - ${selectedSystem.systemName}`
                    : 'Business Inventory - All Locations'
                  }
                </CardTitle>
                <CardDescription>
                  {selectedSystemId && selectedSystem
                    ? 'Products and stock levels at this location'
                    : 'All products and stock levels across mobile devices and AI PC systems'
                  }
                </CardDescription>
              </CardHeader>
              <CardContent>
                {inventoryLoading ? (
                  <div className="space-y-2">
                    {Array.from({ length: 3 }).map((_, i) => (
                      <div key={i} className="h-16 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
                    ))}
                  </div>
                ) : inventory.length === 0 ? (
                  <div className="text-center py-8">
                    <Package className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground">No inventory items found</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {inventory.map(item => (
                      <Card key={item.id} className="overflow-hidden hover:shadow-lg transition-shadow" data-testid={`inventory-item-${item.id}`}>
                        <div className="relative">
                          {/* Product Image */}
                          <div className="aspect-video bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-800 dark:to-gray-700 flex items-center justify-center relative overflow-hidden">
                            {item.scannedImageData ? (
                              <img 
                                src={item.scannedImageData} 
                                alt={item.productName}
                                className="w-full h-full object-cover"
                                onError={(e) => {
                                  e.currentTarget.style.display = 'none';
                                  e.currentTarget.nextElementSibling?.classList.remove('hidden');
                                }}
                              />
                            ) : null}
                            <Package className={`h-12 w-12 text-gray-400 ${item.scannedImageData ? 'hidden' : ''}`} />
                            {/* Source Badge */}
                            <div className="absolute top-2 right-2">
                              {item.aiPcSystemId ? (
                                <Badge variant="secondary" className="text-xs bg-blue-100 text-blue-700 border border-blue-200">
                                  <Monitor className="h-3 w-3 mr-1" />
                                  AI PC
                                </Badge>
                              ) : (
                                <Badge variant="secondary" className="text-xs bg-purple-100 text-purple-700 border border-purple-200">
                                  📱 Mobile
                                </Badge>
                              )}
                            </div>
                            {/* Low Stock Alert */}
                            {item.quantityOnHand <= item.reorderPoint && (
                              <div className="absolute top-2 left-2">
                                <Badge variant="destructive" className="text-xs">
                                  <AlertTriangle className="h-3 w-3 mr-1" />
                                  Low Stock
                                </Badge>
                              </div>
                            )}
                          </div>
                          
                          <CardContent className="p-4">
                            {/* Product Title */}
                            <div className="mb-3">
                              <h3 className="font-semibold text-lg truncate text-gray-900 dark:text-white" title={item.productName}>
                                {item.productName}
                              </h3>
                              <div className="flex items-center justify-between mt-1">
                                <span className="text-sm text-muted-foreground">
                                  {item.brand || 'Unknown Brand'}
                                </span>
                                <div className="flex items-center gap-1">
                                  <span className="text-2xl font-bold text-green-600">
                                    {item.quantityOnHand}
                                  </span>
                                  <span className="text-sm text-muted-foreground">in stock</span>
                                </div>
                              </div>
                            </div>

                            {/* Price Section */}
                            <div className="mb-3 p-2 bg-gray-50 dark:bg-gray-800 rounded">
                              <div className="flex items-center justify-between">
                                <span className="text-sm text-muted-foreground">Unit Cost:</span>
                                <span className="font-semibold text-lg">
                                  ${item.costPrice ? parseFloat(item.costPrice.toString()).toFixed(2) : '0.00'}
                                </span>
                              </div>
                              <div className="flex items-center justify-between text-xs text-muted-foreground mt-1">
                                <span>Total Value:</span>
                                <span className="font-medium">
                                  ${((parseFloat(item.costPrice?.toString() || '0') || 0) * item.quantityOnHand).toFixed(2)}
                                </span>
                              </div>
                            </div>

                            {/* Product Details */}
                            <div className="space-y-2 text-sm">
                              <div className="flex items-center justify-between">
                                <span className="text-muted-foreground">SKU:</span>
                                <span className="font-mono text-xs bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded">
                                  {item.sku}
                                </span>
                              </div>
                              <div className="flex items-center justify-between">
                                <span className="text-muted-foreground">Location:</span>
                                <span className="font-medium">{item.location}</span>
                              </div>
                              {item.category && (
                                <div className="flex items-center justify-between">
                                  <span className="text-muted-foreground">Category:</span>
                                  <span className="capitalize">{item.category}</span>
                                </div>
                              )}
                              <div className="flex items-center justify-between">
                                <span className="text-muted-foreground">Reorder Point:</span>
                                <span className="font-medium">{item.reorderPoint}</span>
                              </div>
                            </div>

                            {/* Quick Actions */}
                            <div className="flex gap-2 mt-4">
                              <Button 
                                variant="outline" 
                                size="sm" 
                                className="flex-1 text-xs"
                                onClick={() => {
                                  setEditingInventoryItem(item);
                                  editInventoryForm.reset({
                                    productName: item.productName,
                                    brand: item.brand || "",
                                    category: item.category || "",
                                    costPrice: item.costPrice?.toString() || "",
                                    sellPrice: item.sellPrice?.toString() || "",
                                    reorderPoint: item.reorderPoint || 0,
                                  });
                                  setIsEditInventoryDialogOpen(true);
                                }}
                                data-testid={`button-edit-${item.id}`}
                              >
                                <Edit className="h-3 w-3 mr-1" />
                                Edit
                              </Button>
                              <Button 
                                variant="outline" 
                                size="sm" 
                                className="flex-1 text-xs"
                                onClick={() => {
                                  setRestockingItem(item);
                                  restockForm.reset({ quantityToAdd: 1 });
                                  setIsRestockDialogOpen(true);
                                }}
                                data-testid={`button-restock-${item.id}`}
                              >
                                <Plus className="h-3 w-3 mr-1" />
                                Restock
                              </Button>
                              <Button 
                                variant="outline" 
                                size="sm" 
                                className="flex-1 text-xs text-red-600 hover:text-red-700 hover:bg-red-50"
                                onClick={() => {
                                  setItemToDelete(item);
                                  setDeleteConfirmOpen(true);
                                }}
                                data-testid={`button-delete-${item.id}`}
                              >
                                <Trash2 className="h-3 w-3 mr-1" />
                                Delete
                              </Button>
                            </div>
                          </CardContent>
                        </div>
                      </Card>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="requests" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>VILS Scan Requests - {selectedSystem.systemName}</CardTitle>
                <CardDescription>Mobile app scan requests processed by this AI PC</CardDescription>
              </CardHeader>
              <CardContent>
                {requestsLoading ? (
                  <div className="space-y-2">
                    {Array.from({ length: 3 }).map((_, i) => (
                      <div key={i} className="h-16 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
                    ))}
                  </div>
                ) : scanRequests.length === 0 ? (
                  <div className="text-center py-8">
                    <Activity className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground">No scan requests found</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {scanRequests.map(request => (
                      <div key={request.id} className="flex items-center justify-between p-4 border rounded-lg" data-testid={`scan-request-${request.id}`}>
                        <div>
                          <div className="flex items-center gap-2">
                            <Badge className={getStatusColor(request.status)}>{request.status}</Badge>
                            <span className="text-sm text-muted-foreground">
                              {new Date(request.requestTimestamp).toLocaleString()}
                            </span>
                          </div>
                          <p className="text-sm text-muted-foreground mt-1">User: {request.mobile_user_id}</p>
                        </div>
                        <div className="text-right">
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => {
                              setSelectedScanRequest(request);
                              setIsScanDetailsDialogOpen(true);
                            }}
                            data-testid={`button-view-details-${request.id}`}
                          >
                            View Details
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="orders" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Supply Orders - {selectedSystem.systemName}</CardTitle>
                <CardDescription>Automated and manual supply orders for this location</CardDescription>
              </CardHeader>
              <CardContent>
                {ordersLoading ? (
                  <div className="space-y-2">
                    {Array.from({ length: 3 }).map((_, i) => (
                      <div key={i} className="h-16 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
                    ))}
                  </div>
                ) : supplyOrders.length === 0 ? (
                  <div className="text-center py-8">
                    <Truck className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground">No supply orders found</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {supplyOrders.map(order => (
                      <div key={order.id} className="flex items-center justify-between p-4 border rounded-lg" data-testid={`supply-order-${order.id}`}>
                        <div>
                          <h4 className="font-medium">Order #{order.orderNumber}</h4>
                          <div className="flex items-center gap-2 mt-1">
                            <Badge className={getStatusColor(order.orderStatus)}>{order.orderStatus}</Badge>
                            <span className="text-sm text-muted-foreground">
                              {new Date(order.createdAt).toLocaleString()}
                            </span>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-lg font-semibold">{order.currency} {order.totalAmount}</div>
                          <Button variant="outline" size="sm" className="mt-1">
                            View Order
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="sales" className="space-y-4">
            <SalesHistoryContent user={user} />
          </TabsContent>

          <TabsContent value="system" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>System Information - {selectedSystem.systemName}</CardTitle>
                <CardDescription>Hardware specs and configuration details</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4 md:grid-cols-2">
                  <div>
                    <h4 className="font-medium mb-2">System Details</h4>
                    <dl className="space-y-2 text-sm">
                      <div className="flex flex-col sm:flex-row sm:justify-between gap-1 sm:gap-0">
                        <dt className="text-muted-foreground">Business:</dt>
                        <dd className="font-medium break-words">{user?.companyName || 'Mitchell\'s second hand'}</dd>
                      </div>
                      <div className="flex flex-col sm:flex-row sm:justify-between gap-1 sm:gap-0">
                        <dt className="text-muted-foreground">Location:</dt>
                        <dd className="break-words">{selectedSystem.location}</dd>
                      </div>
                      <div className="flex flex-col sm:flex-row sm:justify-between gap-1 sm:gap-0">
                        <dt className="text-muted-foreground">Status:</dt>
                        <dd>
                          <Badge className={getStatusColor(selectedSystem.status)}>
                            {selectedSystem.status}
                          </Badge>
                        </dd>
                      </div>
                      <div className="flex flex-col sm:flex-row sm:justify-between gap-1 sm:gap-0">
                        <dt className="text-muted-foreground">IP Address:</dt>
                        <dd className="font-mono text-xs break-all">{selectedSystem.ipAddress || 'N/A'}</dd>
                      </div>
                    </dl>
                  </div>
                  <div>
                    <h4 className="font-medium mb-2">Connection Status</h4>
                    <dl className="space-y-2 text-sm">
                      <div className="flex flex-col sm:flex-row sm:justify-between gap-1 sm:gap-0">
                        <dt className="text-muted-foreground">Last Heartbeat:</dt>
                        <dd className="break-words">{new Date(selectedSystem.lastHeartbeat).toLocaleString()}</dd>
                      </div>
                      <div className="flex flex-col sm:flex-row sm:justify-between gap-1 sm:gap-0">
                        <dt className="text-muted-foreground">Online Status:</dt>
                        <dd>
                          <Badge variant={isOnline(selectedSystem.lastHeartbeat) ? "default" : "destructive"}>
                            {isOnline(selectedSystem.lastHeartbeat) ? 'Online' : 'Offline'}
                          </Badge>
                        </dd>
                      </div>
                      <div className="flex flex-col sm:flex-row sm:justify-between gap-1 sm:gap-0">
                        <dt className="text-muted-foreground">Created:</dt>
                        <dd className="break-words">{new Date(selectedSystem.createdAt).toLocaleDateString()}</dd>
                      </div>
                    </dl>
                  </div>
                </div>
                <div className="border-t pt-4">
                  <h4 className="font-medium mb-2">API Access</h4>
                  <p className="text-sm text-muted-foreground mb-2">API Key for system integration:</p>
                  <div className="flex items-center gap-2">
                    <code className="bg-muted p-2 rounded text-xs flex-1 font-mono">
                      {selectedSystem.apiKey}
                    </code>
                    <Button variant="outline" size="sm">
                      Copy
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      )}

      {/* Empty State */}
      {aiPcSystems.length === 0 && (
        <Card>
          <CardContent className="text-center py-12">
            <Monitor className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">No AI PC Systems Registered</h3>
            <p className="text-muted-foreground mb-4">
              Set up your first AI PC system to start using VILS for inventory management and logistics coordination.
            </p>
            <Button onClick={() => setLocation("/manufacturer")}>
              <Plus className="h-4 w-4 mr-2" />
              Add AI PC System
            </Button>
          </CardContent>
        </Card>
      )}

      {/* AI PC System Creation Dialog */}
      <Dialog open={isCreateSystemDialogOpen} onOpenChange={setIsCreateSystemDialogOpen}>
        <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Add New System</DialogTitle>
            <DialogDescription>
              Choose between mobile device (perfect for small startups) or AI PC system (for large inventories)
            </DialogDescription>
          </DialogHeader>
          <Form {...systemForm}>
            <form onSubmit={systemForm.handleSubmit((data) => createSystemMutation.mutate(data))} className="space-y-4">
              <FormField
                control={systemForm.control}
                name="systemType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>System Type</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger data-testid="select-system-type">
                          <SelectValue placeholder="Choose system type" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="mobile_device">
                          📱 Mobile Device (Small Business)
                        </SelectItem>
                        <SelectItem value="ai_pc">
                          🖥️ AI PC System (Large Inventory)
                        </SelectItem>
                      </SelectContent>
                    </Select>
                    <p className="text-xs text-muted-foreground mt-1">
                      {field.value === 'mobile_device' 
                        ? '✨ Perfect for startups and small businesses with <100 items'
                        : '🏢 Ideal for warehouses and large businesses with 1000+ items'
                      }
                    </p>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={systemForm.control}
                name="systemName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>System Name</FormLabel>
                    <FormControl>
                      <Input placeholder={systemForm.watch('systemType') === 'mobile_device' ? 'e.g., My iPhone 15' : 'e.g., Main Warehouse PC'} {...field} data-testid="input-system-name" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={systemForm.control}
                name="location"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Location</FormLabel>
                    <FormControl>
                      <Input placeholder={systemForm.watch('systemType') === 'mobile_device' ? 'e.g., Home Office or Store' : 'e.g., Warehouse Bay 3'} {...field} data-testid="input-location" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={systemForm.control}
                name="status"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Status</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger data-testid="select-status">
                          <SelectValue placeholder="Select status" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="active">Active</SelectItem>
                        <SelectItem value="inactive">Inactive</SelectItem>
                        <SelectItem value="maintenance">Maintenance</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={systemForm.control}
                name="ipAddress"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>IP Address (Optional)</FormLabel>
                    <FormControl>
                      <Input placeholder="192.168.1.100" {...field} data-testid="input-ip" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="flex justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsCreateSystemDialogOpen(false)}
                  data-testid="button-cancel-system"
                >
                  Cancel
                </Button>
                <Button 
                  type="submit" 
                  disabled={createSystemMutation.isPending}
                  data-testid="button-create-system"
                >
                  {createSystemMutation.isPending ? "Creating..." : "Create System"}
                </Button>
              </div>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      {/* AI PC System Edit Dialog */}
      <Dialog open={isEditSystemDialogOpen} onOpenChange={setIsEditSystemDialogOpen}>
        <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit AI PC System</DialogTitle>
            <DialogDescription>
              Update system configuration and settings
            </DialogDescription>
          </DialogHeader>
          <Form {...editForm}>
            <form onSubmit={editForm.handleSubmit(handleEditSubmit)} className="space-y-4">
              <FormField
                control={editForm.control}
                name="systemName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>System Name</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., Main Warehouse PC" {...field} data-testid="edit-input-system-name" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={editForm.control}
                name="location"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Location</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., Warehouse Bay 3" {...field} data-testid="edit-input-location" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={editForm.control}
                name="status"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Status</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger data-testid="edit-select-status">
                          <SelectValue placeholder="Select status" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="active">Active</SelectItem>
                        <SelectItem value="inactive">Inactive</SelectItem>
                        <SelectItem value="maintenance">Maintenance</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={editForm.control}
                name="ipAddress"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>IP Address (Optional)</FormLabel>
                    <FormControl>
                      <Input placeholder="192.168.1.100" {...field} data-testid="edit-input-ip" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="flex justify-end space-x-2 pt-4">
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={() => setIsEditSystemDialogOpen(false)}
                  data-testid="button-cancel-edit"
                >
                  Cancel
                </Button>
                <Button 
                  type="submit" 
                  disabled={updateSystemMutation.isPending}
                  data-testid="button-save-edit"
                >
                  {updateSystemMutation.isPending ? 'Updating...' : 'Update System'}
                </Button>
              </div>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      {/* Scan Request Details Dialog */}
      <Dialog open={isScanDetailsDialogOpen} onOpenChange={setIsScanDetailsDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Scan Request Details</DialogTitle>
            <DialogDescription>
              Detailed information about this employee scan request
            </DialogDescription>
          </DialogHeader>
          {selectedScanRequest && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h4 className="font-medium mb-2">Request Information</h4>
                  <dl className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <dt className="text-muted-foreground">Request ID:</dt>
                      <dd className="font-mono">#{selectedScanRequest.id}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-muted-foreground">Status:</dt>
                      <dd>
                        <Badge className={getStatusColor(selectedScanRequest.status)}>
                          {selectedScanRequest.status}
                        </Badge>
                      </dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-muted-foreground">User ID:</dt>
                      <dd className="font-mono text-xs">{selectedScanRequest.mobile_user_id}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-muted-foreground">Timestamp:</dt>
                      <dd>{new Date(selectedScanRequest.created_at).toLocaleString()}</dd>
                    </div>
                  </dl>
                </div>
                <div>
                  <h4 className="font-medium mb-2">Processing Info</h4>
                  <dl className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <dt className="text-muted-foreground">Started:</dt>
                      <dd>{selectedScanRequest.processing_started ? new Date(selectedScanRequest.processing_started).toLocaleString() : 'Not started'}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-muted-foreground">Completed:</dt>
                      <dd>{selectedScanRequest.processing_completed ? new Date(selectedScanRequest.processing_completed).toLocaleString() : 'Not completed'}</dd>
                    </div>
                  </dl>
                </div>
              </div>
              
              {/* Scan Data */}
              {selectedScanRequest.request_data && (
                <div>
                  <h4 className="font-medium mb-2">Scan Data</h4>
                  <div className="bg-muted p-4 rounded-lg">
                    <pre className="text-xs overflow-auto max-h-40">
                      {JSON.stringify(selectedScanRequest.request_data, null, 2)}
                    </pre>
                  </div>
                </div>
              )}
              
              {/* Response Data */}
              {selectedScanRequest.response && (
                <div>
                  <h4 className="font-medium mb-2">Response</h4>
                  <div className="bg-muted p-4 rounded-lg">
                    <pre className="text-xs overflow-auto max-h-40">
                      {JSON.stringify(selectedScanRequest.response, null, 2)}
                    </pre>
                  </div>
                </div>
              )}
              
              <div className="flex justify-end gap-2 pt-4">
                <Button 
                  variant="outline" 
                  onClick={() => setIsScanDetailsDialogOpen(false)}
                >
                  Close
                </Button>
                {selectedScanRequest.status === 'pending' && (
                  <Button 
                    onClick={() => processScanRequestMutation.mutate(selectedScanRequest.id)}
                    disabled={processScanRequestMutation.isPending}
                  >
                    {processScanRequestMutation.isPending ? 'Processing...' : 'Process Request'}
                  </Button>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteConfirmOpen} onOpenChange={setDeleteConfirmOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Inventory Item</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete "{itemToDelete?.productName}" from your inventory? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-end gap-2 pt-4">
            <Button
              variant="outline"
              onClick={() => setDeleteConfirmOpen(false)}
              data-testid="button-cancel-delete"
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                if (itemToDelete) {
                  deleteInventoryMutation.mutate(itemToDelete.id);
                }
              }}
              disabled={deleteInventoryMutation.isPending}
              data-testid="button-confirm-delete"
            >
              {deleteInventoryMutation.isPending ? "Deleting..." : "Delete"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Edit Inventory Dialog */}
      <Dialog open={isEditInventoryDialogOpen} onOpenChange={setIsEditInventoryDialogOpen}>
        <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Inventory Item</DialogTitle>
            <DialogDescription>
              Update the details for "{editingInventoryItem?.productName}".
            </DialogDescription>
          </DialogHeader>
          <Form {...editInventoryForm}>
            <form onSubmit={editInventoryForm.handleSubmit((data) => {
              if (editingInventoryItem) {
                editInventoryMutation.mutate({ id: editingInventoryItem.id, data });
              }
            })} className="space-y-4">
              <FormField
                control={editInventoryForm.control}
                name="productName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Product Name</FormLabel>
                    <FormControl>
                      <Input {...field} data-testid="input-edit-product-name" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={editInventoryForm.control}
                name="brand"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Brand</FormLabel>
                    <FormControl>
                      <Input {...field} data-testid="input-edit-brand" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={editInventoryForm.control}
                name="category"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Category</FormLabel>
                    <FormControl>
                      <Input {...field} data-testid="input-edit-category" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={editInventoryForm.control}
                  name="costPrice"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Cost Price</FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="0.00" data-testid="input-edit-cost-price" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={editInventoryForm.control}
                  name="sellPrice"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Sell Price</FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="0.00" data-testid="input-edit-sell-price" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <FormField
                control={editInventoryForm.control}
                name="reorderPoint"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Reorder Point</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        {...field}
                        onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                        data-testid="input-edit-reorder-point"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="flex justify-end gap-2 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsEditInventoryDialogOpen(false)}
                  data-testid="button-cancel-edit"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={editInventoryMutation.isPending}
                  data-testid="button-save-edit"
                >
                  {editInventoryMutation.isPending ? "Saving..." : "Save Changes"}
                </Button>
              </div>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      {/* Restock Dialog */}
      <Dialog open={isRestockDialogOpen} onOpenChange={setIsRestockDialogOpen}>
        <DialogContent className="max-w-sm max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Restock Inventory</DialogTitle>
            <DialogDescription>
              Add quantity to "{restockingItem?.productName}". Current stock: {restockingItem?.currentQuantity}
            </DialogDescription>
          </DialogHeader>
          <Form {...restockForm}>
            <form onSubmit={restockForm.handleSubmit((data) => {
              if (restockingItem) {
                restockInventoryMutation.mutate({ id: restockingItem.id, quantityToAdd: data.quantityToAdd });
              }
            })} className="space-y-4">
              <FormField
                control={restockForm.control}
                name="quantityToAdd"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Quantity to Add</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        min="1"
                        {...field}
                        onChange={(e) => field.onChange(parseInt(e.target.value) || 1)}
                        data-testid="input-restock-quantity"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="flex justify-end gap-2 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsRestockDialogOpen(false)}
                  data-testid="button-cancel-restock"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={restockInventoryMutation.isPending}
                  data-testid="button-confirm-restock"
                >
                  {restockInventoryMutation.isPending ? "Restocking..." : "Add Stock"}
                </Button>
              </div>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// Sales History Content Component
interface SalesHistoryContentProps {
  user: any;
}

function SalesHistoryContent({ user }: SalesHistoryContentProps) {
  // Fetch sales history
  const { data: salesHistory, isLoading: isSalesLoading, error: salesError } = useQuery({
    queryKey: ['/api/vils/sales-history'],
  });

  // Fetch total revenue
  const { data: revenueData, isLoading: isRevenueLoading, error: revenueError } = useQuery({
    queryKey: ['/api/vils/sales-revenue'],
  });

  if (isSalesLoading || isRevenueLoading) {
    return <div className="text-center py-8">Loading sales history...</div>;
  }

  if (salesError || revenueError) {
    return (
      <div className="text-center py-8 text-red-600">
        <p>Error loading sales data. Please try again.</p>
      </div>
    );
  }

  const totalRevenue = parseFloat(revenueData?.totalRevenue || '0');
  const salesArray = Array.isArray(salesHistory) ? salesHistory : [];
  const totalSales = salesArray.length || 0;
  const totalItemsSold = salesArray.reduce((sum: number, sale: any) => sum + (sale.quantitySold || 0), 0);

  return (
    <div className="space-y-4">
      {/* Sales Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <TrendingUp className="w-8 h-8 text-green-600" />
              <div>
                <p className="text-sm text-muted-foreground">Total Revenue</p>
                <p className="text-2xl font-bold text-green-600">${totalRevenue.toFixed(2)}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <Target className="w-8 h-8 text-blue-600" />
              <div>
                <p className="text-sm text-muted-foreground">Total Sales</p>
                <p className="text-2xl font-bold text-blue-600">{totalSales}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <Package className="w-8 h-8 text-purple-600" />
              <div>
                <p className="text-sm text-muted-foreground">Items Sold</p>
                <p className="text-2xl font-bold text-purple-600">{totalItemsSold}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Sales History Table */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Sales</CardTitle>
          <CardDescription>Your sales transaction history</CardDescription>
        </CardHeader>
        <CardContent>
          {!salesArray || salesArray.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Package className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>No sales recorded yet</p>
              <p className="text-sm">Sales will appear here when you sell items from inventory</p>
            </div>
          ) : (
            <div className="space-y-3">
              {salesArray.map((sale: any, index: number) => (
                <div 
                  key={sale.id} 
                  className="flex flex-col md:flex-row md:items-center justify-between p-4 border rounded-lg bg-muted/30"
                  data-testid={`sale-record-${sale.id}`}
                >
                  <div className="flex-1">
                    <div className="flex flex-col md:flex-row md:items-center gap-2 mb-2 md:mb-0">
                      <h4 className="font-medium text-sm md:text-base" data-testid={`sale-product-${sale.id}`}>
                        {sale.productName}
                      </h4>
                      <Badge variant="outline" className="w-fit text-xs">
                        {sale.brand}
                      </Badge>
                      <Badge variant="secondary" className="w-fit text-xs bg-purple-100 text-purple-700">
                        📱 Mobile
                      </Badge>
                    </div>
                    <div className="flex flex-col md:flex-row gap-2 md:gap-4 text-xs md:text-sm text-muted-foreground">
                      <span data-testid={`sale-quantity-${sale.id}`}>Qty: {sale.quantitySold}</span>
                      <span data-testid={`sale-date-${sale.id}`}>
                        {new Date(sale.createdAt).toLocaleDateString()} at {new Date(sale.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  </div>
                  <div className="flex flex-col items-end mt-2 md:mt-0">
                    <div className="text-lg font-bold text-green-600" data-testid={`sale-total-${sale.id}`}>
                      ${parseFloat(sale.totalAmount || '0').toFixed(2)}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      ${parseFloat(sale.unitPrice || '0').toFixed(2)} each
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}