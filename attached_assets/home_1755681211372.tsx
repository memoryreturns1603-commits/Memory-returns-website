import { Button } from "@/components/ui/button";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import HorizontalScroll from "@/components/horizontal-scroll";
import CategoryCard from "@/components/category-card";
import ProductCard from "@/components/product-card";
import type { Category, Product } from "@shared/schema";

export default function Home() {
  const { data: categories = [] } = useQuery<Category[]>({
    queryKey: ["/api/categories"]
  });

  const { data: products = [] } = useQuery<Product[]>({
    queryKey: ["/api/products"]
  });

  const featuredProducts = products.slice(0, 8);

  return (
    <div>
      {/* Hero Section */}
      <section className="py-16 bg-white" data-testid="section-hero">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-4xl md:text-6xl font-bold text-custom-gray mb-6" data-testid="text-hero-title">
              Create <span className="text-black">Beautiful</span> Memories
            </h2>
            <p className="text-xl text-custom-gray mb-8 max-w-3xl mx-auto" data-testid="text-hero-description">
              Discover our collection of custom frames, 3D miniatures, and artistic creations that preserve your most precious moments forever.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/products" data-testid="link-hero-shop">
                <Button className="bg-black text-white px-8 py-3 hover:bg-custom-gray transition-colors">
                  Shop Now
                </Button>
              </Link>
              <Link href="/contact" data-testid="link-hero-custom">
                <Button variant="outline" className="border-custom-gray text-custom-gray px-8 py-3 hover:bg-custom-gray hover:text-white transition-colors">
                  Custom Orders
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Horizontal Scrolling Products */}
      <HorizontalScroll />

      {/* Categories Section */}
      <section className="py-16 bg-white" data-testid="section-categories">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h3 className="text-3xl font-bold text-custom-gray text-center mb-12" data-testid="text-categories-title">
            Our Categories
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {categories.map((category) => (
              <CategoryCard key={category.id} category={category} />
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-16 bg-gray-50" data-testid="section-featured-products">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center mb-12">
            <h3 className="text-3xl font-bold text-custom-gray" data-testid="text-featured-products-title">
              Featured Products
            </h3>
            <div className="flex space-x-4">
              <Button variant="outline" className="border-custom-gray text-custom-gray hover:bg-custom-gray hover:text-white" data-testid="button-filter-all">
                All
              </Button>
              <Button variant="outline" className="border-custom-gray text-custom-gray hover:bg-custom-gray hover:text-white" data-testid="button-filter-popular">
                Popular
              </Button>
              <Button variant="outline" className="border-custom-gray text-custom-gray hover:bg-custom-gray hover:text-white" data-testid="button-filter-newest">
                Newest
              </Button>
            </div>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {featuredProducts.length > 0 ? (
              featuredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))
            ) : (
              <div className="col-span-full text-center py-12">
                <p className="text-custom-gray text-lg" data-testid="text-no-products">
                  No products available at the moment.
                </p>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
