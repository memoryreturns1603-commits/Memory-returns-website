import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useCart } from "@/hooks/use-cart";
import { useAuth } from "@/hooks/use-auth";
import type { Product } from "@shared/schema";

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const { addToCart, isAddingToCart } = useCart();
  const { user } = useAuth();

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault(); // Prevent navigation when clicking the button
    
    if (!user) {
      // Redirect to login if not authenticated
      window.location.href = '/login';
      return;
    }
    
    addToCart({ productId: product.id, quantity: 1 });
  };

  return (
    <Link href={`/products/${product.id}`}>
      <div className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow group">
        <div className="aspect-square bg-gray-100 overflow-hidden">
          {product.image ? (
            <img 
              src={product.image} 
              alt={product.name}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
                e.currentTarget.nextElementSibling?.classList.remove('hidden');
              }}
            />
          ) : null}
          <div className="w-full h-full flex items-center justify-center text-custom-gray bg-gray-100 hidden">
            No Image Available
          </div>
        </div>
        <div className="p-4">
          <h4 className="font-semibold text-custom-gray mb-2 line-clamp-2">
            {product.name}
          </h4>
          {product.description && (
            <p className="text-sm text-custom-gray mb-3 line-clamp-2">
              {product.description}
            </p>
          )}
          <div className="flex items-center justify-between mb-3">
            <span className="text-lg font-bold text-black">
              ₹{parseFloat(product.price).toFixed(2)}
            </span>
            {product.stock !== null && product.stock <= 5 && product.stock > 0 && (
              <Badge variant="outline" className="text-xs">
                Only {product.stock} left
              </Badge>
            )}
          </div>
          <div className="flex gap-2">
            {product.isCustomizable ? (
              <Button 
                className="flex-1 bg-black text-white hover:bg-custom-gray transition-colors text-sm"
                onClick={handleAddToCart}
                disabled={isAddingToCart || (product.stock !== null && product.stock === 0)}
              >
                {(product.stock !== null && product.stock === 0) ? 'Out of Stock' : 'Customize'}
              </Button>
            ) : (
              <Button 
                className="flex-1 bg-black text-white hover:bg-custom-gray transition-colors text-sm"
                onClick={handleAddToCart}
                disabled={isAddingToCart || (product.stock !== null && product.stock === 0)}
              >
                {(product.stock !== null && product.stock === 0) ? 'Out of Stock' : isAddingToCart ? 'Adding...' : 'Add to Cart'}
              </Button>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}
