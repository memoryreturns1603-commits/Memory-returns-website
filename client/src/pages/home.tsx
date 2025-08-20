import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { useQuery } from "@tanstack/react-query";
import ProductCard from "@/components/product-card";
import CategoryCard from "@/components/category-card";
import type { Product, Category } from "@shared/schema";

export default function Home() {
  const { data: products = [] } = useQuery<Product[]>({
    queryKey: ["/api/products"],
  });

  const { data: categories = [] } = useQuery<Category[]>({
    queryKey: ["/api/categories"],
  });

  const featuredProducts = products.slice(0, 4);

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-4xl md:text-6xl font-heading font-bold text-custom-gray mb-6">
              Create <span className="text-black">Beautiful</span> Memories
            </h1>
            <p className="text-xl text-custom-gray mb-8 max-w-3xl mx-auto">
              Discover our collection of custom frames, 3D miniatures, and artistic creations that preserve your most precious moments forever.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/products">
                <Button className="bg-black text-white px-8 py-3 rounded-lg hover:bg-custom-gray transition-colors">
                  Shop Now
                </Button>
              </Link>
              <Link href="/custom-orders">
                <Button 
                  variant="outline" 
                  className="border-custom-gray text-custom-gray px-8 py-3 rounded-lg hover:bg-custom-gray hover:text-white transition-colors"
                >
                  Custom Orders
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-heading font-bold text-custom-gray mb-4">Shop by Category</h2>
            <p className="text-custom-gray max-w-2xl mx-auto">
              Explore our diverse range of products designed to capture and preserve your most cherished memories.
            </p>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {categories.map((category) => {
              const categoryProducts = products.filter(product => product.categoryId === category.id);
              return (
                <CategoryCard 
                  key={category.id} 
                  category={category} 
                  productCount={categoryProducts.length} 
                />
              );
            })}
          </div>
        </div>
      </section>

      {/* Featured Products Section */}
      {featuredProducts.length > 0 && (
        <section className="py-16 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center mb-12">
              <h2 className="text-3xl font-heading font-bold text-custom-gray">Featured Products</h2>
              <Link href="/products">
                <Button variant="outline" className="border-custom-gray text-custom-gray hover:bg-custom-gray hover:text-white">
                  View All Products
                </Button>
              </Link>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {featuredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Features Section */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-heading font-bold text-custom-gray mb-4">Why Choose Memory Returns?</h2>
            <p className="text-custom-gray max-w-2xl mx-auto">
              We're committed to providing you with the highest quality products and exceptional service.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-black text-white rounded-full flex items-center justify-center mx-auto mb-4 text-2xl">
                🎨
              </div>
              <h3 className="text-xl font-semibold text-custom-gray mb-2">Custom Designs</h3>
              <p className="text-custom-gray">
                Every product is uniquely crafted to your specifications with our advanced customization tools.
              </p>
            </div>
            
            <div className="text-center">
              <div className="w-16 h-16 bg-black text-white rounded-full flex items-center justify-center mx-auto mb-4 text-2xl">
                🚚
              </div>
              <h3 className="text-xl font-semibold text-custom-gray mb-2">Fast Shipping</h3>
              <p className="text-custom-gray">
                Real-time tracking with multiple courier partners for reliable and fast delivery nationwide.
              </p>
            </div>
            
            <div className="text-center">
              <div className="w-16 h-16 bg-black text-white rounded-full flex items-center justify-center mx-auto mb-4 text-2xl">
                ✨
              </div>
              <h3 className="text-xl font-semibold text-custom-gray mb-2">Premium Quality</h3>
              <p className="text-custom-gray">
                We use only the finest materials and craftsmanship to ensure your memories last a lifetime.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-black text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-heading font-bold mb-4">Ready to Preserve Your Memories?</h2>
          <p className="text-xl mb-8 max-w-2xl mx-auto">
            Start creating your custom products today or browse our collection of ready-made items.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/custom-orders">
              <Button className="bg-white text-black hover:bg-gray-100 px-8 py-3">
                Start Customizing
              </Button>
            </Link>
            <Link href="/products">
              <Button 
                variant="outline" 
                className="border-white text-white hover:bg-white hover:text-black px-8 py-3"
              >
                Browse Products
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
