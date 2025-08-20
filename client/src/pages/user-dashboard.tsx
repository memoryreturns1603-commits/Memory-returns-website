import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/hooks/use-auth";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Link, useLocation } from "wouter";
import { Package, Clock, CheckCircle, XCircle, RotateCcw, Eye } from "lucide-react";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import type { Order, Return } from "@shared/schema";

const returnRequestSchema = z.object({
  reason: z.string().min(10, "Please provide a detailed reason for the return")
});

export default function UserDashboard() {
  const { user, logout } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [, setLocation] = useLocation();
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  const { data: orders = [], isLoading: ordersLoading } = useQuery<Order[]>({
    queryKey: ["/api/orders"],
    enabled: !!user
  });

  const { data: returns = [], isLoading: returnsLoading } = useQuery<Return[]>({
    queryKey: ["/api/returns"],
    enabled: !!user
  });

  const returnForm = useForm({
    resolver: zodResolver(returnRequestSchema),
    defaultValues: {
      reason: ""
    }
  });

  const createReturnMutation = useMutation({
    mutationFn: async (data: { orderId: string; reason: string }) => {
      const response = await apiRequest("POST", "/api/returns", data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/returns"] });
      returnForm.reset();
      toast({
        title: "Success",
        description: "Return request submitted successfully"
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to submit return request",
        variant: "destructive"
      });
    }
  });

  if (!user) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-12 text-center" data-testid="dashboard-login-required">
        <h2 className="text-2xl font-heading font-bold text-custom-gray mb-4">Login Required</h2>
        <p className="text-custom-gray mb-6">Please log in to access your dashboard.</p>
        <Link href="/login" data-testid="link-login">
          <Button className="bg-black text-white hover:bg-custom-gray">
            Go to Login
          </Button>
        </Link>
      </div>
    );
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending':
        return <Clock className="h-4 w-4 text-yellow-600" />;
      case 'shipped':
        return <Package className="h-4 w-4 text-blue-600" />;
      case 'delivered':
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'returned':
        return <RotateCcw className="h-4 w-4 text-gray-600" />;
      default:
        return <Clock className="h-4 w-4 text-gray-600" />;
    }
  };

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

  const onSubmitReturn = (data: any) => {
    if (selectedOrder) {
      createReturnMutation.mutate({
        orderId: selectedOrder.id,
        reason: data.reason
      });
    }
  };

  const totalOrders = orders.length;
  const totalSpent = orders.reduce((sum, order) => sum + parseFloat(order.total), 0);
  const pendingOrders = orders.filter(order => order.status === 'pending').length;
  const completedOrders = orders.filter(order => order.status === 'delivered').length;

  return (
    <div className="max-w-6xl mx-auto px-4 py-12" data-testid="page-user-dashboard">
      <div className="mb-8">
        <div className="flex justify-between items-center mb-2">
          <h1 className="text-3xl font-heading font-bold text-custom-gray" data-testid="text-dashboard-title">
            Welcome back, {user.name}
          </h1>
          <Button 
            variant="outline" 
            onClick={() => logout()}
            className="border-custom-gray text-custom-gray hover:bg-custom-gray hover:text-white"
            data-testid="button-logout"
          >
            Logout
          </Button>
        </div>
        <p className="text-custom-gray" data-testid="text-dashboard-subtitle">
          Manage your orders, returns, and account settings
        </p>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <Card className="border-gray-200">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-custom-gray">Total Orders</p>
                <p className="text-2xl font-bold text-custom-gray" data-testid="text-total-orders">
                  {totalOrders}
                </p>
              </div>
              <Package className="text-custom-gray h-8 w-8" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-gray-200">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-custom-gray">Total Spent</p>
                <p className="text-2xl font-bold text-custom-gray" data-testid="text-total-spent">
                  ₹{totalSpent.toFixed(2)}
                </p>
              </div>
              <div className="text-custom-gray text-2xl">₹</div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-gray-200">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-custom-gray">Pending</p>
                <p className="text-2xl font-bold text-custom-gray" data-testid="text-pending-orders">
                  {pendingOrders}
                </p>
              </div>
              <Clock className="text-custom-gray h-8 w-8" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-gray-200">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-custom-gray">Completed</p>
                <p className="text-2xl font-bold text-custom-gray" data-testid="text-completed-orders">
                  {completedOrders}
                </p>
              </div>
              <CheckCircle className="text-custom-gray h-8 w-8" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="orders" className="space-y-6">
        <TabsList className="grid w-full grid-cols-2 lg:grid-cols-3">
          <TabsTrigger value="orders" data-testid="tab-orders">Order History</TabsTrigger>
          <TabsTrigger value="returns" data-testid="tab-returns">Returns</TabsTrigger>
          <TabsTrigger value="account" data-testid="tab-account">Account</TabsTrigger>
        </TabsList>

        {/* Orders Tab */}
        <TabsContent value="orders" className="space-y-6">
          <Card className="border-gray-200">
            <CardHeader>
              <CardTitle className="text-custom-gray" data-testid="text-orders-title">
                Your Orders
              </CardTitle>
            </CardHeader>
            <CardContent>
              {ordersLoading ? (
                <div className="space-y-4">
                  {Array.from({ length: 3 }).map((_, i) => (
                    <div key={i} className="h-24 bg-gray-100 rounded animate-pulse" />
                  ))}
                </div>
              ) : orders.length > 0 ? (
                <div className="space-y-4">
                  {orders.map((order) => (
                    <div key={order.id} className="border rounded-lg p-4 hover:border-custom-gray transition-colors" data-testid={`order-${order.id}`}>
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <h3 className="font-semibold text-custom-gray" data-testid={`text-order-id-${order.id}`}>
                            Order #{order.id.slice(0, 8)}
                          </h3>
                          <p className="text-sm text-custom-gray" data-testid={`text-order-date-${order.id}`}>
                            {new Date(order.createdAt || '').toLocaleDateString()}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-black" data-testid={`text-order-total-${order.id}`}>
                            ₹{parseFloat(order.total).toFixed(2)}
                          </p>
                          <div className="flex items-center gap-2 mt-1">
                            {getStatusIcon(order.status)}
                            <Badge className={getStatusColor(order.status)} data-testid={`badge-order-status-${order.id}`}>
                              {order.status}
                            </Badge>
                          </div>
                        </div>
                      </div>
                      
                      {order.shippingAddress && (
                        <p className="text-sm text-custom-gray mb-2" data-testid={`text-shipping-address-${order.id}`}>
                          <strong>Shipping:</strong> {order.shippingAddress}
                        </p>
                      )}

                      {order.courier && (
                        <p className="text-sm text-custom-gray mb-2" data-testid={`text-courier-${order.id}`}>
                          <strong>Courier:</strong> {order.courier}
                        </p>
                      )}

                      {order.trackingId && (
                        <p className="text-sm text-custom-gray mb-2" data-testid={`text-tracking-id-${order.id}`}>
                          <strong>Tracking ID:</strong> {order.trackingId}
                        </p>
                      )}

                      <div className="flex gap-2 mt-3">
                        {order.trackingId && (
                          <Link href={`/tracking?id=${order.trackingId}`}>
                            <Button 
                              variant="outline" 
                              size="sm"
                              className="border-custom-gray text-custom-gray hover:bg-custom-gray hover:text-white"
                              data-testid={`button-track-order-${order.id}`}
                            >
                              <Eye className="h-4 w-4 mr-2" />
                              Track Order
                            </Button>
                          </Link>
                        )}

                        {order.status === 'delivered' && (
                          <Dialog>
                            <DialogTrigger asChild>
                              <Button 
                                variant="outline" 
                                size="sm"
                                className="border-custom-gray text-custom-gray hover:bg-custom-gray hover:text-white"
                                onClick={() => setSelectedOrder(order)}
                                data-testid={`button-request-return-${order.id}`}
                              >
                                <RotateCcw className="h-4 w-4 mr-2" />
                                Request Return
                              </Button>
                            </DialogTrigger>
                            <DialogContent>
                              <DialogHeader>
                                <DialogTitle data-testid="text-return-dialog-title">
                                  Request Return for Order #{order.id.slice(0, 8)}
                                </DialogTitle>
                              </DialogHeader>
                              <Form {...returnForm}>
                                <form onSubmit={returnForm.handleSubmit(onSubmitReturn)} className="space-y-4" data-testid="form-return-request">
                                  <FormField
                                    control={returnForm.control}
                                    name="reason"
                                    render={({ field }) => (
                                      <FormItem>
                                        <FormLabel data-testid="label-return-reason">Reason for Return</FormLabel>
                                        <FormControl>
                                          <Textarea 
                                            placeholder="Please provide a detailed reason for the return..."
                                            rows={4}
                                            data-testid="textarea-return-reason"
                                            {...field} 
                                          />
                                        </FormControl>
                                        <FormMessage />
                                      </FormItem>
                                    )}
                                  />
                                  <Button 
                                    type="submit" 
                                    className="w-full bg-black text-white hover:bg-custom-gray"
                                    disabled={createReturnMutation.isPending}
                                    data-testid="button-submit-return"
                                  >
                                    {createReturnMutation.isPending ? "Submitting..." : "Submit Return Request"}
                                  </Button>
                                </form>
                              </Form>
                            </DialogContent>
                          </Dialog>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8" data-testid="no-orders">
                  <Package className="h-12 w-12 text-custom-gray mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-custom-gray mb-2">No Orders Yet</h3>
                  <p className="text-custom-gray mb-4">Start shopping to see your orders here</p>
                  <Link href="/products" data-testid="link-shop-now">
                    <Button className="bg-black text-white hover:bg-custom-gray">
                      Shop Now
                    </Button>
                  </Link>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Returns Tab */}
        <TabsContent value="returns" className="space-y-6">
          <Card className="border-gray-200">
            <CardHeader>
              <CardTitle className="text-custom-gray" data-testid="text-returns-title">
                Return Requests
              </CardTitle>
            </CardHeader>
            <CardContent>
              {returnsLoading ? (
                <div className="space-y-4">
                  {Array.from({ length: 2 }).map((_, i) => (
                    <div key={i} className="h-20 bg-gray-100 rounded animate-pulse" />
                  ))}
                </div>
              ) : returns.length > 0 ? (
                <div className="space-y-4">
                  {returns.map((returnItem) => (
                    <div key={returnItem.id} className="border rounded-lg p-4" data-testid={`return-${returnItem.id}`}>
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <h3 className="font-semibold text-custom-gray" data-testid={`text-return-id-${returnItem.id}`}>
                            Return #{returnItem.id.slice(0, 8)}
                          </h3>
                          <p className="text-sm text-custom-gray" data-testid={`text-return-order-${returnItem.id}`}>
                            Order: #{returnItem.orderId.slice(0, 8)}
                          </p>
                          <p className="text-sm text-custom-gray" data-testid={`text-return-date-${returnItem.id}`}>
                            {new Date(returnItem.createdAt || '').toLocaleDateString()}
                          </p>
                        </div>
                        <Badge 
                          className={
                            returnItem.status === 'approved' ? 'bg-green-100 text-green-800' :
                            returnItem.status === 'declined' ? 'bg-red-100 text-red-800' :
                            'bg-yellow-100 text-yellow-800'
                          }
                          data-testid={`badge-return-status-${returnItem.id}`}
                        >
                          {returnItem.status}
                        </Badge>
                      </div>
                      
                      {returnItem.reason && (
                        <p className="text-sm text-custom-gray" data-testid={`text-return-reason-${returnItem.id}`}>
                          <strong>Reason:</strong> {returnItem.reason}
                        </p>
                      )}

                      {returnItem.adminNotes && (
                        <div className="mt-2 p-3 bg-blue-50 border border-blue-200 rounded">
                          <p className="text-sm text-blue-800">
                            <strong>Admin Response:</strong> {returnItem.adminNotes}
                          </p>
                        </div>
                      )}

                      {returnItem.refundAmount && (
                        <p className="text-sm text-green-700 mt-2">
                          <strong>Refund Amount:</strong> ₹{parseFloat(returnItem.refundAmount).toFixed(2)}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8" data-testid="no-returns">
                  <RotateCcw className="h-12 w-12 text-custom-gray mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-custom-gray mb-2">No Return Requests</h3>
                  <p className="text-custom-gray">Your return requests will appear here</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Account Tab */}
        <TabsContent value="account" className="space-y-6">
          <Card className="border-gray-200">
            <CardHeader>
              <CardTitle className="text-custom-gray" data-testid="text-account-title">
                Account Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label className="text-custom-gray">Name</Label>
                <p className="font-medium text-custom-gray" data-testid="text-account-name">
                  {user.name}
                </p>
              </div>
              <div>
                <Label className="text-custom-gray">Email</Label>
                <p className="font-medium text-custom-gray" data-testid="text-account-email">
                  {user.email}
                </p>
              </div>
              <div>
                <Label className="text-custom-gray">Account Type</Label>
                <Badge variant="secondary" data-testid="badge-account-role">
                  {user.role}
                </Badge>
              </div>
              <div>
                <Label className="text-custom-gray">Member Since</Label>
                <p className="font-medium text-custom-gray" data-testid="text-member-since">
                  {new Date(user.createdAt || '').toLocaleDateString()}
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
