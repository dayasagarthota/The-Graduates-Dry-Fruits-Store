import { useState, useEffect } from "react";
import { Search, X, ShoppingCart, User as UserIcon, LogOut, Package } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useCart } from "@/hooks/useCart";
import { useOrders } from "@/hooks/useOrders";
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
}

const Navigation = ({ searchQuery, setSearchQuery }: NavigationProps) => {
  const [scrolled, setScrolled] = useState(false);

  const { isLoggedIn, user, logout, openAuthModal } = useAuth();
  const { cartCount, setIsCartOpen } = useCart();
  const { setIsTrackingOpen } = useOrders();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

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
          <div className="flex-1 min-w-0 max-w-sm sm:max-w-md mx-2 sm:mx-4 relative">
            <Search className={`absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 ${
              scrolled ? "text-muted-foreground" : "text-white/60"
            }`} />
            <Input
              type="text"
              placeholder="Search premium dry fruits, juices..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className={`pl-9 pr-8 h-9 w-full rounded-xl text-xs transition-all duration-300 ${
                scrolled
                  ? "bg-background border-border/80 focus-visible:ring-primary text-foreground"
                  : "bg-white/15 border-white/20 focus-visible:ring-white text-white placeholder:text-white/60"
              }`}
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className={`absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 rounded-full transition-colors ${
                  scrolled ? "text-muted-foreground hover:text-foreground" : "text-white/60 hover:text-white"
                }`}
              >
                <X size={14} />
              </button>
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
