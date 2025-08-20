import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import CustomOrderDesigner from "@/components/custom-order-designer";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { useLocation } from "wouter";
import { Palette, Clock, CheckCircle, Package, Eye } from "lucide-react";
import type { CustomOrder } from "@shared/schema";

export default function CustomOrders() {
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState("designer");

  const { data: customOrders = [], isLoading } = useQuery<CustomOrder[]>({
    queryKey: ["/api/custom-orders"],
    enabled: !!user
  });

  const createCustomOrderMutation = useMutation({
    mutationFn: async (orderData: any) => {
      const response = await apiRequest("POST", "/api/custom-orders", orderData);
      return response.json();
    },
    onSuccess: (order) => {
      queryClient.invalidateQueries({ queryKey: ["/api/custom-orders"] });
      toast({
        title: "Custom Order Created!",
        description: `Your custom order has been submitted for review. Order ID: ${order.id.slice(0, 8)}`,
      });
      setActiveTab("orders");
    },
    onError: (error: any) => {
      toast({
        title: "Failed to Create Order",
        description: error.message || "Something went wrong",
        variant: "destructive",
      });
    },
  });

  if (!user) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-12 text-center">
        <Palette className="mx-auto h-12 w-12 text-custom-gray mb-4" />
        <h2 className="text-2xl font-bold text-custom-gray mb-4">Login Required</h2>
        <p className="text-custom-gray mb-6">Please log in to create custom orders.</p>
        <Button onClick={() => setLocation('/login')} className="bg-black text-white hover:bg-custom-gray">
          Go to Login
        </Button>
      </div>
    );
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending':
        return <Clock className="h-4 w-4 text-yellow-600" />;
      case 'in_progress':
        return <Package className="h-4 w-4 text-blue-600" />;
      case 'completed':
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'shipped':
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      default:
        return <Clock className="h-4 w-4 text-gray-600" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'in_progress':
        return 'bg-blue-100 text-blue-800';
      case 'completed':
        return 'bg-green-100 text-green-800';
      case 'shipped':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-heading font-bold text-custom-gray mb-4">
          Custom Orders
        </h1>
        <p className="text-custom-gray max-w-2xl mx-auto">
          Create personalized products with our easy-to-use design tool or manage your existing custom orders.
        </p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="designer">Create New Order</TabsTrigger>
          <TabsTrigger value="orders">My Custom Orders ({customOrders.length})</TabsTrigger>
        </TabsList>

        {/* Custom Order Designer */}
        <TabsContent value="designer" className="space-y-6">
          <Card className="border-gray-200">
            <CardHeader>
              <CardTitle className="text-custom-gray flex items-center gap-2">
                <Palette className="h-5 w-5" />
                Product Customization Designer
              </CardTitle>
            </CardHeader>
            <CardContent>
              <CustomOrderDesigner 
                onOrderCreate={(orderData) => createCustomOrderMutation.mutate(orderData)}
              />
            </CardContent>
          </Card>
        </TabsContent>

        {/* Custom Orders List */}
        <TabsContent value="orders" className="space-y-6">
          {isLoading ? (
            <div className="space-y-4">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="bg-gray-100 rounded-lg h-32 animate-pulse" />
              ))}
            </div>
          ) : customOrders.length > 0 ? (
            <div className="space-y-4">
              {customOrders.map((order) => (
                <Card key={order.id} className="border-gray-200">
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h3 className="font-semibold text-custom-gray mb-1">
                          Custom Order #{order.id.slice(0, 8)}
                        </h3>
                        <p className="text-sm text-custom-gray">
                          {order.productType} • Created on {new Date(order.createdAt || '').toLocaleDateString()}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        {getStatusIcon(order.status)}
                        <Badge className={getStatusColor(order.status)}>
                          {order.status.replace('_', ' ').toUpperCase()}
                        </Badge>
                      </div>
                    </div>

                    {/* Specifications */}
                    {order.specifications && (
                      <div className="bg-gray-50 rounded-lg p-4 mb-4">
                        <h4 className="text-sm font-medium text-custom-gray mb-2">Specifications:</h4>
                        <div className="text-sm text-custom-gray space-y-1">
                          {Object.entries(order.specifications as any).map(([key, value]) => (
                            <div key={key} className="flex justify-between">
                              <span className="capitalize">{key.replace(/([A-Z])/g, ' $1')}:</span>
                              <span className="font-medium">
                                {typeof value === 'object' ? JSON.stringify(value) : String(value)}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Uploaded Images Preview */}
                    {order.uploadedImages && Array.isArray(order.uploadedImages) && order.uploadedImages.length > 0 && (
                      <div className="mb-4">
                        <h4 className="text-sm font-medium text-custom-gray mb-2">Uploaded Images:</h4>
                        <div className="flex gap-2 overflow-x-auto">
                          {order.uploadedImages.map((image, index) => (
                            <div key={index} className="w-16 h-16 bg-gray-100 rounded overflow-hidden flex-shrink-0">
                              <img
                                src={image as string}
                                alt={`Upload ${index + 1}`}
                                className="w-full h-full object-cover"
                              />
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Pricing */}
                    <div className="flex items-center justify-between mb-4">
                      <div className="text-sm text-custom-gray">
                        {order.estimatedPrice && (
                          <span>Estimated Price: ₹{parseFloat(order.estimatedPrice).toFixed(2)}</span>
                        )}
                        {order.finalPrice && (
                          <span className="font-semibold ml-4">
                            Final Price: ₹{parseFloat(order.finalPrice).toFixed(2)}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Admin Notes */}
                    {order.notes && (
                      <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-4">
                        <h4 className="text-sm font-medium text-blue-800 mb-1">Notes from Admin:</h4>
                        <p className="text-sm text-blue-700">{order.notes}</p>
                      </div>
                    )}

                    {/* Actions */}
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        className="border-custom-gray text-custom-gray hover:bg-custom-gray hover:text-white"
                      >
                        <Eye className="h-4 w-4 mr-1" />
                        View Details
                      </Button>

                      {order.status === 'completed' && (
                        <Button
                          size="sm"
                          className="bg-black text-white hover:bg-custom-gray"
                        >
                          Approve & Order
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card className="border-gray-200">
              <CardContent className="p-12 text-center">
                <Palette className="mx-auto h-12 w-12 text-custom-gray mb-4" />
                <h3 className="text-lg font-semibold text-custom-gray mb-2">
                  No Custom Orders Yet
                </h3>
                <p className="text-custom-gray mb-6">
                  Start creating personalized products with our designer tool.
                </p>
                <Button
                  onClick={() => setActiveTab("designer")}
                  className="bg-black text-white hover:bg-custom-gray"
                >
                  Create Your First Custom Order
                </Button>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
