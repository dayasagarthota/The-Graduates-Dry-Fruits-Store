import React, { createContext, useContext, useState, useEffect } from "react";
import { useAuth } from "./useAuth";
import { toast } from "sonner";

export interface OrderItem {
  name: string;
  price: string;
  image: string;
  quantity: number;
  size: string;
}

export interface ShippingDetails {
  name: string;
  phone: string;
  address: string;
  email: string;
}

export interface Order {
  id: string;
  date: string;
  items: OrderItem[];
  subtotal: number;
  shippingDetails: ShippingDetails;
  paymentMethod: string;
  timestamp: number;
  paymentProof?: string;
}

export type OrderStatus = "Placed" | "Processing" | "Dispatched" | "Out for Delivery" | "Delivered";

interface OrdersContextType {
  orders: Order[];
  isTrackingOpen: boolean;
  setIsTrackingOpen: (open: boolean) => void;
  placeOrder: (
    items: OrderItem[],
    shippingDetails: ShippingDetails,
    paymentMethod: string,
    subtotal: number,
    paymentProof?: string
  ) => Promise<string>;
  getOrderStatus: (order: Order) => { status: OrderStatus; progressPercent: number };
}

const OrdersContext = createContext<OrdersContextType | undefined>(undefined);

export const OrdersProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, isLoggedIn } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [isTrackingOpen, setIsTrackingOpen] = useState(false);

  // Load orders when user logs in/out
  useEffect(() => {
    if (isLoggedIn && user) {
      const storedOrdersRaw = localStorage.getItem(`orders_user_${user.id}`);
      if (storedOrdersRaw) {
        setOrders(JSON.parse(storedOrdersRaw));
      } else {
        setOrders([]);
      }
    } else {
      setOrders([]);
    }
  }, [isLoggedIn, user]);

  const placeOrder = async (
    items: OrderItem[],
    shippingDetails: ShippingDetails,
    paymentMethod: string,
    subtotal: number,
    paymentProof?: string
  ): Promise<string> => {
    // Simulate API delay
    await new Promise((resolve) => setTimeout(resolve, 1000));

    if (!isLoggedIn || !user) {
      throw new Error("Must be logged in to place an order");
    }

    const orderId = `ORD-${Math.floor(100000 + Math.random() * 900000)}`;
    const newOrder: Order = {
      id: orderId,
      date: new Date().toLocaleDateString(undefined, {
        year: "numeric",
        month: "long",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }),
      items,
      subtotal,
      shippingDetails,
      paymentMethod,
      timestamp: Date.now(),
      paymentProof,
    };

    const updatedOrders = [newOrder, ...orders];
    setOrders(updatedOrders);
    localStorage.setItem(`orders_user_${user.id}`, JSON.stringify(updatedOrders));

    toast.success(`Order ${orderId} placed successfully!`);
    return orderId;
  };

  // Dynamically calculate status based on time elapsed
  const getOrderStatus = (order: Order): { status: OrderStatus; progressPercent: number } => {
    const elapsedSeconds = (Date.now() - order.timestamp) / 1000;

    // 0 to 45s: Placed (10% progress)
    // 45s to 90s: Processing (35% progress)
    // 90s to 180s: Dispatched (60% progress)
    // 180s to 300s: Out for Delivery (85% progress)
    // Over 300s: Delivered (100% progress)
    if (elapsedSeconds < 45) {
      return { status: "Placed", progressPercent: 15 };
    } else if (elapsedSeconds < 90) {
      return { status: "Processing", progressPercent: 40 };
    } else if (elapsedSeconds < 180) {
      return { status: "Dispatched", progressPercent: 65 };
    } else if (elapsedSeconds < 300) {
      return { status: "Out for Delivery", progressPercent: 85 };
    } else {
      return { status: "Delivered", progressPercent: 100 };
    }
  };

  return (
    <OrdersContext.Provider
      value={{
        orders,
        isTrackingOpen,
        setIsTrackingOpen,
        placeOrder,
        getOrderStatus,
      }}
    >
      {children}
    </OrdersContext.Provider>
  );
};

export const useOrders = () => {
  const context = useContext(OrdersContext);
  if (context === undefined) {
    throw new Error("useOrders must be used within an OrdersProvider");
  }
  return context;
};
