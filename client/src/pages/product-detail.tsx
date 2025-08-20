import { useParams, useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useCart } from "@/hooks/use-cart";
import { useAuth } from "@/hooks/use-auth";
import { ArrowLeft } from "lucide-react";
import type { Product } from "@shared/schema";

export default function ProductDetail() {
  const { id } = useParams();
  const [, setLocation] = useLocation();
  const { addToCart, isAddingToCart } = useCart();
  const { user } = useAuth();

  const { data: product, isLoading } = useQuery<Product>({
    queryKey: ["/api/products", id]
  });

  const handleAddToCart = () => {
    if (!user) {
      setLocation('/login');
      return;
    }
    if (product) {
      addToCart({ productId: product.id });
    }
  };

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12" data-testid="loading-product-detail">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-32 mb-8"></div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            <div className="h-96 bg-gray-200 rounded-lg"></div>
            <div className="space-y-4">
              <div className="h-8 bg-gray-200 rounded w-3/4"></div>
              <div className="h-4 bg-gray-200 rounded w-1/2"></div>
              <div className="h-20 bg-gray-200 rounded"></div>
              <div className="h-10 bg-gray-200 rounded w-32"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 text-center" data-testid="product-not-found">
        <h1 className="text-2xl font-bold text-custom-gray mb-4">Product Not Found</h1>
        <Button onClick={() => setLocation('/products')} data-testid="button-back-to-products">
          Back to Products
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12" data-testid="page-product-detail">
      <Button 
        variant="ghost" 
        className="mb-8 text-custom-gray hover:text-black"
        onClick={() => setLocation('/products')}
        data-testid="button-back"
      >
        <ArrowLeft className="h-4 w-4 mr-2" />
        Back to Products
      </Button>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        {/* Product Image */}
        <div className="aspect-square bg-gray-100 rounded-lg overflow-hidden" data-testid="container-product-image">
          {product.image ? (
            <img 
              src={product.image} 
              alt={product.name}
              className="w-full h-full object-cover"
              data-testid="img-product-main"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-custom-gray" data-testid="text-no-image">
              No Image Available
            </div>
          )}
        </div>

        {/* Product Details */}
        <div className="space-y-6">
          <div>
            <h1 className="text-3xl font-heading font-bold text-custom-gray mb-2" data-testid="text-product-name">
              {product.name}
            </h1>
            <p className="text-2xl font-bold text-black" data-testid="text-product-price">
              ₹{parseFloat(product.price).toFixed(2)}
            </p>
          </div>

          {product.description && (
            <div>
              <h3 className="text-lg font-semibold text-custom-gray mb-2">Description</h3>
              <p className="text-custom-gray leading-relaxed" data-testid="text-product-description">
                {product.description}
              </p>
            </div>
          )}

          <div className="flex items-center gap-4">
            <Badge 
              variant={(product.stock !== null && product.stock > 0) ? "secondary" : "destructive"}
              data-testid="badge-stock-status"
            >
              {(product.stock !== null && product.stock > 0) ? `${product.stock} in stock` : 'Out of Stock'}
            </Badge>
            {product.isActive && (
              <Badge variant="outline" data-testid="badge-active">Active</Badge>
            )}
            {product.isCustomizable && (
              <Badge variant="outline" data-testid="badge-customizable">Customizable</Badge>
            )}
          </div>

          {product.stock !== null && product.stock <= 5 && product.stock > 0 && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <p className="text-yellow-800 text-sm" data-testid="text-low-stock">
                ⚠️ Only {product.stock} left in stock - order soon!
              </p>
            </div>
          )}

          <div className="flex gap-4">
            {product.isCustomizable ? (
              <Button 
                size="lg"
                className="flex-1 bg-black text-white hover:bg-custom-gray"
                onClick={() => setLocation('/custom-orders')}
                disabled={product.stock !== null && product.stock === 0}
                data-testid="button-customize"
              >
                {(product.stock !== null && product.stock === 0) ? 'Out of Stock' : 'Customize Product'}
              </Button>
            ) : (
              <Button 
                size="lg"
                className="flex-1 bg-black text-white hover:bg-custom-gray"
                onClick={handleAddToCart}
                disabled={isAddingToCart || (product.stock !== null && product.stock === 0)}
                data-testid="button-add-to-cart"
              >
                {(product.stock !== null && product.stock === 0) ? 'Out of Stock' : isAddingToCart ? 'Adding...' : 'Add to Cart'}
              </Button>
            )}
          </div>

          <Card className="border-gray-200">
            <CardContent className="p-6">
              <h3 className="font-semibold text-custom-gray mb-4" data-testid="text-custom-order-title">
                Need a Custom Order?
              </h3>
              <p className="text-sm text-custom-gray mb-4" data-testid="text-custom-order-description">
                We can customize this product to your specific needs. Upload your image or provide details about your requirements.
              </p>
              <Button 
                variant="outline" 
                className="border-custom-gray text-custom-gray hover:bg-custom-gray hover:text-white"
                onClick={() => setLocation('/custom-orders')}
                data-testid="button-custom-order"
              >
                Request Custom Order
              </Button>
            </CardContent>
          </Card>

          {/* Product Features */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-6 border-t border-gray-200">
            <div className="text-center">
              <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-2">
                🚚
              </div>
              <h4 className="font-medium text-custom-gray mb-1">Fast Shipping</h4>
              <p className="text-xs text-gray-500">2-5 business days</p>
            </div>
            
            <div className="text-center">
              <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-2">
                🛡️
              </div>
              <h4 className="font-medium text-custom-gray mb-1">Quality Guarantee</h4>
              <p className="text-xs text-gray-500">Premium materials</p>
            </div>
            
            <div className="text-center">
              <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-2">
                📞
              </div>
              <h4 className="font-medium text-custom-gray mb-1">24/7 Support</h4>
              <p className="text-xs text-gray-500">We're here to help</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
