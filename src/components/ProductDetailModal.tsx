import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useCart, parsePrice } from "@/hooks/useCart";
import { Minus, Plus, ShoppingBag, ShieldCheck, Heart, Sparkles } from "lucide-react";
import { StarRating } from "./StarRating";
import { ProductReviews } from "./ProductReviews";
import { getReviews, computeRatingSummary } from "@/lib/reviewsData";

interface Product {
  name: string;
  price?: string;
  image: string;
}

interface ProductDetailModalProps {
  product: Product | null;
  isOpen: boolean;
  onClose: () => void;
}

interface SizeOption {
  label: string;
  priceMultiplier: number;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product,
  isOpen,
  onClose,
}) => {
  const { addToCart } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [selectedSize, setSelectedSize] = useState("");
  const [sizeOptions, setSizeOptions] = useState<SizeOption[]>([]);
  const [ratingInfo, setRatingInfo] = useState<{ average: number; totalCount: number }>({
    average: 5.0,
    totalCount: 0,
  });

  useEffect(() => {
    if (product) {
      setQuantity(1);
      
      const initialReviews = getReviews(product.name);
      const summary = computeRatingSummary(initialReviews);
      setRatingInfo({ average: summary.average, totalCount: summary.totalCount });

      const priceStr = product.price || "";
      let options: SizeOption[] = [];

      if (priceStr.includes("/ kg") || priceStr.includes("/kg")) {
        options = [
          { label: "250g", priceMultiplier: 0.25 },
          { label: "500g", priceMultiplier: 0.5 },
          { label: "1kg", priceMultiplier: 1.0 },
        ];
        setSelectedSize("250g");
      } else if (priceStr.includes("250g") || priceStr.includes("250 g")) {
        options = [
          { label: "250g", priceMultiplier: 1.0 },
          { label: "500g", priceMultiplier: 2.0 },
          { label: "1kg", priceMultiplier: 4.0 },
        ];
        setSelectedSize("250g");
      } else if (priceStr.includes("4 pcs") || priceStr.includes("4pcs")) {
        options = [
          { label: "4 pcs", priceMultiplier: 1.0 },
          { label: "8 pcs", priceMultiplier: 2.0 },
          { label: "12 pcs", priceMultiplier: 3.0 },
        ];
        setSelectedSize("4 pcs");
      } else {
        options = [
          { label: "Regular", priceMultiplier: 1.0 },
          { label: "Large", priceMultiplier: 1.25 },
        ];
        setSelectedSize("Regular");
      }
      setSizeOptions(options);
    }
  }, [product]);

  if (!product) return null;

  const basePriceVal = parsePrice(product.price);
  const currentMultiplier = sizeOptions.find((opt) => opt.label === selectedSize)?.priceMultiplier || 1;
  const unitPrice = Math.round(basePriceVal * currentMultiplier);
  const totalPrice = unitPrice * quantity;

  // Description generator based on product category
  const getProductDescription = (name: string) => {
    const n = name.toLowerCase();
    if (n.includes("almond") || n.includes("cashew") || n.includes("pistachio") || n.includes("walnut") || n.includes("nut")) {
      return "Sourced from premium farms, these nuts are a powerhouse of essential nutrients, healthy fats, and antioxidants. Crispy, delicious, and perfect for daily snacking or culinary creations.";
    }
    if (n.includes("shake") || n.includes("milk") || n.includes("ambali")) {
      return "Freshly blended using natural ingredients, high-quality milk, and hand-selected dry fruits. A refreshing and nourishing drink designed to provide an instant energy boost.";
    }
    if (n.includes("pickle")) {
      return "Prepared using traditional grandmothers' recipes with cold-pressed oil and aromatic spices. Free from artificial preservatives, delivering authentic home-style Telugu flavors.";
    }
    if (n.includes("vundalu") || n.includes("sakinalu") || n.includes("chegodilu") || n.includes("jantikalu") || n.includes("murukulu") || n.includes("chekkalu") || n.includes("karappusa")) {
      return "Traditional homemade snacks crafted with pure ingredients. Crunchy, savory, and full of local heritage flavors, making them the ultimate evening snack.";
    }
    return "Enjoy the premium taste of our handpicked products, processed hygienically to preserve original flavor, crunch, and nutritional benefits.";
  };

  const handleAddToCart = () => {
    const formattedPrice = `₹${unitPrice}`;
    addToCart({ ...product, price: formattedPrice }, selectedSize, quantity);
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="w-[95vw] sm:max-w-[700px] md:max-w-[800px] p-0 overflow-y-auto max-h-[90vh] md:max-h-[85vh] rounded-2xl border border-border bg-card shadow-2xl">
        <div className="p-4 md:p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Image Area */}
            <div className="relative h-64 md:h-full min-h-[260px] bg-muted rounded-xl overflow-hidden">
              <img
                src={product.image}
                alt={product.name}
                className="absolute inset-0 w-full h-full object-cover"
              />
              <div className="absolute top-3 left-3">
                <span className="badge-gold flex items-center gap-1 shadow-md">
                  <Sparkles size={12} /> Premium
                </span>
              </div>
            </div>

            {/* Details Area */}
            <div className="flex flex-col justify-between">
              <div>
                <DialogHeader className="p-0">
                  <DialogTitle className="font-display text-2xl font-bold text-foreground">
                    {product.name}
                  </DialogTitle>
                  
                  {/* Rating Badge near Title / Price */}
                  <div className="mt-2 flex items-center gap-2">
                    <StarRating
                      rating={ratingInfo.average}
                      showScore={true}
                      totalReviews={ratingInfo.totalCount}
                      size="sm"
                    />
                  </div>

                  <div className="mt-3 text-xl font-bold text-gradient-gold">
                    ₹{unitPrice} <span className="text-xs text-muted-foreground font-normal">/ {selectedSize}</span>
                  </div>
                </DialogHeader>

                {/* Description */}
                <p className="mt-3 font-body text-xs leading-relaxed text-muted-foreground">
                  {getProductDescription(product.name)}
                </p>

                {/* Benefits */}
                <div className="mt-4 space-y-2 border-t border-b border-border/50 py-3">
                  <div className="flex items-center gap-2 text-[11px] text-foreground/80 font-medium">
                    <ShieldCheck size={14} className="text-primary" />
                    100% Quality & Hygiene Guaranteed
                  </div>
                  <div className="flex items-center gap-2 text-[11px] text-foreground/80 font-medium">
                    <Heart size={14} className="text-red-500" />
                    Preservative Free & Nutrient Rich
                  </div>
                </div>

                {/* Size Selectors */}
                {sizeOptions.length > 0 && (
                  <div className="mt-4">
                    <span className="text-xs font-semibold text-foreground/80 block mb-2">Select Variant</span>
                    <div className="flex flex-wrap gap-2">
                      {sizeOptions.map((opt) => (
                        <button
                          key={opt.label}
                          onClick={() => setSelectedSize(opt.label)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all duration-200 ${
                            selectedSize === opt.label
                              ? "bg-primary border-primary text-primary-foreground shadow-sm"
                              : "border-border bg-background text-foreground/75 hover:bg-muted"
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Quantity Selector */}
                <div className="mt-4 flex items-center justify-between">
                  <span className="text-xs font-semibold text-foreground/80">Quantity</span>
                  <div className="flex items-center gap-1.5 border border-border/80 rounded-lg p-1 bg-muted/50">
                    <button
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      className="p-1 rounded-md hover:bg-muted text-foreground/80 hover:text-foreground transition-colors"
                    >
                      <Minus size={14} />
                    </button>
                    <span className="w-8 text-center text-xs font-bold text-foreground">
                      {quantity}
                    </span>
                    <button
                      onClick={() => setQuantity((q) => q + 1)}
                      className="p-1 rounded-md hover:bg-muted text-foreground/80 hover:text-foreground transition-colors"
                    >
                      <Plus size={14} />
                    </button>
                  </div>
                </div>
              </div>

              {/* Action buttons */}
              <div className="mt-6 pt-4 border-t border-border/50 flex flex-col gap-2">
                <div className="flex justify-between items-center text-xs font-semibold text-foreground/80 mb-1">
                  <span>Subtotal:</span>
                  <span className="text-gradient-gold text-sm font-bold">₹{totalPrice}</span>
                </div>
                <Button
                  onClick={handleAddToCart}
                  className="w-full bg-primary hover:bg-primary/95 text-primary-foreground font-semibold py-2.5 rounded-xl shadow-md flex items-center justify-center gap-2 text-xs"
                >
                  <ShoppingBag size={15} />
                  Add To Cart
                </Button>
              </div>
            </div>
          </div>

          {/* Customer Reviews & Rating Breakdown Section */}
          <ProductReviews
            productName={product.name}
            onRatingUpdate={(avg, total) => setRatingInfo({ average: avg, totalCount: total })}
          />
        </div>
      </DialogContent>
    </Dialog>
  );
};

