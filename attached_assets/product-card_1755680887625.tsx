import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select"; 
import { useCart } from "@/hooks/use-cart";
import { useAuth } from "@/hooks/use-auth";
import { Link } from "wouter";
import type { Product } from "@shared/schema";

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const { addToCart, isAddingToCart } = useCart();
  const { user } = useAuth();

  const handleAddToCart = () => {
    if (!user) {
      window.location.href = '/login';
      return;
    }
    addToCart({ productId: product.id });
  };

  return (
    <Card className="bg-white border border-gray-200 overflow-hidden hover:border-custom-gray transition-colors group">
      <div className="w-full h-48 bg-gray-100 flex items-center justify-center">
        {product.image ? (
          <img 
            src={product.image} 
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            data-testid={`img-product-${product.id}`}
          />
        ) : (
          <div className="text-custom-gray text-sm">
            No Image Available
          </div>
        )}
      </div>
      <CardContent className="p-4">
        <Link href={`/products/${product.id}`}>
          <h4 className="font-semibold text-custom-gray mb-2 cursor-pointer hover:text-black transition-colors">
            {product.name}
          </h4>
        </Link>
        {product.description && (
          <p className="text-sm text-custom-gray mb-3 line-clamp-2">
            {product.description}
          </p>
        )}

        {/* ✅ Select dropdown for variant/category */}
        <Select>
          <SelectTrigger className="w-full mb-3">
            <SelectValue placeholder="Choose an option" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="small">Small</SelectItem>
            <SelectItem value="medium">Medium</SelectItem>
            <SelectItem value="large">Large</SelectItem>
          </SelectContent>
        </Select>

        <div className="flex justify-between items-center">
          <span className="text-lg font-bold text-black">
            ${parseFloat(product.price).toFixed(2)}
          </span>
          <Button 
            className="bg-black text-white hover:bg-custom-gray transition-colors text-sm"
            onClick={handleAddToCart}
            disabled={isAddingToCart || product.stock === 0}
          >
            {product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
          </Button>
        </div>

        {product.stock <= 5 && product.stock > 0 && (
          <p className="text-xs text-red-600 mt-2">
            Only {product.stock} left in stock
          </p>
        )}
      </CardContent>
    </Card>
  );
}
