import React, { createContext, useContext, useState, useEffect, useRef } from "react";
import { useAuth } from "./useAuth";
import { toast } from "sonner";

export interface CartItem {
  name: string;
  price: string; // e.g., "₹850 / kg" or "₹120"
  image: string;
  quantity: number;
  size: string;
}

interface CartContextType {
  cartItems: CartItem[];
  cartCount: number;
  cartSubtotal: number;
  addToCart: (product: { name: string; price?: string; image: string }, size: string, quantity: number) => void;
  removeFromCart: (name: string, size: string) => void;
  updateQuantity: (name: string, size: string, quantity: number) => void;
  clearCart: () => void;
  checkout: () => void;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  isCheckoutOpen: boolean;
  setIsCheckoutOpen: (open: boolean) => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

// Helper to parse price string to number
export const parsePrice = (priceStr?: string, size?: string): number => {
  if (!priceStr) return 0;
  // Extract number from string like "₹850 / kg" or "₹180 / 250g" or "₹120"
  const cleanStr = priceStr.replace(/[^\d]/g, "");
  const basePrice = parseInt(cleanStr, 10) || 0;

  // If size is different from standard rate, we can adjust. But for simplicity,
  // we assume the displayed price matches the item's unit price as is, or we do proportional calculation if appropriate.
  // Actually, let's parse the base price.
  return basePrice;
};

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isLoggedIn, user, openAuthModal } = useAuth();
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const prevUserRef = useRef<string | null>(null);

  // Load cart on component mount (for guests or initial load)
  useEffect(() => {
    if (!isLoggedIn) {
      const guestCart = localStorage.getItem("guest_cart");
      if (guestCart) {
        setCartItems(JSON.parse(guestCart));
      }
    }
  }, [isLoggedIn]);

  // Handle user change (login/logout/switch user) and merge carts
  useEffect(() => {
    const currentUserId = user?.id || null;
    const prevUserId = prevUserRef.current;

    if (currentUserId !== prevUserId) {
      if (currentUserId) {
        // User logged in: load user cart and merge guest cart
        const userCartRaw = localStorage.getItem(`cart_user_${currentUserId}`);
        const userCart: CartItem[] = userCartRaw ? JSON.parse(userCartRaw) : [];
        
        // Merge current guest cart into user cart
        const guestCartRaw = localStorage.getItem("guest_cart");
        const guestCart: CartItem[] = guestCartRaw ? JSON.parse(guestCartRaw) : [];

        const mergedCart = [...userCart];
        guestCart.forEach((guestItem) => {
          const existingIndex = mergedCart.findIndex(
            (item) => item.name === guestItem.name && item.size === guestItem.size
          );
          if (existingIndex > -1) {
            mergedCart[existingIndex].quantity += guestItem.quantity;
          } else {
            mergedCart.push(guestItem);
          }
        });

        // Save merged cart to user account and set state
        localStorage.setItem(`cart_user_${currentUserId}`, JSON.stringify(mergedCart));
        setCartItems(mergedCart);
        
        // Clear guest cart
        localStorage.removeItem("guest_cart");
        if (guestCart.length > 0) {
          toast.success("Merged your guest items into your account cart!");
        }
      } else {
        // User logged out: clear state, guest cart is empty on fresh logout
        setCartItems([]);
      }
      prevUserRef.current = currentUserId;
    }
  }, [isLoggedIn, user]);

  // Persist cart updates to localStorage
  useEffect(() => {
    if (isLoggedIn && user) {
      localStorage.setItem(`cart_user_${user.id}`, JSON.stringify(cartItems));
    } else if (!isLoggedIn) {
      localStorage.setItem("guest_cart", JSON.stringify(cartItems));
    }
  }, [cartItems, isLoggedIn, user]);

  const addToCart = (
    product: { name: string; price?: string; image: string },
    size: string,
    quantity: number
  ) => {
    const performAdd = () => {
      setCartItems((prev) => {
        const existingIndex = prev.findIndex(
          (item) => item.name === product.name && item.size === size
        );
        if (existingIndex > -1) {
          const updated = [...prev];
          updated[existingIndex].quantity += quantity;
          return updated;
        }
        return [
          ...prev,
          {
            name: product.name,
            price: product.price || "₹0",
            image: product.image,
            quantity,
            size,
          },
        ];
      });
      toast.success(`${product.name} (${size}) added to cart!`);
    };

    if (!isLoggedIn) {
      const hasPrompted = sessionStorage.getItem("has_added_to_cart_prompted");
      if (!hasPrompted) {
        sessionStorage.setItem("has_added_to_cart_prompted", "true");
        // Add to guest cart first so it's not lost
        performAdd();
        // Immediately pop open auth modal to suggest login
        openAuthModal();
        return;
      }
    }

    performAdd();
  };

  const removeFromCart = (name: string, size: string) => {
    setCartItems((prev) => prev.filter((item) => !(item.name === name && item.size === size)));
    toast.info("Item removed from cart");
  };

  const updateQuantity = (name: string, size: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(name, size);
      return;
    }
    setCartItems((prev) =>
      prev.map((item) =>
        item.name === name && item.size === size ? { ...item, quantity } : item
      )
    );
  };

  const clearCart = () => {
    setCartItems([]);
    if (isLoggedIn && user) {
      localStorage.removeItem(`cart_user_${user.id}`);
    } else {
      localStorage.removeItem("guest_cart");
    }
  };

  const checkout = () => {
    if (cartItems.length === 0) {
      toast.error("Your cart is empty");
      return;
    }

    if (!isLoggedIn) {
      toast.info("Please login to proceed to checkout");
      openAuthModal(() => {
        // Once logged in successfully, open the checkout dialog
        setTimeout(() => {
          setIsCheckoutOpen(true);
        }, 150);
        setIsCartOpen(false);
      });
      return;
    }

    // Toggle checkout modal
    setIsCheckoutOpen(true);
    setIsCartOpen(false);
  };

  const cartCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);

  const cartSubtotal = cartItems.reduce((acc, item) => {
    const unitPrice = parsePrice(item.price);
    return acc + unitPrice * item.quantity;
  }, 0);

  return (
    <CartContext.Provider
      value={{
        cartItems,
        cartCount,
        cartSubtotal,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        checkout,
        isCartOpen,
        setIsCartOpen,
        isCheckoutOpen,
        setIsCheckoutOpen,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
};
