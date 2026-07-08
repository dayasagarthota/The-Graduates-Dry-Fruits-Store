import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useCart } from "@/hooks/useCart";
import { useAuth } from "@/hooks/useAuth";
import { useOrders, ShippingDetails } from "@/hooks/useOrders";
import {
  MapPin,
  CreditCard,
  Truck,
  CheckCircle,
  Loader2,
  ChevronRight,
  ChevronLeft,
  DollarSign,
  AlertTriangle,
} from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";

interface RazorpayInstance {
  open: () => void;
  on: (event: string, callback: (res: { error: { description: string } }) => void) => void;
}

interface RazorpayOptions {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  order_id: string;
  handler: (response: {
    razorpay_order_id: string;
    razorpay_payment_id: string;
    razorpay_signature: string;
  }) => Promise<void>;
  modal?: {
    ondismiss?: () => void;
  };
  prefill?: {
    name?: string;
    email?: string;
    contact?: string;
  };
  theme?: {
    color?: string;
  };
}

interface ExtendedWindow extends Window {
  Razorpay?: new (options: RazorpayOptions) => RazorpayInstance;
}

export const CheckoutModal: React.FC = () => {
  const { user } = useAuth();
  const { cartItems, cartSubtotal, clearCart, isCheckoutOpen, setIsCheckoutOpen } = useCart();
  const { placeOrder, setIsTrackingOpen } = useOrders();

  const [step, setStep] = useState<"shipping" | "payment" | "success">("shipping");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [createdOrderId, setCreatedOrderId] = useState("");

  // Shipping Form State
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [email, setEmail] = useState("");

  // Payment Selection: "cod" | "razorpay"
  const [paymentMethod, setPaymentMethod] = useState<"cod" | "razorpay">("razorpay");

  // Pre-fill user data when modal opens
  useEffect(() => {
    if (isCheckoutOpen) {
      setStep("shipping");
      setCreatedOrderId("");
      setName(user?.name || "");
      setEmail(user?.email || "");
      setPhone("");
      setAddress("");
      setIsSubmitting(false);
    }
  }, [isCheckoutOpen, user]);

  const loadRazorpayScript = (): Promise<boolean> => {
    return new Promise((resolve) => {
      if ((window as ExtendedWindow).Razorpay) {
        resolve(true);
        return;
      }
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const handleShippingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !phone || !address || !email) return;
    setStep("payment");
  };

  const handlePlaceOrderCOD = async () => {
    setIsSubmitting(true);
    const shippingDetails: ShippingDetails = { name, phone, address, email };
    try {
      const orderId = await placeOrder(cartItems, shippingDetails, "Cash on Delivery", cartSubtotal);
      setCreatedOrderId(orderId);
      clearCart();
      setStep("success");
    } catch (err: unknown) {
      console.error(err);
      const errMsg = err instanceof Error ? err.message : "Failed to place order";
      toast.error(errMsg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handlePlaceOrderRazorpay = async () => {
    setIsSubmitting(true);
    
    // Step 1: Load script
    const scriptLoaded = await loadRazorpayScript();
    if (!scriptLoaded) {
      toast.error("Razorpay SDK failed to load. Please check your internet connection.");
      setIsSubmitting(false);
      return;
    }

    try {
      // Step 2: Create order on Express backend
      const backendUrl = "http://localhost:3001/api/payment/order";
      const orderResponse = await fetch(backendUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ amount: cartSubtotal }),
      });

      if (!orderResponse.ok) {
        const errText = await orderResponse.text();
        throw new Error(errText || "Express server rejected order creation");
      }

      const orderData = await orderResponse.json(); // contains { id, amount, currency }

      // Step 3: Open Razorpay checkout options
      const options: RazorpayOptions = {
        key: import.meta.env.VITE_RAZORPAY_KEY_ID || "rzp_test_placeholder",
        amount: orderData.amount,
        currency: orderData.currency,
        name: "The Graduates Dry Fruits Store",
        description: "Order Checkout - Premium Quality",
        order_id: orderData.id,
        handler: async function (response: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) {
          // Inside Razorpay payment handler: user successfully completed payment popup
          setIsSubmitting(true);
          try {
            // Step 4: Call backend to verify signature
            const verifyResponse = await fetch("http://localhost:3001/api/payment/verify", {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
              },
              body: JSON.stringify({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              }),
            });

            if (!verifyResponse.ok) {
              throw new Error("Payment signature verification failed on server");
            }

            const verificationResult = await verifyResponse.json();

            if (verificationResult.status === "success") {
              // Create local order records
              const shippingDetails: ShippingDetails = { name, phone, address, email };
              const orderId = await placeOrder(
                cartItems,
                shippingDetails,
                `Razorpay Online (Payment: ${response.razorpay_payment_id})`,
                cartSubtotal
              );
              setCreatedOrderId(orderId);
              clearCart();
              setStep("success");
            } else {
              toast.error("Signature verification mismatch. Payment rejected.");
            }
          } catch (err: unknown) {
            console.error("Verification error:", err);
            const errMsg = err instanceof Error ? err.message : "Failed to verify transaction signature";
            toast.error(errMsg);
          } finally {
            setIsSubmitting(false);
          }
        },
        modal: {
          ondismiss: function () {
            setIsSubmitting(false);
            toast.warning("Payment checkout was closed. You can retry the payment.");
          },
        },
        prefill: {
          name: name,
          email: email,
          contact: phone,
        },
        theme: {
          color: "#1b4d3e", // Matches green identity
        },
      };

      const razorpayClass = (window as ExtendedWindow).Razorpay;
      if (!razorpayClass) {
        throw new Error("Razorpay class is not available on window");
      }
      
      const rzp = new razorpayClass(options);
      
      // Hook payment failure locally
      rzp.on("payment.failed", function (response: { error: { description: string } }) {
        console.error("Payment failed:", response.error);
        toast.error(`Payment failed: ${response.error.description}. Please retry.`);
        setIsSubmitting(false);
      });

      rzp.open();
    } catch (err: unknown) {
      console.error("Razorpay initiation error:", err);
      toast.error(
        "Could not contact backend payment server. Please verify Express server is running on port 3001."
      );
      setIsSubmitting(false);
    }
  };

  const handleCheckoutAction = () => {
    if (paymentMethod === "cod") {
      handlePlaceOrderCOD();
    } else {
      handlePlaceOrderRazorpay();
    }
  };

  const handleViewTracking = () => {
    setIsCheckoutOpen(false);
    setTimeout(() => {
      setIsTrackingOpen(true);
    }, 150);
  };

  return (
    <Dialog open={isCheckoutOpen} onOpenChange={setIsCheckoutOpen}>
      <DialogContent className="w-[95vw] sm:max-w-[550px] p-0 overflow-y-auto max-h-[90vh] rounded-2xl border border-border bg-card shadow-2xl">
        
        {/* Step Indicator */}
        {step !== "success" && (
          <div className="flex bg-muted/40 border-b border-border/50 text-xs font-semibold">
            <div
              className={`flex-1 py-3 text-center transition-all ${
                step === "shipping" ? "text-primary bg-primary/5 font-bold" : "text-muted-foreground"
              }`}
            >
              1. Shipping Address
            </div>
            <div
              className={`flex-1 py-3 text-center transition-all ${
                step === "payment" ? "text-primary bg-primary/5 font-bold" : "text-muted-foreground"
              }`}
            >
              2. Payment Information
            </div>
          </div>
        )}

        <div className="p-6">
          {step === "shipping" && (
            <form onSubmit={handleShippingSubmit} className="space-y-4">
              <DialogHeader className="p-0 mb-4">
                <DialogTitle className="font-display text-xl font-bold text-foreground">
                  Where should we send your order?
                </DialogTitle>
              </DialogHeader>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2 col-span-2 sm:col-span-1">
                  <Label htmlFor="checkout-name" className="text-xs font-semibold text-foreground/80">Recipient Name</Label>
                  <Input
                    id="checkout-name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="h-10 bg-background rounded-lg border-border"
                    required
                  />
                </div>
                <div className="space-y-2 col-span-2 sm:col-span-1">
                  <Label htmlFor="checkout-phone" className="text-xs font-semibold text-foreground/80">Phone Number</Label>
                  <Input
                    id="checkout-phone"
                    type="tel"
                    placeholder="e.g. 9876543210"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="h-10 bg-background rounded-lg border-border"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="checkout-email" className="text-xs font-semibold text-foreground/80">Email Address (for receipts)</Label>
                <Input
                  id="checkout-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="h-10 bg-background rounded-lg border-border"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="checkout-address" className="text-xs font-semibold text-foreground/80">Delivery Address</Label>
                <textarea
                  id="checkout-address"
                  rows={3}
                  placeholder="Street Address, Apartment, City, Pincode"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full bg-background rounded-lg border border-border p-3 text-sm focus-visible:ring-1 focus-visible:ring-primary outline-none"
                  required
                />
              </div>

              {/* Order summary mini snippet */}
              <div className="bg-muted/30 border border-border/40 rounded-xl p-3.5 mt-6 flex justify-between items-center text-xs">
                <div className="flex items-center gap-2">
                  <Truck className="h-4 w-4 text-primary" />
                  <span className="font-semibold text-foreground/80">Standard Shipping (Free)</span>
                </div>
                <span className="font-bold text-gradient-gold">Subtotal: ₹{cartSubtotal}</span>
              </div>

              <div className="flex justify-end gap-2 pt-4 border-t border-border/40">
                <Button type="button" variant="ghost" onClick={() => setIsCheckoutOpen(false)} className="rounded-xl h-10 text-xs">
                  Cancel
                </Button>
                <Button type="submit" className="bg-primary hover:bg-primary/95 text-primary-foreground font-semibold px-5 h-10 rounded-xl flex items-center gap-1.5 text-xs">
                  Continue to Payment <ChevronRight size={14} />
                </Button>
              </div>
            </form>
          )}

          {step === "payment" && (
            <div className="space-y-5">
              <DialogHeader className="p-0">
                <DialogTitle className="font-display text-xl font-bold text-foreground">
                  Select Payment Method
                </DialogTitle>
              </DialogHeader>

              {/* Payment selection pills */}
              <div className="grid grid-cols-2 gap-4">
                <button
                  onClick={() => setPaymentMethod("razorpay")}
                  className={`flex flex-col items-center justify-center p-4 rounded-xl border transition-all duration-200 ${
                    paymentMethod === "razorpay"
                      ? "border-primary bg-primary/5 text-primary"
                      : "border-border hover:bg-muted text-muted-foreground"
                  }`}
                >
                  <CreditCard className="h-6 w-6 mb-1.5" />
                  <span className="text-xs font-bold">Online Payment (Razorpay)</span>
                  <span className="text-[9px] text-muted-foreground mt-0.5">UPI, Cards, Netbanking</span>
                </button>

                <button
                  onClick={() => setPaymentMethod("cod")}
                  className={`flex flex-col items-center justify-center p-4 rounded-xl border transition-all duration-200 ${
                    paymentMethod === "cod"
                      ? "border-primary bg-primary/5 text-primary"
                      : "border-border hover:bg-muted text-muted-foreground"
                  }`}
                >
                  <DollarSign className="h-6 w-6 mb-1.5" />
                  <span className="text-xs font-bold">Cash on Delivery</span>
                  <span className="text-[9px] text-muted-foreground mt-0.5">Pay at your doorstep</span>
                </button>
              </div>

              {/* Selection explanation */}
              <div className="bg-muted/40 rounded-xl p-4 border border-border/40 text-xs text-foreground/80 space-y-2 leading-relaxed">
                {paymentMethod === "razorpay" ? (
                  <>
                    <p className="font-semibold text-primary">Secure Online Payment via Razorpay</p>
                    <p>Pay securely in Indian Rupees (INR) using Credit/Debit Cards, UPI apps (Google Pay, PhonePe, BHIM), Netbanking, or popular digital wallets.</p>
                  </>
                ) : (
                  <>
                    <p className="font-semibold text-primary">Pay on Delivery</p>
                    <p>Pay using Cash or standard UPI apps directly to our delivery executive when they reach your doorstep.</p>
                  </>
                )}
              </div>

              {/* Alert about backend for testing */}
              {paymentMethod === "razorpay" && (
                <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl p-3 flex gap-2.5 items-start text-[11px] text-amber-800 leading-snug">
                  <AlertTriangle size={16} className="text-amber-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <span className="font-semibold">Developer Notice:</span> If using placeholder API keys, the signature check is automatically bypassed to let you test the checkout transition cleanly.
                  </div>
                </div>
              )}

              <Separator className="bg-border/60" />

              {/* Order total info */}
              <div className="flex justify-between items-center text-sm font-semibold">
                <span>Billing Total:</span>
                <span className="text-gradient-gold text-lg font-bold">₹{cartSubtotal}</span>
              </div>

              <div className="flex justify-between gap-2 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setStep("shipping")}
                  disabled={isSubmitting}
                  className="rounded-xl h-10 text-xs flex items-center gap-1 border-border"
                >
                  <ChevronLeft size={14} /> Back
                </Button>
                <Button
                  onClick={handleCheckoutAction}
                  disabled={isSubmitting}
                  className="bg-primary hover:bg-primary/95 text-primary-foreground font-semibold px-6 h-10 rounded-xl flex items-center gap-1.5 text-xs shadow-md"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" /> Processing...
                    </>
                  ) : paymentMethod === "razorpay" ? (
                    "Pay with Razorpay"
                  ) : (
                    "Place COD Order"
                  )}
                </Button>
              </div>
            </div>
          )}

          {step === "success" && (
            <div className="text-center py-6 space-y-5 animate-fade-in">
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto text-primary animate-pulse">
                <CheckCircle size={36} />
              </div>
              
              <div className="space-y-2">
                <h3 className="font-display text-2xl font-bold text-foreground">Order Confirmed!</h3>
                <p className="font-body text-xs text-muted-foreground max-w-sm mx-auto">
                  Thank you for your purchase. We have received your order and are preparing your fresh dry fruits package.
                </p>
              </div>

              <div className="bg-muted/50 rounded-2xl p-4 border border-border/50 max-w-xs mx-auto text-xs space-y-1.5">
                <div className="flex justify-between text-foreground">
                  <span className="font-semibold">Order ID:</span>
                  <span className="font-mono font-bold text-primary">{createdOrderId}</span>
                </div>
                <div className="flex justify-between text-foreground">
                  <span className="font-semibold">Payment:</span>
                  <span className="font-medium text-muted-foreground">
                    {paymentMethod === "cod" ? "Cash on Delivery" : "Razorpay Online Paid"}
                  </span>
                </div>
                <div className="flex justify-between text-foreground">
                  <span className="font-semibold">Shipping to:</span>
                  <span className="font-medium text-muted-foreground truncate max-w-[120px]">{name}</span>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-2 max-w-xs mx-auto pt-4">
                <Button
                  onClick={handleViewTracking}
                  className="flex-1 bg-primary text-primary-foreground font-semibold h-10 rounded-xl text-xs flex items-center justify-center gap-1.5"
                >
                  <MapPin size={14} /> Track Your Order
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setIsCheckoutOpen(false)}
                  className="flex-1 border-border text-foreground hover:bg-muted font-semibold h-10 rounded-xl text-xs"
                >
                  Continue Shopping
                </Button>
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};
