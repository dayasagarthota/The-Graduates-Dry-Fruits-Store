import React, { useState } from "react";
import { Settings as SettingsIcon, Save, Store, Truck, ShieldCheck, Mail } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export const Settings: React.FC = () => {
  const [storeName, setStoreName] = useState("The Graduates Dry Fruits Store");
  const [phone, setPhone] = useState("+91 8500293145");
  const [email, setEmail] = useState("info@thegraduates.in");
  const [gstin, setGstin] = useState("37AAAAA1111A1Z1");
  const [address, setAddress] = useState("MVP Colony, Sector 4, Visakhapatnam, AP - 530017");

  // Shipping
  const [shippingFee, setShippingFee] = useState(0);
  const [minFreeShipping, setMinFreeShipping] = useState(299);
  const [deliveryDays, setDeliveryDays] = useState("2-4 business days");

  // Settings tabs
  const [activeTab, setActiveTab] = useState<"store" | "shipping" | "policy">("store");
  const [isSaving, setIsSaving] = useState(false);

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    await new Promise((resolve) => setTimeout(resolve, 800));
    setIsSaving(false);
    toast.success("Store configurations updated successfully!");
  };

  return (
    <div className="space-y-6 font-body">
      
      {/* Page Header */}
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-800">Store Settings</h1>
        <p className="text-xs text-slate-400">Configure corporate identity, delivery pricing, and customer terms</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start font-body">
        
        {/* Navigation list */}
        <div className="bg-white border rounded-2xl p-4 shadow-sm space-y-1 text-xs font-semibold">
          <button
            onClick={() => setActiveTab("store")}
            className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl transition-all ${
              activeTab === "store"
                ? "bg-emerald-50 text-emerald-700 font-bold"
                : "text-slate-500 hover:bg-slate-50 hover:text-slate-800"
            }`}
          >
            <Store size={15} /> Store Details
          </button>
          <button
            onClick={() => setActiveTab("shipping")}
            className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl transition-all ${
              activeTab === "shipping"
                ? "bg-emerald-50 text-emerald-700 font-bold"
                : "text-slate-500 hover:bg-slate-50 hover:text-slate-800"
            }`}
          >
            <Truck size={15} /> Shipping & Deliveries
          </button>
          <button
            onClick={() => setActiveTab("policy")}
            className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl transition-all ${
              activeTab === "policy"
                ? "bg-emerald-50 text-emerald-700 font-bold"
                : "text-slate-500 hover:bg-slate-50 hover:text-slate-800"
            }`}
          >
            <ShieldCheck size={15} /> Terms & Policies
          </button>
        </div>

        {/* Configurations pane */}
        <div className="lg:col-span-3 bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
          <form onSubmit={handleSaveSettings} className="space-y-5 text-xs">
            
            {activeTab === "store" && (
              <div className="space-y-4">
                <h3 className="font-display text-sm font-bold text-slate-800 pb-2 border-b">Store Details</h3>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5 col-span-2 sm:col-span-1">
                    <Label htmlFor="s-name" className="text-xs font-semibold text-slate-600">Company Name *</Label>
                    <Input
                      id="s-name"
                      value={storeName}
                      onChange={(e) => setStoreName(e.target.value)}
                      className="h-10 border-slate-200 focus-visible:ring-emerald-600 rounded-lg"
                      required
                    />
                  </div>
                  <div className="space-y-1.5 col-span-2 sm:col-span-1">
                    <Label htmlFor="s-gst" className="text-xs font-semibold text-slate-600">GSTIN Registration</Label>
                    <Input
                      id="s-gst"
                      placeholder="e.g. 37AAAAA1111A1Z1"
                      value={gstin}
                      onChange={(e) => setGstin(e.target.value)}
                      className="h-10 border-slate-200 focus-visible:ring-emerald-600 rounded-lg font-mono"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5 col-span-2 sm:col-span-1">
                    <Label htmlFor="s-phone" className="text-xs font-semibold text-slate-600">Helpdesk Phone *</Label>
                    <Input
                      id="s-phone"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="h-10 border-slate-200 focus-visible:ring-emerald-600 rounded-lg"
                      required
                    />
                  </div>
                  <div className="space-y-1.5 col-span-2 sm:col-span-1">
                    <Label htmlFor="s-mail" className="text-xs font-semibold text-slate-600">Customer Support Email *</Label>
                    <Input
                      id="s-mail"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="h-10 border-slate-200 focus-visible:ring-emerald-600 rounded-lg"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="s-addr" className="text-xs font-semibold text-slate-600">Official Store Address</Label>
                  <textarea
                    id="s-addr"
                    rows={3}
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="w-full border border-slate-200 rounded-lg p-3 text-xs focus:outline-none focus:border-emerald-600"
                    required
                  />
                </div>
              </div>
            )}

            {activeTab === "shipping" && (
              <div className="space-y-4">
                <h3 className="font-display text-sm font-bold text-slate-800 pb-2 border-b">Shipping Policy</h3>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5 col-span-2 sm:col-span-1">
                    <Label htmlFor="sh-fee" className="text-xs font-semibold text-slate-600">Base Shipping Charge (₹)</Label>
                    <Input
                      id="sh-fee"
                      type="number"
                      value={shippingFee}
                      onChange={(e) => setShippingFee(Number(e.target.value))}
                      className="h-10 border-slate-200 focus-visible:ring-emerald-600 rounded-lg"
                      required
                    />
                  </div>
                  <div className="space-y-1.5 col-span-2 sm:col-span-1">
                    <Label htmlFor="sh-min" className="text-xs font-semibold text-slate-600">Free Shipping Minimum Threshold (₹)</Label>
                    <Input
                      id="sh-min"
                      type="number"
                      value={minFreeShipping}
                      onChange={(e) => setMinFreeShipping(Number(e.target.value))}
                      className="h-10 border-slate-200 focus-visible:ring-emerald-600 rounded-lg"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="sh-days" className="text-xs font-semibold text-slate-600">Estimated Delivery Timeframe</Label>
                  <Input
                    id="sh-days"
                    placeholder="e.g. 2-4 business days"
                    value={deliveryDays}
                    onChange={(e) => setDeliveryDays(e.target.value)}
                    className="h-10 border-slate-200 focus-visible:ring-emerald-600 rounded-lg"
                    required
                  />
                </div>
              </div>
            )}

            {activeTab === "policy" && (
              <div className="space-y-4">
                <h3 className="font-display text-sm font-bold text-slate-800 pb-2 border-b">Corporate Policies</h3>
                
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-slate-600 block">Return & Refund Policy Summary</Label>
                  <textarea
                    rows={3}
                    defaultValue="Returns accepted within 7 days of delivery only if product packaging is unopened or items are damaged in transit. Refunds are processed to the source account within 5-7 business days."
                    className="w-full border border-slate-200 rounded-lg p-3 text-xs focus:outline-none focus:border-emerald-600 text-slate-500"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-slate-600 block">Privacy policy snippet</Label>
                  <textarea
                    rows={3}
                    defaultValue="We values our customers' privacy. We secure all personal profile information using encryption. We never share customer contact details with third-party tracking networks."
                    className="w-full border border-slate-200 rounded-lg p-3 text-xs focus:outline-none focus:border-emerald-600 text-slate-500"
                  />
                </div>
              </div>
            )}

            <div className="flex justify-end pt-4 border-t border-slate-100">
              <Button
                type="submit"
                disabled={isSaving}
                className="bg-emerald-700 hover:bg-emerald-800 text-white font-semibold rounded-xl h-10 px-5 text-xs shadow-md flex items-center gap-1.5"
              >
                <Save size={14} /> Save Configurations
              </Button>
            </div>

          </form>
        </div>

      </div>

    </div>
  );
};
export default Settings;
