import { Link, useLocation } from "wouter";
import { useState } from "react";
import { ShoppingCart, User, Search, Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { useCart } from "@/hooks/use-cart";

export default function Header() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [location] = useLocation();
  const { user, logout } = useAuth();
  const { cartCount } = useCart();

  const navigation = [
    { name: "Home", href: "/" },
    { name: "Products", href: "/products" },
    { name: "Contact", href: "/contact" }
  ];

  return (
    <header className="sticky top-0 bg-white shadow-sm z-50 border-b border-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo and Brand */}
          <Link href="/" data-testid="link-home">
            <div className="flex flex-col cursor-pointer">
              <h1 className="font-fatlion text-2xl font-bold text-custom-gray" data-testid="text-brand-title">
                Memory Returns
              </h1>
              <p className="font-crimson text-sm text-custom-gray -mt-1" data-testid="text-brand-subtitle">
                MINIATURE WORLD
              </p>
            </div>
          </Link>
          
          {/* Navigation */}
          <nav className="hidden md:flex space-x-8">
            {navigation.map((item) => (
              <Link key={item.name} href={item.href} data-testid={`link-nav-${item.name.toLowerCase()}`}>
                <span className={`text-custom-gray hover:text-black transition-colors cursor-pointer ${
                  location === item.href ? 'text-black font-medium' : ''
                }`}>
                  {item.name}
                </span>
              </Link>
            ))}
          </nav>
          
          {/* User Actions */}
          <div className="flex items-center space-x-4">
            <Button variant="ghost" size="sm" className="text-custom-gray hover:text-black" data-testid="button-search">
              <Search className="h-4 w-4" />
            </Button>
            
            <Link href="/cart" data-testid="link-cart">
              <Button variant="ghost" size="sm" className="text-custom-gray hover:text-black relative">
                <ShoppingCart className="h-4 w-4" />
                {cartCount > 0 && (
                  <span className="absolute -top-2 -right-2 bg-black text-white text-xs rounded-full h-5 w-5 flex items-center justify-center" data-testid="text-cart-count">
                    {cartCount}
                  </span>
                )}
              </Button>
            </Link>
            
            {user ? (
              <div className="flex items-center space-x-2">
                <Link href="/dashboard" data-testid="link-dashboard">
                  <Button variant="ghost" size="sm" className="text-custom-gray hover:text-black">
                    <User className="h-4 w-4" />
                    <span className="ml-1 hidden sm:inline" data-testid="text-user-name">{user.name}</span>
                  </Button>
                </Link>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={() => logout()} 
                  className="text-custom-gray hover:text-black"
                  data-testid="button-logout"
                >
                  Logout
                </Button>
              </div>
            ) : (
              <Link href="/login" data-testid="link-login">
                <Button variant="ghost" size="sm" className="text-custom-gray hover:text-black">
                  <User className="h-4 w-4" />
                  <span className="ml-1 hidden sm:inline">Login</span>
                </Button>
              </Link>
            )}
            
            <Button 
              variant="ghost" 
              size="sm" 
              className="md:hidden text-custom-gray hover:text-black"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              data-testid="button-mobile-menu"
            >
              {isMobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </Button>
          </div>
        </div>
      </div>
      
      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="md:hidden border-t border-gray-100" data-testid="nav-mobile-menu">
          <div className="px-4 py-3 space-y-3">
            {navigation.map((item) => (
              <Link key={item.name} href={item.href} data-testid={`link-mobile-${item.name.toLowerCase()}`}>
                <span 
                  className="block text-custom-gray hover:text-black transition-colors cursor-pointer"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  {item.name}
                </span>
              </Link>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}
