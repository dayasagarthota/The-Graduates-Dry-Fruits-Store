import React, { useState, useMemo, useEffect } from "react";
import ProductCard from "./ProductCard";
import { ProductDetailModal } from "./ProductDetailModal";
import { allItems, ProductItem } from "@/lib/products";
import { SlidersHorizontal, Sparkles, X, Filter } from "lucide-react";
import { Button } from "@/components/ui/button";

const categories = [
  { id: "all", label: "All Products" },
  { id: "nuts", label: "Nuts", subcatName: "nuts" },
  { id: "driedfruits", label: "Dried Fruits", subcatName: "dried fruits" },
  { id: "seeds", label: "Seeds & Coconut", subcatName: "seeds" },
  { id: "fitbowl", label: "Fit Bowls", subcatName: "fit bowls" },
  { id: "shakes", label: "Shakes & Drinks", subcatName: "shakes" },
  { id: "pickles", label: "Spicy Pickles", subcatName: "pickles" },
  { id: "snacks", label: "Traditional Snacks", subcatName: "snacks" },
];

interface ProductCatalogProps {
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  onSearchActiveChange: (isActive: boolean) => void;
}

export const ProductCatalog: React.FC<ProductCatalogProps> = ({
  searchQuery,
  setSearchQuery,
  onSearchActiveChange,
}) => {
  const [selectedCatId, setSelectedCatId] = useState("all");
  const [maxPrice, setMaxPrice] = useState<number>(1500);
  const [selectedWeights, setSelectedWeights] = useState<string[]>([]);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  const [selectedProduct, setSelectedProduct] = useState<ProductItem | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);

  // Real-time Debounced Search Query State
  const [debouncedSearchQuery, setDebouncedSearchQuery] = useState(searchQuery);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearchQuery(searchQuery);
    }, 300);
    return () => clearTimeout(handler);
  }, [searchQuery]);

  // Utility to parse price strings dynamically
  const parsePrice = (priceStr?: string): number => {
    if (!priceStr) return 0;
    const match = priceStr.replace(/,/g, "").match(/\d+/);
    return match ? parseInt(match[0], 10) : 0;
  };

  // Utility to parse product subcategory based on titles and categories
  const getProductSubcategory = (item: ProductItem): string => {
    const name = item.name.toLowerCase();
    const category = item.category.toLowerCase();

    if (category.includes("bowl")) return "fit bowls";
    if (category.includes("shake") || category.includes("drink")) return "shakes";
    if (category.includes("pickle")) return "pickles";
    if (category.includes("snack")) return "snacks";

    if (
      name.includes("seed") ||
      name.includes("makhana") ||
      name.includes("coconut") ||
      name.includes("flax") ||
      name.includes("chia")
    ) {
      return "seeds";
    }
    if (
      name.includes("apricot") ||
      name.includes("anjeer") ||
      name.includes("fig") ||
      name.includes("prune") ||
      name.includes("cranberr") ||
      name.includes("blueberr") ||
      name.includes("date") ||
      name.includes("raisin")
    ) {
      return "dried fruits";
    }
    return "nuts";
  };

  // Match package size filters
  const matchWeight = (item: ProductItem, weights: string[]): boolean => {
    if (weights.length === 0) return true;
    const priceLower = (item.price || "").toLowerCase();
    return weights.some((weight) => {
      if (weight === "250g") return priceLower.includes("250g");
      if (weight === "500g") return priceLower.includes("500g");
      if (weight === "1kg") return priceLower.includes("kg") && !priceLower.includes("250g") && !priceLower.includes("500g");
      if (weight === "others") return !priceLower.includes("250g") && !priceLower.includes("500g") && !priceLower.includes("kg");
      return false;
    });
  };

  // Determine if searching/filtering is active
  const isFilterActive = useMemo(() => {
    return (
      searchQuery.trim() !== "" ||
      selectedCatId !== "all" ||
      maxPrice < 1500 ||
      selectedWeights.length > 0
    );
  }, [searchQuery, selectedCatId, maxPrice, selectedWeights]);

  // Inform parent page to toggle sections
  useEffect(() => {
    onSearchActiveChange(isFilterActive);
  }, [isFilterActive, onSearchActiveChange]);

  const filteredProducts = useMemo(() => {
    return allItems.filter((item) => {
      // 1. Debounced Search check
      const matchesSearch = item.name.toLowerCase().includes(debouncedSearchQuery.toLowerCase());

      // 2. Category selection check
      const selectedCat = categories.find((c) => c.id === selectedCatId);
      const subcat = getProductSubcategory(item);
      const matchesCategory =
        selectedCatId === "all" || (selectedCat && subcat === selectedCat.subcatName);

      // 3. Price check
      const numericPrice = parsePrice(item.price);
      const matchesPrice = numericPrice <= maxPrice;

      // 4. Weight size check
      const matchesWeightCheck = matchWeight(item, selectedWeights);

      return matchesSearch && matchesCategory && matchesPrice && matchesWeightCheck;
    });
  }, [debouncedSearchQuery, selectedCatId, maxPrice, selectedWeights]);

  const handleProductClick = (product: ProductItem) => {
    setSelectedProduct(product);
    setIsDetailOpen(true);
  };

  const handleClearFilters = () => {
    setSearchQuery("");
    setSelectedCatId("all");
    setMaxPrice(1500);
    setSelectedWeights([]);
  };

  const handleWeightToggle = (weight: string) => {
    setSelectedWeights((prev) =>
      prev.includes(weight) ? prev.filter((w) => w !== weight) : [...prev, weight]
    );
  };

  // Common filter rendering to share between desktop sidebar and mobile drawer
  const renderFilterControls = () => (
    <div className="space-y-6">
      {/* Price filter */}
      <div className="space-y-3">
        <div className="flex justify-between items-center text-xs font-semibold">
          <span className="text-foreground/80">Max Price</span>
          <span className="text-primary font-bold">₹{maxPrice}</span>
        </div>
        <input
          type="range"
          min={40}
          max={1500}
          step={10}
          value={maxPrice}
          onChange={(e) => setMaxPrice(Number(e.target.value))}
          className="w-full accent-primary h-1.5 bg-muted rounded-lg appearance-none cursor-pointer"
        />
        <div className="flex justify-between text-[10px] text-muted-foreground">
          <span>₹40</span>
          <span>₹1500</span>
        </div>
      </div>

      {/* Categories select list */}
      <div className="space-y-3">
        <span className="text-xs font-semibold text-foreground/80 block">Category</span>
        <div className="space-y-1.5">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCatId(cat.id)}
              className={`w-full text-left px-3 py-2 rounded-xl text-xs flex items-center justify-between transition-colors ${
                selectedCatId === cat.id
                  ? "bg-primary/10 text-primary font-bold"
                  : "hover:bg-muted text-muted-foreground hover:text-foreground"
              }`}
            >
              <span>{cat.label}</span>
              {selectedCatId === cat.id && (
                <span className="h-1.5 w-1.5 rounded-full bg-primary" />
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Weight sizes */}
      <div className="space-y-3">
        <span className="text-xs font-semibold text-foreground/80 block">Package Size</span>
        <div className="grid grid-cols-2 gap-2">
          {["250g", "500g", "1kg", "others"].map((weight) => {
            const label = weight === "others" ? "Other Sizes" : weight;
            const active = selectedWeights.includes(weight);
            return (
              <button
                key={weight}
                onClick={() => handleWeightToggle(weight)}
                className={`py-2 px-3 border rounded-xl text-[11px] font-semibold transition-all ${
                  active
                    ? "bg-primary border-primary text-primary-foreground shadow-sm"
                    : "border-border/60 hover:bg-muted text-muted-foreground hover:text-foreground"
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Clear Filters Action */}
      {isFilterActive && (
        <Button
          onClick={handleClearFilters}
          variant="outline"
          className="w-full border-border/80 text-foreground hover:bg-muted rounded-xl h-10 text-xs font-semibold"
        >
          Reset Filters
        </Button>
      )}
    </div>
  );

  return (
    <div className="w-full">
      {/* Top category bar */}
      <div className="max-w-6xl mx-auto px-4 md:px-8 -mt-8 relative z-20">
        <div className="glass-card p-4 md:p-6 flex items-center justify-center shadow-xl">
          {/* Wrappable category pills */}
          <div className="w-full flex flex-wrap items-center justify-center gap-3">
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCatId(cat.id)}
                className={`px-5 py-3 rounded-2xl text-xs sm:text-sm md:text-base font-bold border transition-all duration-300 ${
                  selectedCatId === cat.id
                    ? "bg-primary border-primary text-primary-foreground shadow-md scale-105"
                    : "border-border/60 bg-background/40 hover:bg-muted text-foreground/80 hover:text-foreground"
                }`}
              >
                {cat.label}
              </button>
            ))}

            {/* Mobile Filter Trigger Button (Inline alongside categories) */}
            <button
              onClick={() => setMobileFilterOpen(true)}
              className="md:hidden flex items-center gap-2 px-5 py-3 rounded-2xl text-xs sm:text-sm font-bold border border-primary bg-primary/5 text-primary"
            >
              <Filter size={15} />
              Filters
              {selectedWeights.length > 0 || maxPrice < 1500 ? (
                <span className="h-2 w-2 rounded-full bg-accent animate-pulse" />
              ) : null}
            </button>
          </div>
        </div>
      </div>

      {/* Main filterable body */}
      {isFilterActive && (
        <section className="py-16 md:py-24 animate-fade-in">
          <div className="container mx-auto px-4 md:px-8">
            
            {/* Header info */}
            <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 pb-4 border-b border-border/40">
              <div>
                <span className="badge-gold mb-3 inline-block">Search Results</span>
                <h2 className="section-title text-2xl md:text-3xl">
                  {searchQuery ? `Showing results for "${searchQuery}"` : "Filtered Products"}
                </h2>
                <p className="mt-1 font-body text-xs text-muted-foreground">
                  Found {filteredProducts.length} premium products matching your query
                </p>
              </div>

              {isFilterActive && (
                <button
                  onClick={handleClearFilters}
                  className="mt-4 md:mt-0 flex items-center gap-1.5 text-xs font-semibold text-primary hover:opacity-85 transition-opacity"
                >
                  <SlidersHorizontal size={14} /> Clear all filters
                </button>
              )}
            </div>

            {/* Layout Grid */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
              
              {/* Desktop Sidebar Filters */}
              <div className="hidden md:block col-span-1 bg-card border border-border/60 p-5 rounded-2xl h-fit sticky top-24 shadow-sm">
                <div className="flex items-center gap-2 mb-5 pb-3 border-b border-border/40">
                  <Filter size={16} className="text-primary" />
                  <span className="font-display font-bold text-sm text-foreground">Advanced Filters</span>
                </div>
                {renderFilterControls()}
              </div>

              {/* Product Grid Area */}
              <div className="md:col-span-3">
                {filteredProducts.length === 0 ? (
                  <div className="text-center py-20 bg-muted/20 border border-dashed border-border rounded-2xl max-w-lg mx-auto">
                    <span className="text-4xl">🔎</span>
                    <h3 className="font-display text-lg font-bold text-foreground mt-4">No Products Found</h3>
                    <p className="font-body text-xs text-muted-foreground mt-2 max-w-xs mx-auto">
                      We couldn't find any products matching your selected criteria. Try adjusting the price slider or resetting categories.
                    </p>
                    <Button onClick={handleClearFilters} className="mt-6 bg-primary text-primary-foreground font-semibold text-xs rounded-xl">
                      Reset Filters
                    </Button>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-5">
                    {filteredProducts.map((item, index) => (
                      <div
                        key={item.name}
                        onClick={() => handleProductClick(item)}
                        className="cursor-pointer"
                      >
                        <ProductCard
                          image={item.image}
                          name={item.name}
                          price={item.price}
                          delay={index % 4}
                        />
                      </div>
                    ))}
                  </div>
                )}
              </div>

            </div>

          </div>
        </section>
      )}

      {/* Mobile Sliding Drawer Filters */}
      <div
        className={`fixed inset-0 z-50 bg-black/40 backdrop-blur-sm transition-opacity duration-300 md:hidden ${
          mobileFilterOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        }`}
        onClick={() => setMobileFilterOpen(false)}
      >
        <div
          className={`fixed bottom-0 left-0 right-0 bg-card rounded-t-3xl p-6 transition-transform duration-300 shadow-2xl max-h-[80vh] overflow-y-auto ${
            mobileFilterOpen ? "translate-y-0" : "translate-y-full"
          }`}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center justify-between mb-5 pb-3 border-b border-border/40">
            <div className="flex items-center gap-2">
              <Filter size={16} className="text-primary" />
              <span className="font-display font-bold text-sm text-foreground">Advanced Filters</span>
            </div>
            <button
              onClick={() => setMobileFilterOpen(false)}
              className="p-1 rounded-full text-muted-foreground hover:bg-muted transition-colors"
            >
              <X size={18} />
            </button>
          </div>
          {renderFilterControls()}
        </div>
      </div>

      {/* Details View Modal */}
      <ProductDetailModal
        product={selectedProduct}
        isOpen={isDetailOpen}
        onClose={() => setIsDetailOpen(false)}
      />
    </div>
  );
};
