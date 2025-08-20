import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { useLocation } from "wouter";
import { Package, Truck, Users, ShoppingCart, Eye, Edit, Plus, BarChart } from "lucide-react";
import type { Order, CustomOrder, Shipment, Return } from "@shared/schema";

const createShipmentSchema = z.object({
  orderId: z.string().min(1, "Order ID is required"),
  courier: z.string().min(1, "Courier is required"),
  trackingId: z.string().min(1, "Tracking ID is required"),
  estimatedDelivery: z.string().optional(),
});

const courierOptions = [
  "ST Couriers",
  "Professional Couriers", 
  "Francs Express",
  "Radhi Meena Travels",
  "A1 Parcels"
];

export default function AdminDashboard() {
  const [, setLocation] = useLocation();
  const { user, logout } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState("orders");

  const { data: orders = [], isLoading: ordersLoading } = useQuery<Order[]>({
    queryKey: ["/api/orders"],
    enabled: !!user && user.role === "admin"
  });

  const { data: customOrders = [], isLoading: customOrdersLoading } = useQuery<CustomOrder[]>({
    queryKey: ["/api/custom-orders"],
    enabled: !!user && user.role === "admin"
  });

  const { data: shipments = [], isLoading: shipmentsLoading } = useQuery<Shipment[]>({
    queryKey: ["/api/shipments"],
    enabled: !!user && user.role === "admin"
  });

  const { data: returns = [], isLoading: returnsLoading } = useQuery<Return[]>({
    queryKey: ["/api/returns"],
    enabled: !!user && user.role === "admin"
  });

  const shipmentForm = useForm({
    resolver: zodResolver(createShipmentSchema),
    defaultValues: {
      orderId: "",
      courier: "",
      trackingId: "",
      estimatedDelivery: "",
    }
  });

  const createShipmentMutation = useMutation({
    mutationFn: async (data: z.infer<typeof createShipmentSchema>) => {
      const shipmentData = {
        ...data,
        status: "preparing" as const,
        estimatedDelivery: data.estimatedDelivery ? new Date(data.estimatedDelivery) : undefined,
      };
      const response = await apiRequest("POST", "/api/shipments", shipmentData);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/shipments"] });
      queryClient.invalidateQueries({ queryKey: ["/api/orders"] });
      shipmentForm.reset();
      toast({
        title: "Success",
        description: "Shipment created successfully"
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create shipment",
        variant: "destructive"
      });
    }
  });

  const updateOrderMutation = useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: any }) => {
      const response = await apiRequest("PUT", `/api/orders/${id}`, updates);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/orders"] });
      toast({
        title: "Success",
        description: "Order updated successfully"
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error", 
        description: error.message || "Failed to update order",
        variant: "destructive"
      });
    }
  });

  const updateCustomOrderMutation = useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: any }) => {
      const response = await apiRequest("PUT", `/api/custom-orders/${id}`, updates);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/custom-orders"] });
      toast({
        title: "Success",
        description: "Custom order updated successfully"
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update custom order", 
        variant: "destructive"
      });
    }
  });

  if (!user || user.role !== "admin") {
    return (
      <div className="max-w-2xl mx-auto px-4 py-12 text-center">
        <h2 className="text-2xl font-bold text-custom-gray mb-4">Admin Access Required</h2>
        <p className="text-custom-gray mb-6">You need admin privileges to access this page.</p>
        <Button onClick={() => setLocation('/')} className="bg-black text-white hover:bg-custom-gray">
          Go to Home
        </Button>
      </div>
    );
  }

  const onSubmitShipment = (data: z.infer<typeof createShipmentSchema>) => {
    createShipmentMutation.mutate(data);
  };

  // Calculate statistics
  const totalOrders = orders.length;
  const pendingOrders = orders.filter(order => order.status === 'pending').length;
  const shippedOrders = orders.filter(order => order.status === 'shipped').length;
  const deliveredOrders = orders.filter(order => order.status === 'delivered').length;
  
  const totalRevenue = orders.reduce((sum, order) => sum + parseFloat(order.total), 0);
  
  const pendingCustomOrders = customOrders.filter(order => order.status === 'pending').length;
  const activeShipments = shipments.filter(shipment => 
    ['preparing', 'picked_up', 'in_transit', 'out_for_delivery'].includes(shipment.status)
  ).length;

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'shipped':
        return 'bg-blue-100 text-blue-800';
      case 'delivered':
        return 'bg-green-100 text-green-800';
      case 'returned':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-8">
        <div className="flex justify-between items-center mb-2">
          <h1 className="text-3xl font-heading font-bold text-custom-gray">
            Admin Dashboard
          </h1>
          <Button 
            variant="outline" 
            onClick={() => logout()}
            className="border-custom-gray text-custom-gray hover:bg-custom-gray hover:text-white"
          >
            Logout
          </Button>
        </div>
        <p className="text-custom-gray">
          Manage orders, shipments, custom orders, and track business metrics.
        </p>
      </div>

      {/* Statistics Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card className="border-gray-200">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-custom-gray">Total Orders</p>
                <p className="text-2xl font-bold text-custom-gray">{totalOrders}</p>
              </div>
              <ShoppingCart className="text-custom-gray h-8 w-8" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-gray-200">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-custom-gray">Total Revenue</p>
                <p className="text-2xl font-bold text-custom-gray">₹{totalRevenue.toFixed(2)}</p>
              </div>
              <BarChart className="text-custom-gray h-8 w-8" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-gray-200">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-custom-gray">Active Shipments</p>
                <p className="text-2xl font-bold text-custom-gray">{activeShipments}</p>
              </div>
              <Truck className="text-custom-gray h-8 w-8" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-gray-200">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-custom-gray">Pending Custom Orders</p>
                <p className="text-2xl font-bold text-custom-gray">{pendingCustomOrders}</p>
              </div>
              <Package className="text-custom-gray h-8 w-8" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="orders">Orders & Tracking</TabsTrigger>
          <TabsTrigger value="shipments">Courier Management</TabsTrigger>
          <TabsTrigger value="custom-orders">Custom Orders</TabsTrigger>
          <TabsTrigger value="returns">Returns</TabsTrigger>
        </TabsList>

        {/* Orders & Tracking Tab */}
        <TabsContent value="orders" className="space-y-6">
          <Card className="border-gray-200">
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle className="text-custom-gray">Recent Orders</CardTitle>
                <div className="flex gap-3">
                  <Select defaultValue="all">
                    <SelectTrigger className="w-48">
                      <SelectValue placeholder="Filter by Status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Orders</SelectItem>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="shipped">Shipped</SelectItem>
                      <SelectItem value="delivered">Delivered</SelectItem>
                      <SelectItem value="returned">Returned</SelectItem>
                    </SelectContent>
                  </Select>
                  
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button className="bg-black text-white hover:bg-custom-gray">
                        <Plus className="h-4 w-4 mr-2" />
                        Create Shipment
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Create New Shipment</DialogTitle>
                      </DialogHeader>
                      <Form {...shipmentForm}>
                        <form onSubmit={shipmentForm.handleSubmit(onSubmitShipment)} className="space-y-4">
                          <FormField
                            control={shipmentForm.control}
                            name="orderId"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Order ID</FormLabel>
                                <FormControl>
                                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                                    <SelectTrigger>
                                      <SelectValue placeholder="Select Order" />
                                    </SelectTrigger>
                                    <SelectContent>
                                      {orders.filter(order => order.status === 'pending').map((order) => (
                                        <SelectItem key={order.id} value={order.id}>
                                          #{order.id.slice(0, 8)} - ₹{parseFloat(order.total).toFixed(2)}
                                        </SelectItem>
                                      ))}
                                    </SelectContent>
                                  </Select>
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />

                          <FormField
                            control={shipmentForm.control}
                            name="courier"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Courier Service</FormLabel>
                                <FormControl>
                                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                                    <SelectTrigger>
                                      <SelectValue placeholder="Select Courier" />
                                    </SelectTrigger>
                                    <SelectContent>
                                      {courierOptions.map((courier) => (
                                        <SelectItem key={courier} value={courier}>
                                          {courier}
                                        </SelectItem>
                                      ))}
                                    </SelectContent>
                                  </Select>
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />

                          <FormField
                            control={shipmentForm.control}
                            name="trackingId"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Tracking ID</FormLabel>
                                <FormControl>
                                  <Input placeholder="Enter tracking ID" {...field} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />

                          <FormField
                            control={shipmentForm.control}
                            name="estimatedDelivery"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Estimated Delivery (Optional)</FormLabel>
                                <FormControl>
                                  <Input type="date" {...field} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />

                          <Button 
                            type="submit" 
                            className="w-full bg-black text-white hover:bg-custom-gray"
                            disabled={createShipmentMutation.isPending}
                          >
                            {createShipmentMutation.isPending ? "Creating..." : "Create Shipment"}
                          </Button>
                        </form>
                      </Form>
                    </DialogContent>
                  </Dialog>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {ordersLoading ? (
                <div className="space-y-4">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <div key={i} className="h-16 bg-gray-100 rounded animate-pulse" />
                  ))}
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-4 py-3 text-left text-sm font-medium text-custom-gray">Order ID</th>
                        <th className="px-4 py-3 text-left text-sm font-medium text-custom-gray">Customer</th>
                        <th className="px-4 py-3 text-left text-sm font-medium text-custom-gray">Total</th>
                        <th className="px-4 py-3 text-left text-sm font-medium text-custom-gray">Status</th>
                        <th className="px-4 py-3 text-left text-sm font-medium text-custom-gray">Courier</th>
                        <th className="px-4 py-3 text-left text-sm font-medium text-custom-gray">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {orders.map((order) => (
                        <tr key={order.id} className="hover:bg-gray-50">
                          <td className="px-4 py-3 text-sm font-medium text-custom-gray">
                            #{order.id.slice(0, 8)}
                          </td>
                          <td className="px-4 py-3 text-sm text-custom-gray">
                            User ID: {order.userId.slice(0, 8)}
                          </td>
                          <td className="px-4 py-3 text-sm text-custom-gray font-medium">
                            ₹{parseFloat(order.total).toFixed(2)}
                          </td>
                          <td className="px-4 py-3">
                            <Badge className={getStatusColor(order.status)}>
                              {order.status}
                            </Badge>
                          </td>
                          <td className="px-4 py-3 text-sm text-custom-gray">
                            {order.courier || (
                              <Select
                                onValueChange={(courier) => 
                                  updateOrderMutation.mutate({ id: order.id, updates: { courier } })
                                }
                              >
                                <SelectTrigger className="w-36">
                                  <SelectValue placeholder="Assign" />
                                </SelectTrigger>
                                <SelectContent>
                                  {courierOptions.map((courier) => (
                                    <SelectItem key={courier} value={courier}>
                                      {courier}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            )}
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex gap-2">
                              <Button variant="ghost" size="sm">
                                <Eye className="h-4 w-4" />
                              </Button>
                              <Button variant="ghost" size="sm">
                                <Edit className="h-4 w-4" />
                              </Button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Distribution Details */}
          <Card className="border-gray-200">
            <CardHeader>
              <CardTitle className="text-custom-gray">Parcel Distribution Overview</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
                {courierOptions.map((courier) => {
                  const courierShipments = shipments.filter(s => s.courier === courier);
                  const active = courierShipments.filter(s => 
                    ['preparing', 'picked_up', 'in_transit', 'out_for_delivery'].includes(s.status)
                  ).length;
                  const delivered = courierShipments.filter(s => s.status === 'delivered').length;

                  return (
                    <div key={courier} className="bg-gray-50 rounded-lg p-4">
                      <h3 className="font-semibold text-custom-gray mb-2">{courier}</h3>
                      <div className="space-y-1 text-sm">
                        <div className="flex justify-between">
                          <span>Active:</span>
                          <span className="font-medium">{active}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Delivered:</span>
                          <span className="font-medium">{delivered}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Total:</span>
                          <span className="font-medium">{courierShipments.length}</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Shipments Tab */}
        <TabsContent value="shipments" className="space-y-6">
          <Card className="border-gray-200">
            <CardHeader>
              <CardTitle className="text-custom-gray">Active Shipments</CardTitle>
            </CardHeader>
            <CardContent>
              {shipmentsLoading ? (
                <div className="space-y-4">
                  {Array.from({ length: 3 }).map((_, i) => (
                    <div key={i} className="h-16 bg-gray-100 rounded animate-pulse" />
                  ))}
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-4 py-3 text-left text-sm font-medium text-custom-gray">Tracking ID</th>
                        <th className="px-4 py-3 text-left text-sm font-medium text-custom-gray">Order ID</th>
                        <th className="px-4 py-3 text-left text-sm font-medium text-custom-gray">Courier</th>
                        <th className="px-4 py-3 text-left text-sm font-medium text-custom-gray">Status</th>
                        <th className="px-4 py-3 text-left text-sm font-medium text-custom-gray">Location</th>
                        <th className="px-4 py-3 text-left text-sm font-medium text-custom-gray">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {shipments.map((shipment) => (
                        <tr key={shipment.id} className="hover:bg-gray-50">
                          <td className="px-4 py-3 text-sm font-medium text-custom-gray">
                            {shipment.trackingId}
                          </td>
                          <td className="px-4 py-3 text-sm text-custom-gray">
                            #{shipment.orderId.slice(0, 8)}
                          </td>
                          <td className="px-4 py-3 text-sm text-custom-gray">
                            {shipment.courier}
                          </td>
                          <td className="px-4 py-3">
                            <Badge className={getStatusColor(shipment.status)}>
                              {shipment.status.replace('_', ' ')}
                            </Badge>
                          </td>
                          <td className="px-4 py-3 text-sm text-custom-gray">
                            {shipment.currentLocation || "-"}
                          </td>
                          <td className="px-4 py-3">
                            <Button variant="ghost" size="sm">
                              <Edit className="h-4 w-4" />
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Custom Orders Tab */}
        <TabsContent value="custom-orders" className="space-y-6">
          <Card className="border-gray-200">
            <CardHeader>
              <CardTitle className="text-custom-gray">Custom Order Requests</CardTitle>
            </CardHeader>
            <CardContent>
              {customOrdersLoading ? (
                <div className="space-y-4">
                  {Array.from({ length: 3 }).map((_, i) => (
                    <div key={i} className="h-24 bg-gray-100 rounded animate-pulse" />
                  ))}
                </div>
              ) : customOrders.length > 0 ? (
                <div className="space-y-4">
                  {customOrders.map((order) => (
                    <div key={order.id} className="border rounded-lg p-4">
                      <div className="flex justify-between items-start mb-3">
                        <div>
                          <h3 className="font-semibold text-custom-gray">
                            Custom Order #{order.id.slice(0, 8)}
                          </h3>
                          <p className="text-sm text-custom-gray">
                            {order.productType} • User: {order.userId.slice(0, 8)}
                          </p>
                        </div>
                        <Badge className={getStatusColor(order.status)}>
                          {order.status}
                        </Badge>
                      </div>

                      {order.specifications && (
                        <div className="bg-gray-50 rounded p-3 mb-3">
                          <h4 className="text-sm font-medium text-custom-gray mb-1">Specifications:</h4>
                          <pre className="text-xs text-custom-gray whitespace-pre-wrap">
                            {JSON.stringify(order.specifications, null, 2)}
                          </pre>
                        </div>
                      )}

                      <div className="flex gap-2">
                        <Button variant="outline" size="sm">
                          <Eye className="h-4 w-4 mr-1" />
                          View Details
                        </Button>
                        
                        {order.status === 'pending' && (
                          <>
                            <Button 
                              size="sm"
                              onClick={() => updateCustomOrderMutation.mutate({ 
                                id: order.id, 
                                updates: { status: 'in_progress' } 
                              })}
                              className="bg-blue-600 text-white hover:bg-blue-700"
                            >
                              Start Work
                            </Button>
                            <Button 
                              size="sm" 
                              variant="outline"
                              className="border-red-600 text-red-600 hover:bg-red-600 hover:text-white"
                            >
                              Decline
                            </Button>
                          </>
                        )}

                        {order.status === 'in_progress' && (
                          <Button 
                            size="sm"
                            onClick={() => updateCustomOrderMutation.mutate({ 
                              id: order.id, 
                              updates: { status: 'completed' } 
                            })}
                            className="bg-green-600 text-white hover:bg-green-700"
                          >
                            Mark Complete
                          </Button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <Package className="mx-auto h-12 w-12 text-custom-gray mb-4" />
                  <h3 className="text-lg font-semibold text-custom-gray mb-2">No Custom Orders</h3>
                  <p className="text-custom-gray">Custom order requests will appear here.</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Returns Tab */}
        <TabsContent value="returns" className="space-y-6">
          <Card className="border-gray-200">
            <CardHeader>
              <CardTitle className="text-custom-gray">Return Requests</CardTitle>
            </CardHeader>
            <CardContent>
              {returnsLoading ? (
                <div className="space-y-4">
                  {Array.from({ length: 3 }).map((_, i) => (
                    <div key={i} className="h-16 bg-gray-100 rounded animate-pulse" />
                  ))}
                </div>
              ) : returns.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-4 py-3 text-left text-sm font-medium text-custom-gray">Return ID</th>
                        <th className="px-4 py-3 text-left text-sm font-medium text-custom-gray">Order ID</th>
                        <th className="px-4 py-3 text-left text-sm font-medium text-custom-gray">User</th>
                        <th className="px-4 py-3 text-left text-sm font-medium text-custom-gray">Reason</th>
                        <th className="px-4 py-3 text-left text-sm font-medium text-custom-gray">Status</th>
                        <th className="px-4 py-3 text-left text-sm font-medium text-custom-gray">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {returns.map((returnItem) => (
                        <tr key={returnItem.id} className="hover:bg-gray-50">
                          <td className="px-4 py-3 text-sm font-medium text-custom-gray">
                            #{returnItem.id.slice(0, 8)}
                          </td>
                          <td className="px-4 py-3 text-sm text-custom-gray">
                            #{returnItem.orderId.slice(0, 8)}
                          </td>
                          <td className="px-4 py-3 text-sm text-custom-gray">
                            {returnItem.userId.slice(0, 8)}
                          </td>
                          <td className="px-4 py-3 text-sm text-custom-gray max-w-xs truncate">
                            {returnItem.reason}
                          </td>
                          <td className="px-4 py-3">
                            <Badge className={getStatusColor(returnItem.status)}>
                              {returnItem.status}
                            </Badge>
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex gap-2">
                              {returnItem.status === 'pending' && (
                                <>
                                  <Button 
                                    size="sm" 
                                    className="bg-green-600 text-white hover:bg-green-700"
                                  >
                                    Approve
                                  </Button>
                                  <Button 
                                    size="sm" 
                                    variant="outline"
                                    className="border-red-600 text-red-600 hover:bg-red-600 hover:text-white"
                                  >
                                    Decline
                                  </Button>
                                </>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="text-center py-8">
                  <Package className="mx-auto h-12 w-12 text-custom-gray mb-4" />
                  <h3 className="text-lg font-semibold text-custom-gray mb-2">No Return Requests</h3>
                  <p className="text-custom-gray">Return requests will appear here when submitted by users.</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
