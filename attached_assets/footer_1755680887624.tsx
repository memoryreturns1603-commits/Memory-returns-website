import { Link } from "wouter";

export default function Footer() {
  return (
    <footer className="bg-gray-50 py-12 border-t border-gray-200" data-testid="footer-main">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <div className="flex flex-col mb-4">
              <h1 className="font-fatlion text-xl font-bold text-custom-gray" data-testid="text-footer-brand">
                Memory Returns
              </h1>
              <p className="font-crimson text-sm text-custom-gray" data-testid="text-footer-subtitle">
                MINIATURE WORLD
              </p>
            </div>
            <p className="text-custom-gray text-sm" data-testid="text-footer-description">
              Creating beautiful memories through custom art and miniatures.
            </p>
          </div>
          
          <div>
            <h5 className="font-semibold text-custom-gray mb-4" data-testid="text-footer-quicklinks-title">
              Quick Links
            </h5>
            <div className="space-y-2">
              <Link href="/" data-testid="link-footer-home">
                <span className="block text-custom-gray hover:text-black transition-colors text-sm cursor-pointer">
                  Home
                </span>
              </Link>
              <Link href="/products" data-testid="link-footer-products">
                <span className="block text-custom-gray hover:text-black transition-colors text-sm cursor-pointer">
                  Products
                </span>
              </Link>
              <Link href="/contact" data-testid="link-footer-contact">
                <span className="block text-custom-gray hover:text-black transition-colors text-sm cursor-pointer">
                  Contact
                </span>
              </Link>
            </div>
          </div>
          
          <div>
            <h5 className="font-semibold text-custom-gray mb-4" data-testid="text-footer-categories-title">
              Categories
            </h5>
            <div className="space-y-2">
              <Link href="/products?category=frames" data-testid="link-footer-frames">
                <span className="block text-custom-gray hover:text-black transition-colors text-sm cursor-pointer">
                  Frames
                </span>
              </Link>
              <Link href="/products?category=miniatures" data-testid="link-footer-miniatures">
                <span className="block text-custom-gray hover:text-black transition-colors text-sm cursor-pointer">
                  3D Miniatures
                </span>
              </Link>
              <Link href="/products?category=digital" data-testid="link-footer-digital">
                <span className="block text-custom-gray hover:text-black transition-colors text-sm cursor-pointer">
                  Digital Art
                </span>
              </Link>
            </div>
          </div>
          
          <div>
            <h5 className="font-semibold text-custom-gray mb-4" data-testid="text-footer-support-title">
              Support
            </h5>
            <div className="space-y-2">
              <span className="block text-custom-gray hover:text-black transition-colors text-sm cursor-pointer" data-testid="link-footer-tracking">
                Order Tracking
              </span>
              <span className="block text-custom-gray hover:text-black transition-colors text-sm cursor-pointer" data-testid="link-footer-returns">
                Returns
              </span>
              <span className="block text-custom-gray hover:text-black transition-colors text-sm cursor-pointer" data-testid="link-footer-faq">
                FAQ
              </span>
              <span className="block text-custom-gray hover:text-black transition-colors text-sm cursor-pointer" data-testid="link-footer-privacy">
                Privacy Policy
              </span>
            </div>
          </div>
        </div>
        
        <div className="border-t border-gray-300 mt-8 pt-8 text-center">
          <p className="text-custom-gray text-sm" data-testid="text-footer-copyright">
            &copy; 2024 Memory Returns. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
