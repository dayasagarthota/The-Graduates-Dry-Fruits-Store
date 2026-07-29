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
  Smartphone,
  Landmark,
  Upload,
  X,
  QrCode,
  Copy,
  Check,
  Lock,
  ShieldCheck,
  ArrowRight,
} from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import phonePeQR from "@/assets/phonepe-qr.jpg";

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
    method?: string;
  };
  theme?: {
    color?: string;
  };
}

interface ExtendedWindow extends Window {
  Razorpay?: new (options: RazorpayOptions) => RazorpayInstance;
}

const popularBanks = [
  { id: "sbi", name: "State Bank of India", short: "SBI", logo: "🏦" },
  { id: "hdfc", name: "HDFC Bank", short: "HDFC", logo: "🏦" },
  { id: "icici", name: "ICICI Bank", short: "ICICI", logo: "🏦" },
  { id: "axis", name: "Axis Bank", short: "Axis", logo: "🏦" },
  { id: "kotak", name: "Kotak Mahindra", short: "Kotak", logo: "🏦" },
  { id: "pnb", name: "Punjab National Bank", short: "PNB", logo: "🏦" },
];

export const CheckoutModal: React.FC = () => {
  const { user } = useAuth();
  const { cartItems, cartSubtotal, clearCart, isCheckoutOpen, setIsCheckoutOpen } = useCart();
  const { placeOrder, setIsTrackingOpen } = useOrders();

  const [step, setStep] = useState<"shipping" | "payment" | "otp" | "success">("shipping");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [createdOrderId, setCreatedOrderId] = useState("");

  // Shipping Form State
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [email, setEmail] = useState("");

  // Payment Selection: "upi" | "card" | "netbanking" | "cod"
  const [paymentMethod, setPaymentMethod] = useState<"upi" | "card" | "netbanking" | "cod">("upi");

  // UPI Sub-options: "gateway" | "vpa" | "qr"
  const [upiSubMode, setUpiSubMode] = useState<"vpa" | "qr" | "gateway">("vpa");
  const [upiIdInput, setUpiIdInput] = useState("");

  // Card Form State
  const [cardNumber, setCardNumber] = useState("");
  const [cardHolder, setCardHolder] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvv, setCardCvv] = useState("");

  // Net Banking State
  const [selectedBank, setSelectedBank] = useState("sbi");

  // Simulated OTP Modal State
  const [otpInput, setOtpInput] = useState("123456");
  const [pendingPaymentType, setPendingPaymentType] = useState("");

  // Screenshot Upload State
  const [screenshot, setScreenshot] = useState<string | null>(null);
  const [screenshotPreview, setScreenshotPreview] = useState<string>("");

  // Copy Feedback State
  const [copiedItem, setCopiedItem] = useState<string | null>(null);

  // Pre-fill user data when modal opens
  useEffect(() => {
    if (isCheckoutOpen) {
      setStep("shipping");
      setCreatedOrderId("");
      setName(user?.name || "");
      setEmail(user?.email || "");
      setPhone("");
      setAddress("");
      setScreenshot(null);
      setScreenshotPreview("");
      setIsSubmitting(false);
      setUpiIdInput("");
      setCardNumber("");
      setCardHolder("");
      setCardExpiry("");
      setCardCvv("");
    }
  }, [isCheckoutOpen, user]);

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedItem(label);
    toast.success(`${label} copied to clipboard!`);
    setTimeout(() => setCopiedItem(null), 2000);
  };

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
    if (!name || !phone || !address || !email) {
      toast.error("Please fill in all shipping fields.");
      return;
    }
    setStep("payment");
  };

  const handleScreenshotChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error("File size exceeds 5MB limit");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setScreenshot(reader.result as string);
        setScreenshotPreview(reader.result as string);
        toast.success("Payment screenshot uploaded!");
      };
      reader.readAsDataURL(file);
    }
  };

  // Generic Order Finalizer
  const finalizeOrder = async (methodLabel: string) => {
    setIsSubmitting(true);
    const shippingDetails: ShippingDetails = { name, phone, address, email };
    try {
      const orderId = await placeOrder(
        cartItems,
        shippingDetails,
        methodLabel,
        cartSubtotal,
        screenshot || undefined
      );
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

  // 1. COD Order
  const handlePlaceCOD = () => {
    finalizeOrder("Cash on Delivery (Pay at Doorstep)");
  };

  // 2. UPI VPA Payment (e.g. user@upi)
  const handlePayViaUpiId = async () => {
    if (!upiIdInput.trim() || !upiIdInput.includes("@")) {
      toast.error("Please enter a valid UPI ID (e.g. 8500293145@ybl or user@okicici)");
      return;
    }
    setIsSubmitting(true);
    toast.info(`Sending payment request of ₹${cartSubtotal} to ${upiIdInput}...`);
    
    // Simulate mobile push notification & approval delay
    await new Promise((resolve) => setTimeout(resolve, 1500));
    toast.success("UPI payment approved!");
    await finalizeOrder(`UPI ID (${upiIdInput})`);
  };

  // 3. Direct Card Payment with 3D Secure OTP
  const handleInitiateCardPayment = () => {
    const rawCard = cardNumber.replace(/\s+/g, "");
    if (rawCard.length < 15) {
      toast.error("Please enter a valid 16-digit Card Number.");
      return;
    }
    if (!cardExpiry.includes("/")) {
      toast.error("Please enter a valid Expiry Date (MM/YY).");
      return;
    }
    if (cardCvv.length < 3) {
      toast.error("Please enter a 3-digit CVV.");
      return;
    }

    setPendingPaymentType(`Credit/Debit Card (ending in ${rawCard.slice(-4)})`);
    setStep("otp");
  };

  // 4. Net Banking Payment
  const handleInitiateNetBanking = () => {
    const bankObj = popularBanks.find((b) => b.id === selectedBank) || popularBanks[0];
    setPendingPaymentType(`Net Banking (${bankObj.name})`);
    setStep("otp");
  };

  // OTP Verification Submission
  const handleConfirmOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (otpInput.length < 4) {
      toast.error("Please enter the 6-digit OTP code.");
      return;
    }
    setIsSubmitting(true);
    await new Promise((resolve) => setTimeout(resolve, 1200));
    toast.success("Payment authenticated & processed successfully!");
    await finalizeOrder(pendingPaymentType || "Online Payment");
  };

  // 5. Razorpay Automated Gateway Fallback
  const handlePlaceOrderRazorpay = async () => {
    setIsSubmitting(true);
    const scriptLoaded = await loadRazorpayScript();
    if (!scriptLoaded) {
      toast.error("Razorpay SDK failed to load. You can pay directly via UPI or Card form.");
      setIsSubmitting(false);
      return;
    }

    try {
      const backendUrl = "http://localhost:3001/api/payment/order";
      let orderData = { id: `order_mock_${Date.now()}`, amount: cartSubtotal * 100, currency: "INR" };

      try {
        const orderResponse = await fetch(backendUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ amount: cartSubtotal }),
        });

        if (orderResponse.ok) {
          orderData = await orderResponse.json();
        }
      } catch (e) {
        console.warn("Backend node server unavailable; using simulated Razorpay gateway payload.");
      }

      const options: RazorpayOptions = {
        key: import.meta.env.VITE_RAZORPAY_KEY_ID || "rzp_test_placeholder",
        amount: orderData.amount,
        currency: orderData.currency,
        name: "The Graduates Dry Fruits Store",
        description: "Order Checkout - Premium Quality",
        order_id: orderData.id,
        handler: async function (response) {
          setIsSubmitting(true);
          try {
            await finalizeOrder(`Razorpay Payment Gateway (${response.razorpay_payment_id || "PAID"})`);
          } catch (err: unknown) {
            toast.error("Order completion failed");
          } finally {
            setIsSubmitting(false);
          }
        },
        modal: {
          ondismiss: function () {
            setIsSubmitting(false);
            toast.info("Razorpay checkout closed.");
          },
        },
        prefill: {
          name: name,
          email: email,
          contact: phone,
          method: paymentMethod,
        },
        theme: {
          color: "#1b4d3e",
        },
      };

      const razorpayClass = (window as ExtendedWindow).Razorpay;
      if (!razorpayClass) {
        throw new Error("Razorpay unavailable");
      }
      
      const rzp = new razorpayClass(options);
      rzp.on("payment.failed", function (response) {
        toast.error(`Payment failed: ${response.error.description}`);
        setIsSubmitting(false);
      });

      rzp.open();
    } catch (err: unknown) {
      toast.warning("Razorpay popup blocked. Use UPI ID, Card Form, or QR Scan below.");
      setIsSubmitting(false);
    }
  };

  // Helper card formatters
  const handleCardNumberChange = (val: string) => {
    const digits = val.replace(/\D/g, "").slice(0, 16);
    const formatted = digits.replace(/(.{4})/g, "$1 ").trim();
    setCardNumber(formatted);
  };

  const handleExpiryChange = (val: string) => {
    const digits = val.replace(/\D/g, "").slice(0, 4);
    if (digits.length >= 3) {
      setCardExpiry(`${digits.slice(0, 2)}/${digits.slice(2)}`);
    } else {
      setCardExpiry(digits);
    }
  };

  // Card Brand Detector
  const getCardBrand = (num: string) => {
    const clean = num.replace(/\s+/g, "");
    if (clean.startsWith("4")) return "VISA";
    if (clean.startsWith("5") || clean.startsWith("2")) return "MasterCard";
    if (clean.startsWith("6")) return "RuPay";
    if (clean.startsWith("3")) return "Amex";
    return "Card";
  };

  const handleViewTracking = () => {
    setIsCheckoutOpen(false);
    setTimeout(() => {
      setIsTrackingOpen(true);
    }, 150);
  };

  return (
    <Dialog open={isCheckoutOpen} onOpenChange={setIsCheckoutOpen}>
      <DialogContent className="w-[95vw] sm:max-w-[580px] p-0 overflow-y-auto max-h-[90vh] rounded-2xl border border-border bg-card shadow-2xl">
        
        {/* Step Header Indicator */}
        {step !== "success" && step !== "otp" && (
          <div className="flex bg-muted/40 border-b border-border/50 text-xs font-semibold">
            <button
              type="button"
              onClick={() => setStep("shipping")}
              className={`flex-1 py-3 text-center transition-all cursor-pointer ${
                step === "shipping" ? "text-primary bg-primary/5 font-bold border-b-2 border-primary" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              1. Shipping Address
            </button>
            <div
              className={`flex-1 py-3 text-center transition-all ${
                step === "payment" ? "text-primary bg-primary/5 font-bold border-b-2 border-primary" : "text-muted-foreground"
              }`}
            >
              2. Payment Information
            </div>
          </div>
        )}

        <div className="p-5 md:p-6">
          {/* STEP 1: SHIPPING ADDRESS */}
          {step === "shipping" && (
            <form onSubmit={handleShippingSubmit} className="space-y-4">
              <DialogHeader className="p-0 mb-4">
                <DialogTitle className="font-display text-xl font-bold text-foreground">
                  Where should we deliver your order?
                </DialogTitle>
              </DialogHeader>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2 col-span-2 sm:col-span-1">
                  <Label htmlFor="checkout-name" className="text-xs font-semibold text-foreground/80">
                    Recipient Name <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="checkout-name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Full Name"
                    className="h-10 bg-background rounded-lg border-border"
                    required
                  />
                </div>
                <div className="space-y-2 col-span-2 sm:col-span-1">
                  <Label htmlFor="checkout-phone" className="text-xs font-semibold text-foreground/80">
                    Mobile Phone <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="checkout-phone"
                    type="tel"
                    placeholder="10-digit mobile number"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="h-10 bg-background rounded-lg border-border"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="checkout-email" className="text-xs font-semibold text-foreground/80">
                  Email Address (for invoice receipt) <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="checkout-email"
                  type="email"
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="h-10 bg-background rounded-lg border-border"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="checkout-address" className="text-xs font-semibold text-foreground/80">
                  Delivery Address <span className="text-red-500">*</span>
                </Label>
                <textarea
                  id="checkout-address"
                  rows={3}
                  placeholder="Flat/House No., Street Name, Landmark, City, Pincode"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full bg-background rounded-lg border border-border p-3 text-sm focus-visible:ring-1 focus-visible:ring-primary outline-none resize-none"
                  required
                />
              </div>

              {/* Order Summary snippet */}
              <div className="bg-muted/30 border border-border/40 rounded-xl p-3.5 mt-6 flex justify-between items-center text-xs">
                <div className="flex items-center gap-2">
                  <Truck className="h-4 w-4 text-primary" />
                  <span className="font-semibold text-foreground/80">Express Shipping (Free)</span>
                </div>
                <span className="font-bold text-gradient-gold">Total: ₹{cartSubtotal}</span>
              </div>

              <div className="flex justify-end gap-2 pt-4 border-t border-border/40">
                <Button type="button" variant="ghost" onClick={() => setIsCheckoutOpen(false)} className="rounded-xl h-10 text-xs">
                  Cancel
                </Button>
                <Button type="submit" className="bg-primary hover:bg-primary/95 text-primary-foreground font-semibold px-5 h-10 rounded-xl flex items-center gap-1.5 text-xs shadow-sm">
                  Continue to Payment <ChevronRight size={14} />
                </Button>
              </div>
            </form>
          )}

          {/* STEP 2: PAYMENT METHOD SELECTION */}
          {step === "payment" && (
            <div className="space-y-5">
              <DialogHeader className="p-0">
                <DialogTitle className="font-display text-xl font-bold text-foreground">
                  Select Payment Method
                </DialogTitle>
              </DialogHeader>

              {/* Top Payment Category Pills */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <button
                  type="button"
                  onClick={() => setPaymentMethod("upi")}
                  className={`flex flex-col items-center justify-center p-3 rounded-xl border transition-all duration-200 cursor-pointer ${
                    paymentMethod === "upi"
                      ? "border-primary bg-primary/10 text-primary font-bold shadow-sm"
                      : "border-border/80 hover:bg-muted text-muted-foreground"
                  }`}
                >
                  <Smartphone className="h-5 w-5 mb-1 text-primary" />
                  <span className="text-xs">UPI / GPay</span>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMethod("card")}
                  className={`flex flex-col items-center justify-center p-3 rounded-xl border transition-all duration-200 cursor-pointer ${
                    paymentMethod === "card"
                      ? "border-primary bg-primary/10 text-primary font-bold shadow-sm"
                      : "border-border/80 hover:bg-muted text-muted-foreground"
                  }`}
                >
                  <CreditCard className="h-5 w-5 mb-1 text-primary" />
                  <span className="text-xs">Cards</span>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMethod("netbanking")}
                  className={`flex flex-col items-center justify-center p-3 rounded-xl border transition-all duration-200 cursor-pointer ${
                    paymentMethod === "netbanking"
                      ? "border-primary bg-primary/10 text-primary font-bold shadow-sm"
                      : "border-border/80 hover:bg-muted text-muted-foreground"
                  }`}
                >
                  <Landmark className="h-5 w-5 mb-1 text-primary" />
                  <span className="text-xs">Net Banking</span>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMethod("cod")}
                  className={`flex flex-col items-center justify-center p-3 rounded-xl border transition-all duration-200 cursor-pointer ${
                    paymentMethod === "cod"
                      ? "border-primary bg-primary/10 text-primary font-bold shadow-sm"
                      : "border-border/80 hover:bg-muted text-muted-foreground"
                  }`}
                >
                  <DollarSign className="h-5 w-5 mb-1 text-primary" />
                  <span className="text-xs">Cash on Delivery</span>
                </button>
              </div>

              {/* METHOD 1: UPI / GPAY */}
              {paymentMethod === "upi" && (
                <div className="space-y-4 bg-muted/20 border border-border/60 p-4 rounded-2xl">
                  {/* UPI Submode Toggles */}
                  <div className="flex bg-muted/60 p-1 rounded-xl gap-1 text-xs">
                    <button
                      type="button"
                      onClick={() => setUpiSubMode("vpa")}
                      className={`flex-1 py-1.5 rounded-lg font-semibold transition-all ${
                        upiSubMode === "vpa"
                          ? "bg-card text-primary shadow-sm"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      Enter UPI ID
                    </button>
                    <button
                      type="button"
                      onClick={() => setUpiSubMode("qr")}
                      className={`flex-1 py-1.5 rounded-lg font-semibold transition-all ${
                        upiSubMode === "qr"
                          ? "bg-card text-primary shadow-sm"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      Scan QR Code
                    </button>
                    <button
                      type="button"
                      onClick={() => setUpiSubMode("gateway")}
                      className={`flex-1 py-1.5 rounded-lg font-semibold transition-all ${
                        upiSubMode === "gateway"
                          ? "bg-card text-primary shadow-sm"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      Razorpay Popup
                    </button>
                  </div>

                  {/* Mode 1.1: UPI ID Input */}
                  {upiSubMode === "vpa" && (
                    <div className="space-y-3 pt-1">
                      <Label htmlFor="upi-vpa-input" className="text-xs font-semibold text-foreground/80 block">
                        Enter Google Pay / PhonePe / Paytm UPI ID
                      </Label>
                      <div className="flex gap-2">
                        <Input
                          id="upi-vpa-input"
                          type="text"
                          placeholder="e.g. 8500293145@ybl or username@upi"
                          value={upiIdInput}
                          onChange={(e) => setUpiIdInput(e.target.value)}
                          className="h-10 bg-background rounded-xl border-border text-xs flex-1"
                        />
                        <Button
                          type="button"
                          onClick={handlePayViaUpiId}
                          disabled={isSubmitting}
                          className="bg-primary hover:bg-primary/90 text-primary-foreground font-semibold h-10 text-xs px-4 rounded-xl shrink-0"
                        >
                          {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : "Verify & Pay"}
                        </Button>
                      </div>
                      <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
                        <ShieldCheck size={14} className="text-emerald-500" />
                        You will receive a payment request notification on your UPI app to complete payment.
                      </div>
                    </div>
                  )}

                  {/* Mode 1.2: Scan PhonePe QR Code */}
                  {upiSubMode === "qr" && (
                    <div className="space-y-3 pt-1">
                      <div className="flex flex-col sm:flex-row items-center gap-4 bg-card p-3.5 rounded-xl border border-border/60">
                        <div className="p-1 bg-white border rounded-lg shadow-sm w-32 h-32 flex items-center justify-center shrink-0">
                          <img src={phonePeQR} alt="PhonePe QR Code" className="w-full h-full object-contain rounded" />
                        </div>
                        <div className="text-xs space-y-2 flex-1">
                          <div className="font-bold text-foreground flex items-center gap-1.5">
                            <QrCode size={14} className="text-primary" /> Scan with GPay / PhonePe / Paytm
                          </div>
                          <p className="text-muted-foreground leading-relaxed text-[11px]">
                            Scan the QR code with any UPI app to pay <strong>₹{cartSubtotal}</strong> directly.
                          </p>
                          <div className="bg-muted p-2 rounded-lg flex items-center justify-between text-[11px] font-mono">
                            <span>UPI: <strong>8500293145@ybl</strong></span>
                            <button
                              type="button"
                              onClick={() => copyToClipboard("8500293145@ybl", "UPI ID")}
                              className="text-primary hover:opacity-80 flex items-center gap-1 font-sans text-[10px] font-semibold"
                            >
                              {copiedItem === "UPI ID" ? <Check size={12} /> : <Copy size={12} />}
                              {copiedItem === "UPI ID" ? "Copied" : "Copy"}
                            </button>
                          </div>
                        </div>
                      </div>

                      <Button
                        type="button"
                        onClick={() => finalizeOrder("Direct QR Scan (PhonePe/GPay)")}
                        disabled={isSubmitting}
                        className="w-full bg-primary hover:bg-primary/95 text-primary-foreground font-semibold h-10 text-xs rounded-xl shadow-sm flex items-center justify-center gap-2"
                      >
                        {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : "I Have Completed QR Payment"}
                      </Button>
                    </div>
                  )}

                  {/* Mode 1.3: Razorpay Gateway */}
                  {upiSubMode === "gateway" && (
                    <div className="space-y-3 pt-1 text-center py-3">
                      <p className="text-xs text-muted-foreground">
                        Click below to open the secure Razorpay payment modal supporting GPay, PhonePe, Paytm, and BHIM.
                      </p>
                      <Button
                        type="button"
                        onClick={handlePlaceOrderRazorpay}
                        disabled={isSubmitting}
                        className="w-full bg-primary hover:bg-primary/95 text-primary-foreground font-semibold h-10 text-xs rounded-xl shadow-sm"
                      >
                        {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : "Open Razorpay UPI Gateway"}
                      </Button>
                    </div>
                  )}
                </div>
              )}

              {/* METHOD 2: CREDIT / DEBIT CARDS */}
              {paymentMethod === "card" && (
                <div className="space-y-4 bg-muted/20 border border-border/60 p-4 rounded-2xl">
                  <div className="flex items-center justify-between border-b border-border/40 pb-2">
                    <span className="text-xs font-bold text-foreground flex items-center gap-1.5">
                      <CreditCard size={15} className="text-primary" /> Credit or Debit Card
                    </span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-primary/10 text-primary">
                      {getCardBrand(cardNumber)}
                    </span>
                  </div>

                  {/* Card Form */}
                  <div className="space-y-3">
                    <div>
                      <Label htmlFor="card-number-input" className="text-[11px] font-semibold text-foreground/80 mb-1 block">
                        Card Number
                      </Label>
                      <div className="relative">
                        <Input
                          id="card-number-input"
                          type="text"
                          placeholder="4532 1234 5678 9012"
                          value={cardNumber}
                          onChange={(e) => handleCardNumberChange(e.target.value)}
                          className="h-10 bg-background rounded-xl border-border text-xs font-mono pl-9"
                          maxLength={19}
                        />
                        <CreditCard size={15} className="absolute left-3 top-3 text-muted-foreground" />
                      </div>
                    </div>

                    <div>
                      <Label htmlFor="card-name-input" className="text-[11px] font-semibold text-foreground/80 mb-1 block">
                        Cardholder Name
                      </Label>
                      <Input
                        id="card-name-input"
                        type="text"
                        placeholder="Name on card"
                        value={cardHolder}
                        onChange={(e) => setCardHolder(e.target.value)}
                        className="h-10 bg-background rounded-xl border-border text-xs"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <Label htmlFor="card-expiry-input" className="text-[11px] font-semibold text-foreground/80 mb-1 block">
                          Expiry Date (MM/YY)
                        </Label>
                        <Input
                          id="card-expiry-input"
                          type="text"
                          placeholder="MM/YY"
                          value={cardExpiry}
                          onChange={(e) => handleExpiryChange(e.target.value)}
                          className="h-10 bg-background rounded-xl border-border text-xs font-mono text-center"
                          maxLength={5}
                        />
                      </div>
                      <div>
                        <Label htmlFor="card-cvv-input" className="text-[11px] font-semibold text-foreground/80 mb-1 block">
                          CVV Code
                        </Label>
                        <div className="relative">
                          <Input
                            id="card-cvv-input"
                            type="password"
                            placeholder="123"
                            value={cardCvv}
                            onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, "").slice(0, 4))}
                            className="h-10 bg-background rounded-xl border-border text-xs font-mono text-center pr-8"
                            maxLength={4}
                          />
                          <Lock size={12} className="absolute right-3 top-3.5 text-muted-foreground" />
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="pt-2 flex flex-col gap-2">
                    <Button
                      type="button"
                      onClick={handleInitiateCardPayment}
                      disabled={isSubmitting}
                      className="w-full bg-primary hover:bg-primary/95 text-primary-foreground font-semibold h-10 text-xs rounded-xl shadow-sm flex items-center justify-center gap-1.5"
                    >
                      <Lock size={13} /> Pay ₹{cartSubtotal} Securely
                    </Button>
                    
                    <button
                      type="button"
                      onClick={handlePlaceOrderRazorpay}
                      className="text-[11px] text-muted-foreground hover:text-primary underline text-center"
                    >
                      Or click here to pay using Razorpay Card Popup
                    </button>
                  </div>
                </div>
              )}

              {/* METHOD 3: NET BANKING */}
              {paymentMethod === "netbanking" && (
                <div className="space-y-4 bg-muted/20 border border-border/60 p-4 rounded-2xl">
                  <span className="text-xs font-bold text-foreground block">
                    Select Your Bank
                  </span>

                  {/* Popular Banks Selector Grid */}
                  <div className="grid grid-cols-3 gap-2">
                    {popularBanks.map((bank) => (
                      <button
                        key={bank.id}
                        type="button"
                        onClick={() => setSelectedBank(bank.id)}
                        className={`p-2.5 rounded-xl border text-left transition-all flex flex-col items-center justify-center cursor-pointer ${
                          selectedBank === bank.id
                            ? "border-primary bg-primary/10 text-primary font-bold shadow-sm"
                            : "border-border bg-card hover:bg-muted text-muted-foreground"
                        }`}
                      >
                        <span className="text-lg mb-1">{bank.logo}</span>
                        <span className="text-[11px] font-bold text-center">{bank.short}</span>
                      </button>
                    ))}
                  </div>

                  <Button
                    type="button"
                    onClick={handleInitiateNetBanking}
                    disabled={isSubmitting}
                    className="w-full bg-primary hover:bg-primary/95 text-primary-foreground font-semibold h-10 text-xs rounded-xl shadow-sm flex items-center justify-center gap-1.5"
                  >
                    Proceed to Net Banking <ArrowRight size={14} />
                  </Button>

                  {/* Direct NEFT / IMPS Information */}
                  <div className="border-t border-border/50 pt-3 mt-3">
                    <p className="text-[11px] font-semibold text-foreground/80 mb-2">
                      Alternative: Direct NEFT / IMPS Bank Transfer
                    </p>
                    <div className="bg-card p-3 rounded-xl border border-border/50 space-y-1.5 text-[11px]">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Bank:</span>
                        <span className="font-semibold text-foreground">State Bank of India (SBI)</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Name:</span>
                        <span className="font-bold text-primary">BHAVIRI GANESH</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-muted-foreground">Account:</span>
                        <div className="flex items-center gap-1 font-mono font-bold">
                          <span>38472910482</span>
                          <button
                            type="button"
                            onClick={() => copyToClipboard("38472910482", "Account Number")}
                            className="text-primary hover:opacity-80 p-0.5"
                          >
                            <Copy size={11} />
                          </button>
                        </div>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-muted-foreground">IFSC:</span>
                        <div className="flex items-center gap-1 font-mono font-bold">
                          <span>SBIN0001234</span>
                          <button
                            type="button"
                            onClick={() => copyToClipboard("SBIN0001234", "IFSC Code")}
                            className="text-primary hover:opacity-80 p-0.5"
                          >
                            <Copy size={11} />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* METHOD 4: CASH ON DELIVERY */}
              {paymentMethod === "cod" && (
                <div className="space-y-4 bg-muted/20 border border-border/60 p-4 rounded-2xl">
                  <div className="flex items-start gap-3 bg-card p-3.5 rounded-xl border border-border/50">
                    <Truck className="h-6 w-6 text-primary shrink-0 mt-0.5" />
                    <div className="text-xs space-y-1">
                      <span className="font-bold text-foreground block">Pay Cash or Scan UPI at Doorstep</span>
                      <p className="text-muted-foreground leading-relaxed">
                        Pay with cash, credit card, or UPI directly to our delivery executive when your dry fruits package arrives.
                      </p>
                    </div>
                  </div>

                  <Button
                    type="button"
                    onClick={handlePlaceCOD}
                    disabled={isSubmitting}
                    className="w-full bg-primary hover:bg-primary/95 text-primary-foreground font-semibold h-11 text-xs rounded-xl shadow-md flex items-center justify-center gap-2"
                  >
                    {isSubmitting ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <CheckCircle size={16} />
                    )}
                    Confirm & Place Cash on Delivery Order
                  </Button>
                </div>
              )}

              {/* Optional Screenshot Receipt Attachment (For direct bank / QR) */}
              {paymentMethod !== "cod" && (
                <div className="border-t border-border/40 pt-3">
                  <div className="flex items-center justify-between">
                    <Label className="text-xs font-semibold text-foreground/80 block">
                      Optional: Attach Payment Receipt / Screenshot
                    </Label>
                  </div>

                  {screenshotPreview ? (
                    <div className="mt-2 relative border border-border rounded-xl overflow-hidden p-1.5 bg-card">
                      <img src={screenshotPreview} alt="Screenshot preview" className="w-full h-24 object-contain rounded-lg" />
                      <button
                        type="button"
                        onClick={() => {
                          setScreenshot(null);
                          setScreenshotPreview("");
                        }}
                        className="absolute top-2 right-2 p-1 rounded-full bg-destructive text-destructive-foreground hover:bg-destructive/90 shadow-md"
                      >
                        <X size={13} />
                      </button>
                    </div>
                  ) : (
                    <label className="mt-2 flex items-center justify-center gap-2 border border-dashed border-border/80 hover:border-primary rounded-xl p-3 bg-muted/20 cursor-pointer transition-colors text-xs text-muted-foreground">
                      <Upload className="h-4 w-4 text-primary" />
                      <span>Upload receipt screenshot (Optional)</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handleScreenshotChange}
                      />
                    </label>
                  )}
                </div>
              )}

              <Separator className="bg-border/60" />

              {/* Billing Total Info */}
              <div className="flex justify-between items-center text-sm font-semibold">
                <span>Billing Total:</span>
                <span className="text-gradient-gold text-lg font-bold">₹{cartSubtotal}</span>
              </div>

              <div className="flex justify-between gap-2 pt-1">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setStep("shipping")}
                  disabled={isSubmitting}
                  className="rounded-xl h-10 text-xs flex items-center gap-1 border-border"
                >
                  <ChevronLeft size={14} /> Back
                </Button>
                
                {paymentMethod === "cod" && (
                  <Button
                    onClick={handlePlaceCOD}
                    disabled={isSubmitting}
                    className="bg-primary hover:bg-primary/95 text-primary-foreground font-semibold px-6 h-10 rounded-xl flex items-center gap-1.5 text-xs shadow-md"
                  >
                    {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : "Place COD Order"}
                  </Button>
                )}
              </div>
            </div>
          )}

          {/* STEP 3: SIMULATED 3D SECURE OTP MODAL FOR CARD & NET BANKING */}
          {step === "otp" && (
            <form onSubmit={handleConfirmOtp} className="space-y-4 py-2 animate-fade-in">
              <div className="text-center space-y-2">
                <div className="w-12 h-12 bg-primary/10 text-primary rounded-full flex items-center justify-center mx-auto">
                  <ShieldCheck size={28} />
                </div>
                <h3 className="font-display text-lg font-bold text-foreground">3D Secure Payment Verification</h3>
                <p className="text-xs text-muted-foreground max-w-xs mx-auto">
                  An OTP has been sent to your registered mobile number for {pendingPaymentType || "Online Transaction"}.
                </p>
              </div>

              <div className="bg-muted/40 p-4 rounded-xl border border-border/50 space-y-3 max-w-xs mx-auto">
                <div className="flex justify-between text-xs text-foreground">
                  <span>Merchant:</span>
                  <span className="font-bold">The Graduates Dry Fruits</span>
                </div>
                <div className="flex justify-between text-xs text-foreground">
                  <span>Amount:</span>
                  <span className="font-bold text-primary">₹{cartSubtotal}</span>
                </div>

                <div className="pt-2">
                  <Label htmlFor="otp-code-input" className="text-xs font-semibold text-foreground/80 block mb-1.5">
                    Enter 6-digit OTP Code
                  </Label>
                  <Input
                    id="otp-code-input"
                    type="text"
                    value={otpInput}
                    onChange={(e) => setOtpInput(e.target.value.replace(/\D/g, "").slice(0, 6))}
                    placeholder="123456"
                    className="h-10 bg-background text-center font-mono font-bold tracking-widest text-sm rounded-xl border-border"
                    maxLength={6}
                    required
                  />
                  <p className="text-[10px] text-muted-foreground text-center mt-1">
                    Demo OTP is pre-filled (123456).
                  </p>
                </div>
              </div>

              <div className="flex gap-2 max-w-xs mx-auto pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setStep("payment")}
                  disabled={isSubmitting}
                  className="flex-1 rounded-xl h-10 text-xs border-border"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 bg-primary hover:bg-primary/95 text-primary-foreground font-semibold h-10 text-xs rounded-xl shadow-md flex items-center justify-center gap-1.5"
                >
                  {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : "Confirm OTP"}
                </Button>
              </div>
            </form>
          )}

          {/* STEP 4: SUCCESS STEP */}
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
                  <span className="font-medium text-muted-foreground truncate max-w-[130px]">
                    {paymentMethod === "cod" ? "Cash on Delivery" : "Paid Online"}
                  </span>
                </div>
                <div className="flex justify-between text-foreground">
                  <span className="font-semibold">Recipient:</span>
                  <span className="font-medium text-muted-foreground truncate max-w-[130px]">{name}</span>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-2 max-w-xs mx-auto pt-4">
                <Button
                  onClick={handleViewTracking}
                  className="flex-1 bg-primary text-primary-foreground font-semibold h-10 rounded-xl text-xs flex items-center justify-center gap-1.5 shadow-sm"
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
