import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useCart } from "@/hooks/use-cart";
import { useAuth } from "@/hooks/use-auth";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Link, useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

const checkoutSchema = z.object({
  shippingAddress: z.string().min(10, "Please provide a complete address"),
  shippingDetails: z.string().optional()
});

export default function Checkout() {
  const { cartItems, cartTotal, isLoading: cartLoading } = useCart();
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [, setLocation] = useLocation();

  const form = useForm({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      shippingAddress: "",
      shippingDetails: ""
    }
  });

  const createOrderMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await apiRequest("POST", "/api/orders", data);
      return response.json();
    },
    onSuccess: (order) => {
      queryClient.invalidateQueries({ queryKey: ["/api/cart"] });
      queryClient.invalidateQueries({ queryKey: ["/api/orders"] });
      toast({
        title: "Success!",
        description: `Order #${order.id.slice(0, 8)} created successfully`
      });
      setLocation('/dashboard');
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create order",
        variant: "destructive"
      });
    }
  });

  if (!user) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-12 text-center" data-testid="checkout-login-required">
        <h2 className="text-2xl font-bold text-custom-gray mb-4">Login Required</h2>
        <p className="text-custom-gray mb-6">Please log in to proceed with checkout.</p>
        <Link href="/login" data-testid="link-login">
          <Button className="bg-black text-white hover:bg-custom-gray">
            Go to Login
          </Button>
        </Link>
      </div>
    );
  }

  if (cartLoading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12" data-testid="checkout-loading">
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-gray-200 rounded w-32"></div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="h-96 bg-gray-200 rounded"></div>
            <div className="h-96 bg-gray-200 rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  if (cartItems.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-12 text-center" data-testid="checkout-empty-cart">
        <h2 className="text-2xl font-bold text-custom-gray mb-4">Cart is Empty</h2>
        <p className="text-custom-gray mb-6">Add some items to your cart before checkout.</p>
        <Link href="/products" data-testid="link-products">
          <Button className="bg-black text-white hover:bg-custom-gray">
            Shop Products
          </Button>
        </Link>
      </div>
    );
  }

  const onSubmit = (data: any) => {
    createOrderMutation.mutate(data);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-12" data-testid="page-checkout">
      <h1 className="text-3xl font-bold text-custom-gray mb-8" data-testid="text-checkout-title">
        Checkout
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Shipping Information */}
        <Card className="border-gray-200">
          <CardHeader>
            <CardTitle className="text-custom-gray" data-testid="text-shipping-title">
              Shipping Information
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6" data-testid="form-checkout">
                <FormField
                  control={form.control}
                  name="shippingAddress"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel data-testid="label-shipping-address">Shipping Address</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="Enter your complete shipping address"
                          className="min-h-[120px]"
                          data-testid="textarea-shipping-address"
                          {...field} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="shippingDetails"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel data-testid="label-shipping-details">Special Instructions (Optional)</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="Any special delivery instructions..."
                          data-testid="textarea-shipping-details"
                          {...field} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Payment Information */}
                <div className="border-t pt-6">
                  <h3 className="text-lg font-semibold text-custom-gray mb-4" data-testid="text-payment-title">
                    Payment Information
                  </h3>
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <p className="text-blue-800 text-sm" data-testid="text-payment-mock">
                      💳 This is a demo checkout. Payment processing is simulated.
                    </p>
                  </div>
                </div>

                <Button 
                  type="submit" 
                  className="w-full bg-black text-white hover:bg-custom-gray"
                  disabled={createOrderMutation.isPending}
                  data-testid="button-place-order"
                >
                  {createOrderMutation.isPending ? "Placing Order..." : `Place Order - $${cartTotal.toFixed(2)}`}
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>

        {/* Order Summary */}
        <Card className="border-gray-200">
          <CardHeader>
            <CardTitle className="text-custom-gray" data-testid="text-order-summary-title">
              Order Summary
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3" data-testid="container-order-items">
              {cartItems.map((item: any) => (
                <div key={item.id} className="flex justify-between items-center" data-testid={`order-item-${item.id}`}>
                  <div>
                    <p className="font-medium text-custom-gray" data-testid={`text-item-name-${item.id}`}>
                      {item.product?.name}
                    </p>
                    <p className="text-sm text-custom-gray" data-testid={`text-item-quantity-${item.id}`}>
                      Qty: {item.quantity}
                    </p>
                  </div>
                  <span className="font-semibold" data-testid={`text-item-total-${item.id}`}>
                    ${(parseFloat(item.product?.price || 0) * item.quantity).toFixed(2)}
                  </span>
                </div>
              ))}
            </div>

            <div className="border-t pt-4 space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-custom-gray">Subtotal:</span>
                <span data-testid="text-subtotal">${cartTotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-custom-gray">Shipping:</span>
                <span className="text-green-600" data-testid="text-shipping">Free</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-custom-gray">Tax:</span>
                <span data-testid="text-tax">$0.00</span>
              </div>
              <div className="border-t pt-2">
                <div className="flex justify-between items-center">
                  <span className="text-lg font-semibold text-custom-gray">Total:</span>
                  <span className="text-lg font-bold text-black" data-testid="text-total">
                    ${cartTotal.toFixed(2)}
                  </span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
