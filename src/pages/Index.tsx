import { useState, useEffect } from "react";
import Navigation from "@/components/Navigation";
import HeroBanner from "@/components/HeroBanner";
import FitBowlSection from "@/components/FitBowlSection";
import DryFruitsSection from "@/components/DryFruitsSection";
import ShakesSection from "@/components/ShakesSection";
import PicklesSection from "@/components/PicklesSection";
import SnacksSection from "@/components/SnacksSection";
import { StoreReviewsSection } from "@/components/StoreReviewsSection";
import ContactSection from "@/components/ContactSection";
import QRCodeFooter from "@/components/QRCodeFooter";
import WhatsAppFloat from "@/components/WhatsAppFloat";
import { ProductCatalog } from "@/components/ProductCatalog";
import { ProductDetailModal } from "@/components/ProductDetailModal";
import { ProductItem } from "@/lib/products";
import { useAuth } from "@/hooks/useAuth";
import { useCart } from "@/hooks/useCart";
import { useOrders } from "@/hooks/useOrders";

const Index = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [isSearchActive, setIsSearchActive] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<ProductItem | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);

  const { isAuthModalOpen } = useAuth();
  const { isCartOpen, isCheckoutOpen } = useCart();
  const { isTrackingOpen } = useOrders();

  // Unlock body scroll when all modals/drawers are closed
  useEffect(() => {
    const anyOpen = isAuthModalOpen || isCartOpen || isCheckoutOpen || isTrackingOpen || isDetailOpen;
    if (!anyOpen) {
      document.body.style.overflow = "";
      document.body.style.pointerEvents = "";
      document.documentElement.style.overflow = "";
    }
  }, [isAuthModalOpen, isCartOpen, isCheckoutOpen, isTrackingOpen, isDetailOpen]);

  const handleProductClick = (product: ProductItem) => {
    setSelectedProduct(product);
    setIsDetailOpen(true);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header Navigation with Global Search Bar */}
      <Navigation
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        onProductClick={handleProductClick}
      />

      {/* Hero Banner */}
      <HeroBanner />

      {/* Product Catalog Filter pills & search result display */}
      <ProductCatalog
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        onSearchActiveChange={setIsSearchActive}
      />

      {/* Hide standard landing sections if search is active */}
      {!isSearchActive && (
        <>
          {/* Dry Fruits Section */}
          <DryFruitsSection onProductClick={handleProductClick} />

          {/* Fit Bowl Section */}
          <FitBowlSection onProductClick={handleProductClick} />

          {/* Shakes Section */}
          <ShakesSection onProductClick={handleProductClick} />

          {/* Pickles Section */}
          <PicklesSection onProductClick={handleProductClick} />

          {/* Snacks Section */}
          <SnacksSection onProductClick={handleProductClick} />

          {/* Store Customer Reviews & Stat Highlights (2500+ Happy Customers & Since 1 Year) */}
          <StoreReviewsSection />
        </>
      )}

      {/* Contact Section */}
      <ContactSection />

      {/* Footer with QR Code */}
      <QRCodeFooter />

      {/* Floating WhatsApp Button */}
      <WhatsAppFloat />

      {/* Detail Modal for Section Product Cards */}
      <ProductDetailModal
        product={selectedProduct}
        isOpen={isDetailOpen}
        onClose={() => setIsDetailOpen(false)}
      />
    </div>
  );
};

export default Index;

