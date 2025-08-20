import { useQuery } from "@tanstack/react-query";
import type { Product } from "@shared/schema";

export default function HorizontalScroll() {
  const { data: products = [] } = useQuery<Product[]>({
    queryKey: ["/api/products"]
  });

  const featuredProducts = products.slice(0, 8);

  return (
    <section className="py-8 border-y border-gray-100 overflow-hidden" data-testid="section-horizontal-scroll">
      <div className="flex items-center whitespace-nowrap">
        <div className="flex items-center space-x-8 horizontal-scroll" data-testid="container-scroll-products">
          {featuredProducts.map((product, index) => (
            <div key={product.id} className="flex items-center space-x-8">
              <span className="text-2xl font-medium text-custom-gray" data-testid={`text-product-${index}`}>
                {product.name}
              </span>
              <span className="text-custom-gray">•</span>
            </div>
          ))}
          {featuredProducts.length === 0 && (
            <div className="flex items-center space-x-8">
              <span className="text-2xl font-medium text-custom-gray" data-testid="text-placeholder-1">
                Custom Photo Frame
              </span>
              <span className="text-custom-gray">•</span>
              <span className="text-2xl font-medium text-custom-gray" data-testid="text-placeholder-2">
                3D Memory Box
              </span>
              <span className="text-custom-gray">•</span>
              <span className="text-2xl font-medium text-custom-gray" data-testid="text-placeholder-3">
                Digital Portrait
              </span>
              <span className="text-custom-gray">•</span>
              <span className="text-2xl font-medium text-custom-gray" data-testid="text-placeholder-4">
                Resin Art Piece
              </span>
              <span className="text-custom-gray">•</span>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
