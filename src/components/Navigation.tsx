import { useState, useEffect, useRef } from "react";
import { Search, X, ShoppingCart, User as UserIcon, LogOut, Package } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useCart } from "@/hooks/useCart";
import { useOrders } from "@/hooks/useOrders";
import { allItems, ProductItem } from "@/lib/products";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface NavigationProps {
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  onProductClick?: (product: ProductItem) => void;
}

const Navigation = ({ searchQuery, setSearchQuery, onProductClick }: NavigationProps) => {
  const [scrolled, setScrolled] = useState(false);
  const [inputValue, setInputValue] = useState(searchQuery);
  const [suggestions, setSuggestions] = useState<ProductItem[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const searchContainerRef = useRef<HTMLDivElement>(null);

  const { isLoggedIn, user, logout, openAuthModal } = useAuth();
  const { cartCount, setIsCartOpen } = useCart();
  const { setIsTrackingOpen } = useOrders();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Keep local input in sync with external reset
  useEffect(() => {
    setInputValue(searchQuery);
  }, [searchQuery]);

  // Debounce the search input & suggestions calculation
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearchQuery(inputValue);

      if (!inputValue.trim()) {
        setSuggestions([]);
        return;
      }

      const query = inputValue.toLowerCase().trim();
      const filtered = allItems.filter(
        (item) =>
          item.name.toLowerCase().includes(query) ||
          item.category.toLowerCase().includes(query)
      );
      setSuggestions(filtered.slice(0, 6));
    }, 300);

    return () => clearTimeout(timer);
  }, [inputValue, setSearchQuery]);

  // Handle outside clicks to close the suggestions dropdown
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(event.target as Node)
      ) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!showSuggestions || suggestions.length === 0) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIndex((prev) => (prev + 1 < suggestions.length ? prev + 1 : 0));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIndex((prev) => (prev - 1 >= 0 ? prev - 1 : suggestions.length - 1));
    } else if (e.key === "Enter") {
      if (selectedIndex >= 0 && selectedIndex < suggestions.length) {
        e.preventDefault();
        handleSelectProduct(suggestions[selectedIndex]);
      }
    } else if (e.key === "Escape") {
      setShowSuggestions(false);
      setSelectedIndex(-1);
      (e.target as HTMLElement).blur();
    }
  };

  const handleSelectProduct = (product: ProductItem) => {
    setInputValue(product.name);
    setSearchQuery(product.name);
    setShowSuggestions(false);
    setSelectedIndex(-1);
    if (onProductClick) {
      onProductClick(product);
    }
  };

  const highlightMatch = (text: string, query: string) => {
    if (!query.trim()) return <span>{text}</span>;
    const escapedQuery = query.replace(/[-\/\\^$*+?.()|[\]{}]/g, "\\$&");
    const regex = new RegExp(`(${escapedQuery})`, "gi");
    const parts = text.split(regex);
    return (
      <span>
        {parts.map((part, index) =>
          regex.test(part) ? (
            <mark key={index} className="bg-primary/20 text-primary font-bold px-0.5 rounded">
              {part}
            </mark>
          ) : (
            part
          )
        )}
      </span>
    );
  };

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        scrolled
          ? "bg-card shadow-md border-b border-border/50"
          : "bg-transparent"
      }`}
    >
      <div className="container mx-auto px-3 sm:px-6 md:px-8">
        <div className={`flex items-center justify-between transition-all duration-300 ${scrolled ? "h-14 md:h-16" : "h-16 md:h-20"}`}>
          {/* Logo */}
          <div className="flex-shrink-0 cursor-pointer" onClick={() => setSearchQuery("")}>
            <h1 className="font-display text-sm sm:text-lg md:text-2xl font-bold text-gradient-gold leading-tight">
              <span className="hidden sm:inline">The Graduates Dry Fruits Store</span>
              <span className="inline sm:hidden">Graduates</span>
            </h1>
          </div>

          {/* Search Bar Input (Centered) */}
          <div ref={searchContainerRef} className="flex-1 min-w-0 max-w-sm sm:max-w-md mx-2 sm:mx-4 relative">
            <Search className={`absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 ${
              scrolled ? "text-muted-foreground" : "text-white/60"
            }`} />
            <Input
              type="text"
              placeholder="Search premium dry fruits, juices..."
              value={inputValue}
              onChange={(e) => {
                setInputValue(e.target.value);
                setShowSuggestions(true);
                setSelectedIndex(-1);
              }}
              onFocus={() => setShowSuggestions(true)}
              onKeyDown={handleKeyDown}
              className={`pl-9 pr-8 h-9 w-full rounded-xl text-xs transition-all duration-300 ${
                scrolled
                  ? "bg-background border-border/80 focus-visible:ring-primary text-foreground"
                  : "bg-white/15 border-white/20 focus-visible:ring-white text-white placeholder:text-white/60"
              }`}
            />
            {inputValue && (
              <button
                onClick={() => {
                  setInputValue("");
                  setSearchQuery("");
                  setSuggestions([]);
                  setShowSuggestions(false);
                }}
                className={`absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 rounded-full transition-colors ${
                  scrolled ? "text-muted-foreground hover:text-foreground" : "text-white/60 hover:text-white"
                }`}
              >
                <X size={14} />
              </button>
            )}

            {/* Auto-complete Suggestions Dropdown */}
            {showSuggestions && suggestions.length > 0 && (
              <div className="absolute left-0 right-0 top-full mt-2 z-50 bg-card border border-border shadow-2xl rounded-2xl p-1.5 max-h-[380px] overflow-y-auto animate-in fade-in slide-in-from-top-2 duration-200">
                <div className="px-2.5 py-1.5 text-[10px] font-bold text-muted-foreground uppercase tracking-wider border-b border-border/40 mb-1">
                  Product Suggestions
                </div>
                <div className="flex flex-col gap-0.5">
                  {suggestions.map((product, index) => (
                    <div
                      key={product.name}
                      onClick={() => handleSelectProduct(product)}
                      onMouseEnter={() => setSelectedIndex(index)}
                      className={`flex items-center justify-between gap-3 p-2 rounded-xl cursor-pointer transition-colors ${
                        index === selectedIndex
                          ? "bg-primary/10 text-primary-foreground"
                          : "hover:bg-muted"
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <img
                          src={product.image}
                          alt={product.name}
                          className="w-10 h-10 object-cover rounded-lg border border-border/60 flex-shrink-0"
                        />
                        <div className="flex flex-col min-w-0">
                          <span className="text-xs font-semibold text-foreground truncate">
                            {highlightMatch(product.name, inputValue)}
                          </span>
                          <span className="text-[10px] text-muted-foreground">
                            {highlightMatch(product.category, inputValue)}
                          </span>
                        </div>
                      </div>
                      {product.price && (
                        <div className="text-xs font-bold text-gold shrink-0">
                          {product.price}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right Action Icons (Cart & Auth) */}
          <div className="flex items-center gap-1 sm:gap-3 flex-shrink-0">
            {/* Cart Icon */}
            <button
              onClick={() => setIsCartOpen(true)}
              className={`p-2 rounded-full transition-all duration-300 relative ${
                scrolled
                  ? "text-foreground hover:bg-muted"
                  : "text-white hover:bg-white/10"
              }`}
              aria-label="Open Cart"
            >
              <ShoppingCart size={18} className="sm:h-5 sm:w-5" />
              {cartCount > 0 && (
                <span className="absolute top-0.5 right-0.5 bg-accent text-accent-foreground text-[9px] font-bold h-4 w-4 rounded-full flex items-center justify-center border border-card shadow-sm animate-pulse">
                  {cartCount}
                </span>
              )}
            </button>

            {/* Auth Action */}
            {isLoggedIn ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    className={`p-2 rounded-full transition-all duration-300 flex items-center justify-center gap-1.5 ${
                      scrolled
                        ? "text-foreground hover:bg-muted"
                        : "text-white hover:bg-white/10"
                    }`}
                  >
                    <UserIcon size={18} className="sm:h-5 sm:w-5" />
                    <span className="hidden md:inline text-xs font-semibold max-w-[80px] truncate">
                      {user?.name.split(" ")[0]}
                    </span>
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-52 mt-2 border border-border bg-card shadow-xl rounded-xl p-1.5">
                  <DropdownMenuLabel className="font-display font-semibold text-foreground/80 px-2.5 py-2">
                    <div className="text-[10px] font-medium text-muted-foreground">Logged in as</div>
                    <div className="text-xs truncate mt-0.5 font-bold">{user?.name}</div>
                    <div className="text-[9px] font-normal text-muted-foreground truncate">{user?.email}</div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator className="bg-border/60 my-1" />
                  <DropdownMenuItem
                    onClick={() => setIsTrackingOpen(true)}
                    className="flex items-center gap-2 rounded-lg cursor-pointer px-2.5 py-1.5 text-xs font-semibold hover:bg-muted"
                  >
                    <Package size={13} className="text-primary" />
                    Track Orders
                  </DropdownMenuItem>
                  <DropdownMenuSeparator className="bg-border/60 my-1" />
                  <DropdownMenuItem
                    onClick={logout}
                    className="flex items-center gap-2 text-destructive hover:text-destructive hover:bg-destructive/10 rounded-lg cursor-pointer px-2.5 py-1.5 text-xs font-semibold"
                  >
                    <LogOut size={13} />
                    Log Out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Button
                onClick={() => openAuthModal()}
                variant="outline"
                className={`h-8 sm:h-9 px-2.5 sm:px-4 rounded-xl font-semibold text-[10px] sm:text-xs transition-all duration-300 ${
                  scrolled
                    ? "border-primary/40 text-primary hover:bg-primary/5"
                    : "border-white/40 text-white hover:bg-white/10 hover:border-white bg-transparent"
                }`}
              >
                Log In
              </Button>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navigation;
