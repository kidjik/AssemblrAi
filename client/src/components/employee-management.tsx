import React, { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Plus, UserPlus, Settings, Activity, Mail, Trash2, Edit, CheckCircle, XCircle, Key, Copy, RotateCcw } from "lucide-react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import type { Employee, AiPcSystem } from "@shared/schema";

// Employee form schema
const employeeFormSchema = z.object({
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  email: z.string().email("Please enter a valid email address"),
  phoneNumber: z.string().optional(),
  position: z.string().optional(),
  department: z.string().optional(),
  accessLevel: z.enum(["standard", "supervisor", "manager"]),
  assignedAiPcIds: z.array(z.number()).default([]),
  permissions: z.array(z.string()).default(["scan", "view_inventory"]),
  workSchedule: z.object({
    startTime: z.string().optional(),
    endTime: z.string().optional(),
    daysOfWeek: z.array(z.string()).optional(),
  }).optional(),
});

type EmployeeFormData = z.infer<typeof employeeFormSchema>;

interface EmployeeManagementProps {
  businessId: string;
}

export function EmployeeManagement({ businessId }: EmployeeManagementProps) {
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  const [generatedCredentials, setGeneratedCredentials] = useState<{username: string, temporaryPassword: string} | null>(null);
  const [isCredentialsDialogOpen, setIsCredentialsDialogOpen] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { user } = useAuth();

  // Fetch employees
  const { data: employees = [], isLoading: isLoadingEmployees } = useQuery({
    queryKey: ['/api/vils/employees', businessId],
    queryFn: () => apiRequest(`/api/vils/employees?businessId=${businessId}`),
    enabled: !!businessId,
  }) as { data: Employee[], isLoading: boolean };

  // Fetch AI PC systems for assignment
  const { data: aiPcSystems = [] } = useQuery({
    queryKey: ['/api/vils/ai-pc-systems', businessId],
    queryFn: () => apiRequest(`/api/vils/ai-pc-systems?businessId=${businessId}`),
    enabled: !!businessId,
  }) as { data: AiPcSystem[] };

  // Create employee mutation
  const createEmployeeMutation = useMutation({
    mutationFn: async (data: EmployeeFormData) => {
      return apiRequest('/api/vils/employees', 'POST', { ...data, businessId });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/vils/employees'] });
      setIsCreateDialogOpen(false);
      toast({
        title: "Success",
        description: "Employee created successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create employee",
        variant: "destructive",
      });
    },
  });

  // Update employee mutation
  const updateEmployeeMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: Partial<Employee> }) => {
      return apiRequest(`/api/vils/employees/${id}`, 'PUT', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/vils/employees'] });
      toast({
        title: "Success",
        description: "Employee updated successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update employee",
        variant: "destructive",
      });
    },
  });

  // Delete employee mutation
  const deleteEmployeeMutation = useMutation({
    mutationFn: async (employeeId: number) => {
      return apiRequest(`/api/vils/employees/${employeeId}`, 'DELETE');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/vils/employees'] });
      toast({
        title: "Success",
        description: "Employee deleted successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to delete employee",
        variant: "destructive",
      });
    },
  });

  // Generate credentials mutation
  const generateCredentialsMutation = useMutation({
    mutationFn: async (employeeId: number) => {
      return apiRequest(`/api/vils/employees/${employeeId}/generate-credentials`, 'POST');
    },
    onSuccess: (data: {username: string, temporaryPassword: string}) => {
      setGeneratedCredentials(data);
      setIsCredentialsDialogOpen(true);
      queryClient.invalidateQueries({ queryKey: ['/api/vils/employees'] });
      toast({
        title: "Success",
        description: "Login credentials generated successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to generate credentials",
        variant: "destructive",
      });
    },
  });

  // Reset password mutation
  const resetPasswordMutation = useMutation({
    mutationFn: async (employeeId: number) => {
      return apiRequest(`/api/vils/employees/${employeeId}/reset-password`, 'POST');
    },
    onSuccess: (data: {temporaryPassword: string}, variables: number) => {
      // For password reset, username stays the same (their email)
      const currentEmployee = employees.find(emp => emp.id === variables);
      setGeneratedCredentials({
        username: currentEmployee?.email || 'Email address', 
        temporaryPassword: data.temporaryPassword
      });
      setIsCredentialsDialogOpen(true);
      toast({
        title: "Success",
        description: "Password reset successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to reset password",
        variant: "destructive",
      });
    },
  });

  // Send invitation mutation
  const sendInvitationMutation = useMutation({
    mutationFn: async (employeeId: number) => {
      return apiRequest(`/api/vils/employees/${employeeId}/send-invitation`, 'POST');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/vils/employees'] });
      toast({
        title: "Success",
        description: "Invitation sent successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to send invitation",
        variant: "destructive",
      });
    },
  });

  // Assign/unassign AI PC mutations
  const assignAiPcMutation = useMutation({
    mutationFn: async ({ employeeId, aiPcId }: { employeeId: number; aiPcId: number }) => {
      return apiRequest(`/api/vils/employees/${employeeId}/assign-aipc/${aiPcId}`, 'POST');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/vils/employees'] });
      toast({
        title: "Success",
        description: "AI PC assigned successfully",
      });
    },
  });

  const unassignAiPcMutation = useMutation({
    mutationFn: async ({ employeeId, aiPcId }: { employeeId: number; aiPcId: number }) => {
      return apiRequest(`/api/vils/employees/${employeeId}/assign-aipc/${aiPcId}`, 'DELETE');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/vils/employees'] });
      toast({
        title: "Success",
        description: "AI PC unassigned successfully",
      });
    },
  });

  const form = useForm<EmployeeFormData>({
    resolver: zodResolver(employeeFormSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      phoneNumber: "",
      position: "",
      department: "",
      accessLevel: "standard",
      assignedAiPcIds: [],
      permissions: ["scan", "view_inventory"],
      workSchedule: {
        startTime: "",
        endTime: "",
        daysOfWeek: [],
      },
    },
  });

  // Edit form with pre-populated data
  const editForm = useForm<EmployeeFormData>({
    resolver: zodResolver(employeeFormSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      phoneNumber: "",
      position: "",
      department: "",
      accessLevel: "standard",
      assignedAiPcIds: [],
      permissions: ["scan", "view_inventory"],
      workSchedule: {
        startTime: "",
        endTime: "",
        daysOfWeek: [],
      },
    },
  });

  const handleCreateEmployee = (data: EmployeeFormData) => {
    createEmployeeMutation.mutate(data);
  };

  const handleEditEmployee = (data: EmployeeFormData) => {
    if (selectedEmployee) {
      updateEmployeeMutation.mutate({ 
        id: selectedEmployee.id, 
        data: { 
          ...data, 
          businessId: selectedEmployee.businessId 
        } 
      });
      setSelectedEmployee(null);
    }
  };

  // Pre-populate edit form when employee is selected
  const openEditDialog = (employee: Employee) => {
    setSelectedEmployee(employee);
    editForm.reset({
      firstName: employee.firstName,
      lastName: employee.lastName,
      email: employee.email,
      phoneNumber: employee.phoneNumber || "",
      position: employee.position || "",
      department: employee.department || "",
      accessLevel: employee.accessLevel as "standard" | "supervisor" | "manager",
      assignedAiPcIds: employee.assignedAiPcIds || [],
      permissions: employee.permissions || ["scan", "view_inventory"],
      workSchedule: employee.workSchedule || {
        startTime: "",
        endTime: "",
        daysOfWeek: [],
      },
    });
  };

  const handleDeleteEmployee = (employeeId: number) => {
    if (confirm("Are you sure you want to delete this employee?")) {
      deleteEmployeeMutation.mutate(employeeId);
    }
  };

  const getStatusBadge = (employee: Employee) => {
    if (employee.status === "active") {
      return <Badge variant="default" className="bg-green-100 text-green-800">Active</Badge>;
    } else if (employee.status === "inactive") {
      return <Badge variant="secondary">Inactive</Badge>;
    } else {
      return <Badge variant="destructive">Suspended</Badge>;
    }
  };

  const getInvitationStatus = (employee: Employee) => {
    if (employee.invitationAccepted) {
      return <Badge variant="default" className="bg-blue-100 text-blue-800">Accepted</Badge>;
    } else if (employee.invitationSent) {
      return <Badge variant="outline">Sent</Badge>;
    } else {
      return <Badge variant="secondary">Not Sent</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
        <div className="flex-1">
          <h2 className="text-2xl font-bold tracking-tight">Employee Management</h2>
          <p className="text-muted-foreground">
            Create and manage employee accounts with AI PC assignments
          </p>
        </div>
        <div className="flex-shrink-0">
          <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
            <DialogTrigger asChild>
              <Button data-testid="button-create-employee" className="w-full sm:w-auto">
                <UserPlus className="h-4 w-4 mr-2" />
                Add Employee
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Create New Employee</DialogTitle>
              <DialogDescription>
                Add a new employee account and assign AI PC systems
              </DialogDescription>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(handleCreateEmployee)} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="firstName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>First Name</FormLabel>
                        <FormControl>
                          <Input data-testid="input-first-name" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="lastName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Last Name</FormLabel>
                        <FormControl>
                          <Input data-testid="input-last-name" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Email Address</FormLabel>
                      <FormControl>
                        <Input data-testid="input-email" type="email" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="position"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Position</FormLabel>
                        <FormControl>
                          <Input data-testid="input-position" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="department"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Department</FormLabel>
                        <FormControl>
                          <Input data-testid="input-department" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="accessLevel"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Access Level</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-access-level">
                            <SelectValue placeholder="Select access level" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="standard">Standard</SelectItem>
                          <SelectItem value="supervisor">Supervisor</SelectItem>
                          <SelectItem value="manager">Manager</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="assignedAiPcIds"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Assign AI PC Systems</FormLabel>
                      <div className="space-y-2">
                        {aiPcSystems.map((system: AiPcSystem) => (
                          <div key={system.id} className="flex items-center space-x-2">
                            <Checkbox
                              data-testid={`checkbox-aipc-${system.id}`}
                              checked={field.value.includes(system.id)}
                              onCheckedChange={(checked) => {
                                if (checked) {
                                  field.onChange([...field.value, system.id]);
                                } else {
                                  field.onChange(field.value.filter(id => id !== system.id));
                                }
                              }}
                            />
                            <Label className="text-sm">
                              {system.systemName} - {system.location}
                            </Label>
                          </div>
                        ))}
                      </div>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="flex justify-end gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setIsCreateDialogOpen(false)}
                    data-testid="button-cancel-create"
                  >
                    Cancel
                  </Button>
                  <Button 
                    type="submit" 
                    disabled={createEmployeeMutation.isPending}
                    data-testid="button-submit-create"
                  >
                    {createEmployeeMutation.isPending ? "Creating..." : "Create Employee"}
                  </Button>
                </div>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
        </div>
      </div>

      {/* Employee List */}
      <Card>
        <CardHeader>
          <CardTitle>Employees ({employees.length})</CardTitle>
          <CardDescription>
            Manage your business employees and their AI PC access
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoadingEmployees ? (
            <div className="text-center py-8">Loading employees...</div>
          ) : employees.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No employees found. Create your first employee to get started.
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Position</TableHead>
                  <TableHead>Access Level</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Invitation</TableHead>
                  <TableHead>AI PCs</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {employees.map((employee: Employee) => (
                  <TableRow key={employee.id}>
                    <TableCell className="font-medium">
                      {employee.firstName} {employee.lastName}
                    </TableCell>
                    <TableCell>{employee.email}</TableCell>
                    <TableCell>{employee.position || "-"}</TableCell>
                    <TableCell>
                      <Badge variant="outline">{employee.accessLevel}</Badge>
                    </TableCell>
                    <TableCell>{getStatusBadge(employee)}</TableCell>
                    <TableCell>{getInvitationStatus(employee)}</TableCell>
                    <TableCell>
                      <Badge variant="secondary">
                        {employee.assignedAiPcIds?.length || 0} systems
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Button
                          size="sm"
                          variant={employee.invitationSent ? "secondary" : "outline"}
                          onClick={() => sendInvitationMutation.mutate(employee.id)}
                          disabled={sendInvitationMutation.isPending}
                          data-testid={`button-send-invitation-${employee.id}`}
                          title={employee.invitationSent ? "Resend invitation" : "Send invitation"}
                        >
                          <Mail className="h-4 w-4" />
                          {employee.invitationSent && <span className="ml-1 text-xs">↻</span>}
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => generateCredentialsMutation.mutate(employee.id)}
                          disabled={generateCredentialsMutation.isPending}
                          data-testid={`button-generate-credentials-${employee.id}`}
                          title="Generate login credentials"
                        >
                          <Key className="h-4 w-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => resetPasswordMutation.mutate(employee.id)}
                          disabled={resetPasswordMutation.isPending}
                          data-testid={`button-reset-password-${employee.id}`}
                          title="Reset password"
                        >
                          <RotateCcw className="h-4 w-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => openEditDialog(employee)}
                          data-testid={`button-edit-employee-${employee.id}`}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => handleDeleteEmployee(employee.id)}
                          disabled={deleteEmployeeMutation.isPending}
                          data-testid={`button-delete-employee-${employee.id}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Credentials Dialog */}
      <Dialog open={isCredentialsDialogOpen} onOpenChange={setIsCredentialsDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Employee Login Credentials</DialogTitle>
            <DialogDescription>
              Share these credentials securely with your employee. They should change their password after first login.
            </DialogDescription>
          </DialogHeader>
          
          {generatedCredentials && (
            <div className="space-y-4">
              <Alert>
                <Key className="h-4 w-4" />
                <AlertDescription>
                  These credentials are only shown once. Make sure to copy them before closing this dialog.
                </AlertDescription>
              </Alert>
              
              <div className="space-y-3">
                <div className="flex items-center space-x-2">
                  <Label className="text-sm font-medium w-20">Username:</Label>
                  <Input 
                    value={generatedCredentials.username} 
                    readOnly 
                    className="flex-1"
                  />
                  <Button 
                    size="sm" 
                    variant="outline"
                    onClick={() => {
                      navigator.clipboard.writeText(generatedCredentials.username);
                      toast({ title: "Username copied to clipboard" });
                    }}
                  >
                    <Copy className="h-4 w-4" />
                  </Button>
                </div>
                
                <div className="flex items-center space-x-2">
                  <Label className="text-sm font-medium w-20">Password:</Label>
                  <Input 
                    value={generatedCredentials.temporaryPassword} 
                    readOnly 
                    className="flex-1 font-mono"
                    type="text"
                  />
                  <Button 
                    size="sm" 
                    variant="outline"
                    onClick={() => {
                      navigator.clipboard.writeText(generatedCredentials.temporaryPassword);
                      toast({ title: "Password copied to clipboard" });
                    }}
                  >
                    <Copy className="h-4 w-4" />
                  </Button>
                </div>
              </div>
              
              <div className="flex justify-end space-x-2">
                <Button 
                  variant="outline"
                  onClick={() => {
                    const text = `Username: ${generatedCredentials.username}\nPassword: ${generatedCredentials.temporaryPassword}`;
                    navigator.clipboard.writeText(text);
                    toast({ title: "All credentials copied to clipboard" });
                  }}
                >
                  <Copy className="h-4 w-4 mr-2" />
                  Copy All
                </Button>
                <Button onClick={() => setIsCredentialsDialogOpen(false)}>
                  Done
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Employee Edit Dialog */}
      <Dialog open={!!selectedEmployee} onOpenChange={() => setSelectedEmployee(null)}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Employee</DialogTitle>
            <DialogDescription>
              Update employee information and AI PC assignments
            </DialogDescription>
          </DialogHeader>
          <Form {...editForm}>
            <form onSubmit={editForm.handleSubmit(handleEditEmployee)} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={editForm.control}
                  name="firstName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>First Name</FormLabel>
                      <FormControl>
                        <Input data-testid="edit-input-first-name" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={editForm.control}
                  name="lastName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Last Name</FormLabel>
                      <FormControl>
                        <Input data-testid="edit-input-last-name" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={editForm.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email Address</FormLabel>
                    <FormControl>
                      <Input data-testid="edit-input-email" type="email" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={editForm.control}
                  name="position"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Position</FormLabel>
                      <FormControl>
                        <Input data-testid="edit-input-position" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={editForm.control}
                  name="department"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Department</FormLabel>
                      <FormControl>
                        <Input data-testid="edit-input-department" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={editForm.control}
                name="accessLevel"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Access Level</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger data-testid="edit-select-access-level">
                          <SelectValue placeholder="Select access level" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="standard">Standard</SelectItem>
                        <SelectItem value="supervisor">Supervisor</SelectItem>
                        <SelectItem value="manager">Manager</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={editForm.control}
                name="assignedAiPcIds"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Assign AI PC Systems</FormLabel>
                    <div className="space-y-2">
                      {aiPcSystems.map((system: AiPcSystem) => (
                        <div key={system.id} className="flex items-center space-x-2">
                          <Checkbox
                            data-testid={`edit-checkbox-aipc-${system.id}`}
                            checked={field.value.includes(system.id)}
                            onCheckedChange={(checked) => {
                              if (checked) {
                                field.onChange([...field.value, system.id]);
                              } else {
                                field.onChange(field.value.filter(id => id !== system.id));
                              }
                            }}
                          />
                          <div className="flex-1">
                            <span className="text-sm font-medium">{system.systemName}</span>
                            <p className="text-xs text-muted-foreground">{system.location}</p>
                          </div>
                          <Badge 
                            variant={system.isActive ? 'default' : 'secondary'}
                            className="text-xs"
                          >
                            {system.isActive ? 'Active' : 'Inactive'}
                          </Badge>
                        </div>
                      ))}
                      {aiPcSystems.length === 0 && (
                        <p className="text-sm text-muted-foreground">No AI PC systems available</p>
                      )}
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="flex justify-end space-x-2 pt-4">
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={() => setSelectedEmployee(null)}
                  data-testid="button-cancel-edit-employee"
                >
                  Cancel
                </Button>
                <Button 
                  type="submit" 
                  disabled={updateEmployeeMutation.isPending}
                  data-testid="button-save-edit-employee"
                >
                  {updateEmployeeMutation.isPending ? 'Updating...' : 'Update Employee'}
                </Button>
              </div>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}