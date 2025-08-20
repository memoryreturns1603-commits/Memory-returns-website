import { useState } from "react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/hooks/use-auth";
import { useCart } from "@/hooks/use-cart";
import { Search, ShoppingCart, Menu, X } from "lucide-react";

export default function Header() {
  const [, setLocation] = useLocation();
  const [searchQuery, setSearchQuery] = useState("");
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { user } = useAuth();
  const { cartCount } = useCart();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setLocation(`/products?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery("");
    }
  };

  const handleTrackingSearch = () => {
    if (searchQuery.trim()) {
      setLocation(`/tracking?id=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery("");
    }
  };

  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center">
            <Link href="/" className="text-2xl font-heading font-bold text-black hover:text-custom-gray transition-colors">
              Memory Returns
            </Link>
          </div>
          
          {/* Enhanced Search Bar */}
          <div className="hidden md:flex flex-1 max-w-lg mx-8">
            <form onSubmit={handleSearch} className="relative w-full">
              <Input 
                type="text" 
                placeholder="Search products, tracking IDs..." 
                className="w-full pl-4 pr-12 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-black focus:border-transparent"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <div className="absolute right-2 top-1/2 transform -translate-y-1/2 flex gap-1">
                <Button 
                  type="button"
                  size="sm"
                  variant="ghost"
                  className="text-custom-gray hover:text-black p-1"
                  onClick={handleTrackingSearch}
                  title="Track Order"
                >
                  📦
                </Button>
                <Button 
                  type="submit"
                  size="sm"
                  variant="ghost"
                  className="text-custom-gray hover:text-black p-1"
                >
                  <Search className="h-4 w-4" />
                </Button>
              </div>
            </form>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex space-x-8">
            <Link href="/" className="text-custom-gray hover:text-black transition-colors">Home</Link>
            <Link href="/products" className="text-custom-gray hover:text-black transition-colors">Products</Link>
            <Link href="/tracking" className="text-custom-gray hover:text-black transition-colors">Track Order</Link>
            <Link href="/custom-orders" className="text-custom-gray hover:text-black transition-colors">Custom Orders</Link>
            <Link href="/contact" className="text-custom-gray hover:text-black transition-colors">Contact</Link>
          </nav>

          <div className="flex items-center space-x-4">
            {/* Cart */}
            <Link href="/cart" className="text-custom-gray hover:text-black relative">
              <ShoppingCart className="h-6 w-6" />
              {cartCount > 0 && (
                <Badge className="absolute -top-2 -right-2 bg-black text-white text-xs rounded-full h-5 w-5 flex items-center justify-center p-0">
                  {cartCount}
                </Badge>
              )}
            </Link>

            {/* User Actions */}
            {user ? (
              <Link href={user.role === "admin" ? "/admin-dashboard" : "/dashboard"}>
                <Button className="bg-black text-white hover:bg-custom-gray transition-colors">
                  Dashboard
                </Button>
              </Link>
            ) : (
              <Link href="/login">
                <Button className="bg-black text-white hover:bg-custom-gray transition-colors">
                  Login
                </Button>
              </Link>
            )}

            {/* Mobile Menu Button */}
            <Button
              variant="ghost"
              size="sm"
              className="md:hidden text-custom-gray hover:text-black"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            >
              {isMobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </Button>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className="md:hidden py-4 border-t border-gray-200">
            <div className="flex flex-col space-y-4">
              {/* Mobile Search */}
              <form onSubmit={handleSearch} className="relative">
                <Input 
                  type="text" 
                  placeholder="Search products, tracking IDs..." 
                  className="w-full pl-4 pr-12"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                <Button 
                  type="submit"
                  size="sm"
                  variant="ghost"
                  className="absolute right-2 top-1/2 transform -translate-y-1/2 text-custom-gray hover:text-black"
                >
                  <Search className="h-4 w-4" />
                </Button>
              </form>

              {/* Mobile Navigation */}
              <nav className="flex flex-col space-y-2">
                <Link href="/" className="text-custom-gray hover:text-black py-2" onClick={() => setIsMobileMenuOpen(false)}>Home</Link>
                <Link href="/products" className="text-custom-gray hover:text-black py-2" onClick={() => setIsMobileMenuOpen(false)}>Products</Link>
                <Link href="/tracking" className="text-custom-gray hover:text-black py-2" onClick={() => setIsMobileMenuOpen(false)}>Track Order</Link>
                <Link href="/custom-orders" className="text-custom-gray hover:text-black py-2" onClick={() => setIsMobileMenuOpen(false)}>Custom Orders</Link>
                <Link href="/contact" className="text-custom-gray hover:text-black py-2" onClick={() => setIsMobileMenuOpen(false)}>Contact</Link>
              </nav>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
