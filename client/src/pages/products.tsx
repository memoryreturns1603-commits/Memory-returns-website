import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import ProductCard from "@/components/product-card";
import { Search } from "lucide-react";
import type { Product, Category } from "@shared/schema";

export default function Products() {
  const [location, setLocation] = useLocation();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  
  // Get category from URL params
  const urlParams = new URLSearchParams(location.split('?')[1] || '');
  const categoryFromUrl = urlParams.get('category') || '';
  const searchFromUrl = urlParams.get('search') || '';

  // Set initial search if coming from URL
  useState(() => {
    if (searchFromUrl) {
      setSearchQuery(searchFromUrl);
    }
  });

  const { data: categories = [] } = useQuery<Category[]>({
    queryKey: ["/api/categories"]
  });

  const { data: products = [], isLoading } = useQuery<Product[]>({
    queryKey: ["/api/products", { category: categoryFromUrl || selectedCategory, search: searchFromUrl || searchQuery }],
    queryFn: async () => {
      const params = new URLSearchParams();
      const category = categoryFromUrl || selectedCategory;
      const search = searchFromUrl || searchQuery;
      
      if (category) params.set('category', category);
      if (search) params.set('search', search);
      
      const url = `/api/products${params.toString() ? '?' + params.toString() : ''}`;
      const response = await fetch(url, { credentials: 'include' });
      
      if (!response.ok) {
        throw new Error(`${response.status}: ${response.statusText}`);
      }
      
      return response.json();
    }
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    // Update URL with search params
    const params = new URLSearchParams();
    if (searchQuery) params.set('search', searchQuery);
    if (selectedCategory) params.set('category', selectedCategory);
    setLocation(`/products${params.toString() ? '?' + params.toString() : ''}`);
  };

  const handleCategoryChange = (category: string) => {
    const actualCategory = category === "all" ? "" : category;
    setSelectedCategory(actualCategory);
    const params = new URLSearchParams();
    if (searchQuery) params.set('search', searchQuery);
    if (actualCategory) params.set('category', actualCategory);
    setLocation(`/products${params.toString() ? '?' + params.toString() : ''}`);
  };

  const sortedProducts = [...products].sort((a, b) => {
    switch (sortBy) {
      case 'price-low':
        return parseFloat(a.price) - parseFloat(b.price);
      case 'price-high':
        return parseFloat(b.price) - parseFloat(a.price);
      case 'name':
        return a.name.localeCompare(b.name);
      default:
        return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime();
    }
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12" data-testid="page-products">
      <div className="mb-8">
        <h1 className="text-3xl font-heading font-bold text-custom-gray mb-6" data-testid="text-products-title">
          Our Products
        </h1>
        
        {/* Search and Filters */}
        <div className="flex flex-col lg:flex-row gap-4 items-center justify-between mb-8">
          <form onSubmit={handleSearch} className="flex gap-2 flex-1 max-w-md" data-testid="form-search">
            <Input 
              type="text" 
              placeholder="Search products..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              data-testid="input-search"
            />
            <Button type="submit" size="sm" className="bg-black hover:bg-custom-gray" data-testid="button-search">
              <Search className="h-4 w-4" />
            </Button>
          </form>
          
          <div className="flex gap-4 items-center">
            <Select value={selectedCategory || categoryFromUrl || "all"} onValueChange={handleCategoryChange}>
              <SelectTrigger className="w-48" data-testid="select-category">
                <SelectValue placeholder="All Categories" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {categories.map((category) => (
                  <SelectItem key={category.id} value={category.slug}>
                    {category.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            
            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="w-40" data-testid="select-sort">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="newest">Newest</SelectItem>
                <SelectItem value="name">Name A-Z</SelectItem>
                <SelectItem value="price-low">Price: Low to High</SelectItem>
                <SelectItem value="price-high">Price: High to Low</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>
      
      {/* Products Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="bg-gray-100 rounded-lg h-64 animate-pulse" data-testid={`skeleton-product-${i}`} />
          ))}
        </div>
      ) : sortedProducts.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {sortedProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <div className="text-center py-12">
          <p className="text-custom-gray text-lg mb-4" data-testid="text-no-products">
            No products found matching your criteria.
          </p>
          <Button 
            variant="outline" 
            onClick={() => {
              setSearchQuery("");
              setSelectedCategory("");
              setLocation("/products");
            }}
            data-testid="button-clear-filters"
          >
            Clear Filters
          </Button>
        </div>
      )}
    </div>
  );
}
