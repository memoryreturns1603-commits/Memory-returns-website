import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useCart } from "@/hooks/use-cart";
import { useAuth } from "@/hooks/use-auth";
import { Link, useLocation } from "wouter";
import { Trash2, Plus, Minus } from "lucide-react";

export default function Cart() {
  const { cartItems, cartTotal, updateCart, removeFromCart, isLoading } = useCart();
  const { user } = useAuth();
  const [, setLocation] = useLocation();

  if (!user) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-12 text-center" data-testid="cart-login-required">
        <h2 className="text-2xl font-bold text-custom-gray mb-4">Login Required</h2>
        <p className="text-custom-gray mb-6">Please log in to view your cart.</p>
        <Link href="/login" data-testid="link-login">
          <Button className="bg-black text-white hover:bg-custom-gray">
            Go to Login
          </Button>
        </Link>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12" data-testid="cart-loading">
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-gray-200 rounded w-32"></div>
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-24 bg-gray-200 rounded"></div>
          ))}
        </div>
      </div>
    );
  }

  const handleQuantityChange = (itemId: string, newQuantity: number) => {
    if (newQuantity < 1) {
      removeFromCart(itemId);
    } else {
      updateCart({ id: itemId, quantity: newQuantity });
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-12" data-testid="page-cart">
      <h1 className="text-3xl font-bold text-custom-gray mb-8" data-testid="text-cart-title">
        Shopping Cart
      </h1>

      {cartItems.length === 0 ? (
        <div className="text-center py-12" data-testid="cart-empty">
          <p className="text-custom-gray text-lg mb-6">Your cart is empty</p>
          <Link href="/products" data-testid="link-continue-shopping">
            <Button className="bg-black text-white hover:bg-custom-gray">
              Continue Shopping
            </Button>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-4">
            {cartItems.map((item: any) => (
              <Card key={item.id} className="border-gray-200" data-testid={`cart-item-${item.id}`}>
                <CardContent className="p-6">
                  <div className="flex items-center gap-4">
                    <div className="w-20 h-20 bg-gray-100 rounded-lg overflow-hidden">
                      {item.product?.image ? (
                        <img 
                          src={item.product.image} 
                          alt={item.product?.name}
                          className="w-full h-full object-cover"
                          data-testid={`img-cart-item-${item.id}`}
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-xs text-custom-gray">
                          No Image
                        </div>
                      )}
                    </div>
                    
                    <div className="flex-1">
                      <h3 className="font-semibold text-custom-gray" data-testid={`text-cart-item-name-${item.id}`}>
                        {item.product?.name}
                      </h3>
                      <p className="text-custom-gray" data-testid={`text-cart-item-price-${item.id}`}>
                        ${parseFloat(item.product?.price || 0).toFixed(2)}
                      </p>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleQuantityChange(item.id, item.quantity - 1)}
                        data-testid={`button-decrease-${item.id}`}
                      >
                        <Minus className="h-4 w-4" />
                      </Button>
                      <Input
                        type="number"
                        min="1"
                        value={item.quantity}
                        onChange={(e) => handleQuantityChange(item.id, parseInt(e.target.value) || 1)}
                        className="w-16 text-center"
                        data-testid={`input-quantity-${item.id}`}
                      />
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleQuantityChange(item.id, item.quantity + 1)}
                        data-testid={`button-increase-${item.id}`}
                      >
                        <Plus className="h-4 w-4" />
                      </Button>
                    </div>
                    
                    <p className="font-semibold text-custom-gray" data-testid={`text-cart-item-total-${item.id}`}>
                      ${(parseFloat(item.product?.price || 0) * item.quantity).toFixed(2)}
                    </p>
                    
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => removeFromCart(item.id)}
                      className="text-red-600 hover:text-red-700"
                      data-testid={`button-remove-${item.id}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Order Summary */}
          <div>
            <Card className="border-gray-200">
              <CardHeader>
                <CardTitle className="text-custom-gray" data-testid="text-order-summary-title">
                  Order Summary
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-custom-gray">Subtotal:</span>
                  <span className="font-semibold" data-testid="text-subtotal">
                    ${cartTotal.toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-custom-gray">Shipping:</span>
                  <span className="text-custom-gray" data-testid="text-shipping">Free</span>
                </div>
                <div className="border-t pt-4">
                  <div className="flex justify-between items-center">
                    <span className="text-lg font-semibold text-custom-gray">Total:</span>
                    <span className="text-lg font-bold text-black" data-testid="text-total">
                      ${cartTotal.toFixed(2)}
                    </span>
                  </div>
                </div>
                <Button 
                  className="w-full bg-black text-white hover:bg-custom-gray"
                  onClick={() => setLocation('/checkout')}
                  data-testid="button-checkout"
                >
                  Proceed to Checkout
                </Button>
                <Link href="/products" data-testid="link-continue-shopping-summary">
                  <Button variant="outline" className="w-full border-custom-gray text-custom-gray hover:bg-custom-gray hover:text-white">
                    Continue Shopping
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
