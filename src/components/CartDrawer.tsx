import React from "react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetFooter,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { useCart } from "@/hooks/useCart";
import { Minus, Plus, Trash2, ShoppingCart, ShoppingBag, ArrowRight } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";

export const CartDrawer: React.FC = () => {
  const {
    cartItems,
    cartSubtotal,
    removeFromCart,
    updateQuantity,
    checkout,
    isCartOpen,
    setIsCartOpen,
  } = useCart();

  const parseItemPriceValue = (priceStr: string): number => {
    return parseInt(priceStr.replace(/[^\d]/g, ""), 10) || 0;
  };

  return (
    <Sheet open={isCartOpen} onOpenChange={setIsCartOpen}>
      <SheetContent className="w-full sm:max-w-md flex flex-col h-full bg-card border-l border-border shadow-2xl p-0">
        <SheetHeader className="p-6 pb-4 border-b border-border/50">
          <SheetTitle className="flex items-center gap-2 font-display text-xl font-bold text-foreground">
            <ShoppingCart className="h-5 w-5 text-primary" /> Shopping Cart
          </SheetTitle>
          <SheetDescription className="font-body text-xs text-muted-foreground mt-0.5">
            Manage your items before proceeding to checkout.
          </SheetDescription>
        </SheetHeader>

        {cartItems.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
            <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4 text-muted-foreground/60 animate-bounce">
              <ShoppingBag size={28} />
            </div>
            <h3 className="font-display text-lg font-semibold text-foreground">Your Cart is Empty</h3>
            <p className="font-body text-xs text-muted-foreground max-w-[240px] mx-auto mt-2">
              Browse our premium categories and add healthy snacks to your cart.
            </p>
            <Button
              onClick={() => setIsCartOpen(false)}
              className="mt-6 bg-primary text-primary-foreground hover:bg-primary/95 font-semibold text-xs px-6 py-2 rounded-lg"
            >
              Start Shopping
            </Button>
          </div>
        ) : (
          <>
            <ScrollArea className="flex-1 p-6">
              <div className="space-y-4">
                {cartItems.map((item) => {
                  const unitPrice = parseItemPriceValue(item.price);
                  const totalItemPrice = unitPrice * item.quantity;
                  return (
                    <div
                      key={`${item.name}-${item.size}`}
                      className="flex items-center gap-4 bg-muted/40 border border-border/40 rounded-xl p-3 hover:border-border/80 transition-all duration-200"
                    >
                      <div className="w-16 h-16 rounded-lg overflow-hidden flex-shrink-0 bg-muted">
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <h4 className="font-display text-sm font-semibold text-foreground truncate">
                          {item.name}
                        </h4>
                        <p className="font-body text-[11px] text-muted-foreground mt-0.5">
                          Size: {item.size} • {item.price}
                        </p>
                        
                        {/* Quantity adjusts */}
                        <div className="flex items-center gap-1.5 mt-2">
                          <button
                            onClick={() => updateQuantity(item.name, item.size, item.quantity - 1)}
                            className="w-5 h-5 rounded bg-muted hover:bg-muted-foreground/20 flex items-center justify-center text-foreground transition-colors"
                          >
                            <Minus size={10} />
                          </button>
                          <span className="w-6 text-center text-xs font-bold text-foreground">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() => updateQuantity(item.name, item.size, item.quantity + 1)}
                            className="w-5 h-5 rounded bg-muted hover:bg-muted-foreground/20 flex items-center justify-center text-foreground transition-colors"
                          >
                            <Plus size={10} />
                          </button>
                        </div>
                      </div>

                      <div className="flex flex-col items-end justify-between self-stretch">
                        <button
                          onClick={() => removeFromCart(item.name, item.size)}
                          className="text-muted-foreground/60 hover:text-destructive transition-colors p-1"
                        >
                          <Trash2 size={14} />
                        </button>
                        <span className="font-body text-xs font-bold text-gradient-gold">
                          ₹{totalItemPrice}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </ScrollArea>

            <div className="p-6 bg-muted/30 border-t border-border/50">
              <div className="space-y-2">
                <div className="flex justify-between text-xs text-foreground/80 font-medium">
                  <span>Subtotal:</span>
                  <span>₹{cartSubtotal}</span>
                </div>
                <div className="flex justify-between text-xs text-foreground/80 font-medium">
                  <span>Shipping:</span>
                  <span className="text-primary font-semibold">Free Delivery</span>
                </div>
                <Separator className="my-2 bg-border/60" />
                <div className="flex justify-between text-sm font-bold text-foreground">
                  <span>Total Amount:</span>
                  <span className="text-gradient-gold text-base">₹{cartSubtotal}</span>
                </div>
              </div>

              <SheetFooter className="mt-6 flex-row gap-2">
                <Button
                  onClick={checkout}
                  className="w-full bg-primary hover:bg-primary/95 text-primary-foreground font-semibold py-3 rounded-xl shadow-md hover:shadow-lg transition-all duration-300 flex items-center justify-center gap-2 text-xs"
                >
                  Proceed to Checkout <ArrowRight size={14} />
                </Button>
              </SheetFooter>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
};
