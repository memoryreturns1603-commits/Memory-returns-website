import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useQuery } from "@tanstack/react-query";
import { useCart } from "@/hooks/use-cart";
import { useAuth } from "@/hooks/use-auth";
import { Trash2, Plus, Minus, ShoppingCart } from "lucide-react";
import type { Product } from "@shared/schema";

export default function Cart() {
  const { user } = useAuth();
  const { cartItems, isLoading, updateCart, removeFromCart, isUpdatingCart, isRemovingFromCart } = useCart();

  // Fetch product details for cart items
  const { data: products = [] } = useQuery<Product[]>({
    queryKey: ["/api/products"],
    enabled: cartItems.length > 0
  });

  if (!user) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-12 text-center">
        <ShoppingCart className="mx-auto h-12 w-12 text-custom-gray mb-4" />
        <h2 className="text-2xl font-bold text-custom-gray mb-4">Login Required</h2>
        <p className="text-custom-gray mb-6">Please log in to view your cart.</p>
        <Link href="/login">
          <Button className="bg-black text-white hover:bg-custom-gray">
            Go to Login
          </Button>
        </Link>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12">
        <h1 className="text-3xl font-heading font-bold text-custom-gray mb-8">Shopping Cart</h1>
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="bg-gray-100 rounded-lg h-24 animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  if (cartItems.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-12 text-center">
        <ShoppingCart className="mx-auto h-12 w-12 text-custom-gray mb-4" />
        <h2 className="text-2xl font-bold text-custom-gray mb-4">Your Cart is Empty</h2>
        <p className="text-custom-gray mb-6">
          Looks like you haven't added any items to your cart yet.
        </p>
        <Link href="/products">
          <Button className="bg-black text-white hover:bg-custom-gray">
            Start Shopping
          </Button>
        </Link>
      </div>
    );
  }

  // Calculate totals
  const subtotal = cartItems.reduce((total, item) => {
    const product = products.find(p => p.id === item.productId);
    return total + (product ? parseFloat(product.price) * item.quantity : 0);
  }, 0);

  const shipping = subtotal > 1000 ? 0 : 99;
  const total = subtotal + shipping;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="text-3xl font-heading font-bold text-custom-gray mb-8">
        Shopping Cart ({cartItems.length} {cartItems.length === 1 ? 'item' : 'items'})
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Cart Items */}
        <div className="lg:col-span-2 space-y-4">
          {cartItems.map((item) => {
            const product = products.find(p => p.id === item.productId);
            if (!product) return null;

            return (
              <Card key={item.id} className="border-gray-200">
                <CardContent className="p-6">
                  <div className="flex items-center gap-4">
                    {/* Product Image */}
                    <div className="w-20 h-20 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
                      {product.image ? (
                        <img
                          src={product.image}
                          alt={product.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-gray-400">
                          No Image
                        </div>
                      )}
                    </div>

                    {/* Product Details */}
                    <div className="flex-1 min-w-0">
                      <Link href={`/products/${product.id}`}>
                        <h3 className="font-semibold text-custom-gray hover:text-black transition-colors">
                          {product.name}
                        </h3>
                      </Link>
                      <p className="text-sm text-gray-500 mt-1 line-clamp-2">
                        {product.description}
                      </p>
                      <div className="flex items-center gap-2 mt-2">
                        <span className="font-bold text-black">
                          ₹{parseFloat(product.price).toFixed(2)}
                        </span>
                        {product.isCustomizable && (
                          <Badge variant="outline" className="text-xs">
                            Customizable
                          </Badge>
                        )}
                      </div>
                    </div>

                    {/* Quantity Controls */}
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => updateCart({ id: item.id, quantity: Math.max(1, item.quantity - 1) })}
                        disabled={isUpdatingCart || item.quantity <= 1}
                      >
                        <Minus className="h-4 w-4" />
                      </Button>
                      <span className="w-8 text-center font-medium">{item.quantity}</span>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => updateCart({ id: item.id, quantity: item.quantity + 1 })}
                        disabled={isUpdatingCart}
                      >
                        <Plus className="h-4 w-4" />
                      </Button>
                    </div>

                    {/* Remove Button */}
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => removeFromCart(item.id)}
                      disabled={isRemovingFromCart}
                      className="text-red-600 hover:text-red-700 hover:bg-red-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>

                  {/* Customizations */}
                  {item.customizations && (
                    <div className="mt-4 p-3 bg-gray-50 rounded-lg">
                      <h4 className="text-sm font-medium text-custom-gray mb-2">Customizations:</h4>
                      <pre className="text-xs text-custom-gray whitespace-pre-wrap">
                        {JSON.stringify(item.customizations, null, 2)}
                      </pre>
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Order Summary */}
        <div>
          <Card className="border-gray-200 sticky top-4">
            <CardHeader>
              <CardTitle className="text-custom-gray">Order Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between">
                <span className="text-custom-gray">Subtotal</span>
                <span className="font-medium">₹{subtotal.toFixed(2)}</span>
              </div>

              <div className="flex justify-between">
                <span className="text-custom-gray">Shipping</span>
                <span className="font-medium">
                  {shipping === 0 ? (
                    <span className="text-green-600">Free</span>
                  ) : (
                    `₹${shipping.toFixed(2)}`
                  )}
                </span>
              </div>

              {shipping > 0 && (
                <p className="text-xs text-gray-500">
                  Free shipping on orders over ₹1,000
                </p>
              )}

              <hr className="border-gray-200" />

              <div className="flex justify-between">
                <span className="font-semibold text-custom-gray">Total</span>
                <span className="font-bold text-black text-lg">₹{total.toFixed(2)}</span>
              </div>

              <Link href="/checkout" className="block">
                <Button className="w-full bg-black text-white hover:bg-custom-gray">
                  Proceed to Checkout
                </Button>
              </Link>

              <Link href="/products" className="block">
                <Button variant="outline" className="w-full border-custom-gray text-custom-gray hover:bg-custom-gray hover:text-white">
                  Continue Shopping
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
