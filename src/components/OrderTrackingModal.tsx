import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useOrders, Order, OrderStatus } from "@/hooks/useOrders";
import {
  Package,
  Clock,
  Truck,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  MapPin,
  Phone,
  Calendar,
  AlertCircle,
  HelpCircle,
} from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";

// Steps configuration for order tracking
const trackingSteps: { status: OrderStatus; label: string; icon: React.ComponentType<{ size?: number }>; desc: string }[] = [
  { status: "Placed", label: "Order Placed", icon: CheckCircle2, desc: "Your order has been recorded." },
  { status: "Processing", label: "Processing", icon: Clock, desc: "We are packing your items hygienically." },
  { status: "Dispatched", label: "Dispatched", icon: Package, desc: "Your pack left our facility." },
  { status: "Out for Delivery", label: "Out for Delivery", icon: Truck, desc: "The partner is near your location." },
  { status: "Delivered", label: "Delivered", icon: CheckCircle2, desc: "Delivered successfully at your doorstep." },
];

export const OrderTrackingModal: React.FC = () => {
  const { orders, isTrackingOpen, setIsTrackingOpen, getOrderStatus } = useOrders();
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);

  // Auto-expand the latest order when modal opens
  useEffect(() => {
    if (isTrackingOpen && orders.length > 0) {
      setExpandedOrderId(orders[0].id);
    }
  }, [isTrackingOpen, orders]);

  const toggleExpand = (id: string) => {
    setExpandedOrderId(expandedOrderId === id ? null : id);
  };

  const getStepStatusClass = (
    currentStepIndex: number,
    activeStepIndex: number
  ): "completed" | "active" | "pending" => {
    if (currentStepIndex < activeStepIndex) return "completed";
    if (currentStepIndex === activeStepIndex) return "active";
    return "pending";
  };

  return (
    <Dialog open={isTrackingOpen} onOpenChange={setIsTrackingOpen}>
      <DialogContent className="w-[95vw] sm:max-w-[600px] p-0 overflow-hidden rounded-2xl border border-border bg-card shadow-2xl flex flex-col max-h-[85vh]">
        <DialogHeader className="p-6 pb-4 border-b border-border/50">
          <DialogTitle className="font-display text-xl font-bold text-foreground flex items-center gap-2">
            <Package className="h-5.5 w-5.5 text-primary" /> Track Your Orders
          </DialogTitle>
        </DialogHeader>

        {orders.length === 0 ? (
          <div className="p-12 text-center flex-1 flex flex-col items-center justify-center">
            <div className="w-14 h-14 rounded-full bg-muted flex items-center justify-center text-muted-foreground/60 mb-4 animate-bounce">
              <AlertCircle size={24} />
            </div>
            <h3 className="font-display text-lg font-semibold text-foreground">No Orders Placed Yet</h3>
            <p className="font-body text-xs text-muted-foreground max-w-xs mx-auto mt-1">
              Once you checkout and place an order, your real-time shipment status will show up here.
            </p>
          </div>
        ) : (
          <ScrollArea className="flex-1 p-6">
            <div className="space-y-4">
              {orders.map((order) => {
                const isExpanded = expandedOrderId === order.id;
                const { status: activeStatus, progressPercent } = getOrderStatus(order);
                const activeStepIndex = trackingSteps.findIndex((s) => s.status === activeStatus);

                return (
                  <div
                    key={order.id}
                    className="border border-border/60 rounded-2xl bg-muted/20 overflow-hidden hover:border-border transition-all duration-200"
                  >
                    {/* Order Summary Header Card */}
                    <div
                      onClick={() => toggleExpand(order.id)}
                      className="p-4 flex items-center justify-between cursor-pointer hover:bg-muted/40 transition-colors"
                    >
                      <div className="space-y-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-mono text-sm font-bold text-primary">{order.id}</span>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-primary/10 text-primary uppercase">
                            {activeStatus}
                          </span>
                        </div>
                        <div className="flex items-center gap-1 text-[10px] text-muted-foreground">
                          <Calendar size={11} /> {order.date}
                        </div>
                      </div>

                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          <span className="text-[10px] text-muted-foreground block">Total Amount</span>
                          <span className="font-body text-sm font-bold text-gradient-gold">₹{order.subtotal}</span>
                        </div>
                        {isExpanded ? (
                          <ChevronUp className="h-4.5 w-4.5 text-muted-foreground" />
                        ) : (
                          <ChevronDown className="h-4.5 w-4.5 text-muted-foreground" />
                        )}
                      </div>
                    </div>

                    {/* Expanded Stepper Details */}
                    {isExpanded && (
                      <div className="border-t border-border/50 bg-background/50 p-5 space-y-6 animate-fade-down">
                        
                        {/* Dynamic Order Stepper */}
                        <div className="space-y-4">
                          <span className="text-xs font-bold text-foreground/80 block">Shipment Status</span>
                          
                          {/* Progress Line */}
                          <div className="relative pl-7 space-y-6 before:absolute before:left-[11px] before:top-2 before:bottom-2 before:w-[2px] before:bg-muted-foreground/20">
                            {/* Color filled progress bar */}
                            <div
                              className="absolute left-[11px] top-2 w-[2px] bg-primary transition-all duration-500"
                              style={{ height: `${progressPercent - 15}%` }}
                            />

                            {trackingSteps.map((step, idx) => {
                              const stepState = getStepStatusClass(idx, activeStepIndex);
                              const StepIcon = step.icon;

                              return (
                                <div key={step.status} className="relative flex gap-4 text-xs">
                                  {/* Dot Indicator */}
                                  <div
                                    className={`absolute -left-7 w-6 h-6 rounded-full flex items-center justify-center border transition-all duration-300 ${
                                      stepState === "completed"
                                        ? "bg-primary border-primary text-primary-foreground shadow-sm"
                                        : stepState === "active"
                                          ? "bg-primary text-primary-foreground border-primary animate-pulse shadow-md"
                                          : "bg-background border-border/80 text-muted-foreground/60"
                                    }`}
                                  >
                                    <StepIcon size={12} />
                                  </div>

                                  <div className="space-y-0.5">
                                    <h4
                                      className={`font-semibold transition-colors ${
                                        stepState === "completed" || stepState === "active"
                                          ? "text-primary"
                                          : "text-muted-foreground"
                                      }`}
                                    >
                                      {step.label}
                                    </h4>
                                    <p className="text-[10px] text-muted-foreground/80 leading-relaxed">
                                      {step.desc}
                                    </p>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>

                        <Separator className="bg-border/50" />

                        {/* Customer & Address details */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                          <div className="space-y-2">
                            <span className="font-bold text-foreground/80 block">Shipping Details</span>
                            <div className="space-y-1.5 font-body text-muted-foreground">
                              <div className="flex items-center gap-1.5">
                                <span className="font-semibold text-foreground/70">{order.shippingDetails.name}</span>
                              </div>
                              <div className="flex items-center gap-1.5">
                                <Phone size={12} />
                                <span>{order.shippingDetails.phone}</span>
                              </div>
                              <div className="flex items-start gap-1.5">
                                <MapPin size={12} className="mt-0.5 flex-shrink-0" />
                                <span className="leading-tight">{order.shippingDetails.address}</span>
                              </div>
                            </div>
                          </div>

                          <div className="space-y-2">
                            <span className="font-bold text-foreground/80 block">Payment Method</span>
                            <span className="font-body text-muted-foreground block text-xs">{order.paymentMethod}</span>
                            {order.paymentProof && (
                              <div className="mt-3">
                                <span className="font-bold text-foreground/80 block mb-1 text-[11px]">Payment Screenshot</span>
                                <a
                                  href={order.paymentProof}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-block relative group border border-border/60 rounded-lg overflow-hidden bg-muted/30 cursor-zoom-in"
                                >
                                  <img
                                    src={order.paymentProof}
                                    alt="Payment proof receipt"
                                    className="h-12 w-20 object-cover group-hover:scale-105 transition-transform"
                                  />
                                </a>
                              </div>
                            )}
                          </div>
                        </div>

                        <Separator className="bg-border/50" />

                        {/* Items summary */}
                        <div className="space-y-3">
                          <span className="text-xs font-bold text-foreground/80 block">Order Items</span>
                          <div className="space-y-2">
                            {order.items.map((item) => (
                              <div key={`${item.name}-${item.size}`} className="flex items-center justify-between text-xs font-body">
                                <div className="flex items-center gap-2 min-w-0">
                                  <div className="w-8 h-8 rounded overflow-hidden flex-shrink-0 bg-muted">
                                    <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                                  </div>
                                  <div className="min-w-0">
                                    <span className="font-semibold text-foreground truncate block">{item.name}</span>
                                    <span className="text-[10px] text-muted-foreground block">{item.size} • {item.price}</span>
                                  </div>
                                </div>
                                <div className="text-right whitespace-nowrap pl-4">
                                  <span className="text-muted-foreground">Qty: {item.quantity}</span>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>

                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </ScrollArea>
        )}
      </DialogContent>
    </Dialog>
  );
};
