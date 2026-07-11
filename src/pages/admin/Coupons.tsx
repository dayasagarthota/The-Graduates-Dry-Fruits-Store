import React, { useState, useEffect } from "react";
import { getAdminCoupons, addAdminCoupon, deleteAdminCoupon, AdminCoupon } from "@/services/adminApi";
import { Plus, Trash2, X, Ticket, HelpCircle, Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export const Coupons: React.FC = () => {
  const [coupons, setCoupons] = useState<AdminCoupon[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Form State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [code, setCode] = useState("");
  const [discountType, setDiscountType] = useState<"Percentage" | "Fixed">("Percentage");
  const [discountValue, setDiscountValue] = useState(10);
  const [minimumPurchase, setMinimumPurchase] = useState(300);
  const [expiryDate, setExpiryDate] = useState("2026-12-31");
  const [usageLimit, setUsageLimit] = useState(500);

  const loadCoupons = async () => {
    setIsLoading(true);
    try {
      const data = await getAdminCoupons();
      setCoupons(data);
    } catch (err) {
      toast.error("Failed to load discount coupons list");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadCoupons();
  }, []);

  const openAddModal = () => {
    setCode("");
    setDiscountType("Percentage");
    setDiscountValue(10);
    setMinimumPurchase(300);
    setExpiryDate("2026-12-31");
    setUsageLimit(500);
    setIsModalOpen(true);
  };

  const handleDelete = async (code: string) => {
    if (window.confirm(`Deactivate discount coupon "${code}"?`)) {
      try {
        await deleteAdminCoupon(code);
        await loadCoupons();
      } catch (err) {
        toast.error("Deactivation failed");
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim() || !discountValue) return;

    const payload: AdminCoupon = {
      code: code.trim().toUpperCase(),
      discountType,
      discountValue: Number(discountValue),
      minimumPurchase: Number(minimumPurchase),
      expiryDate,
      usageLimit: Number(usageLimit),
      usedCount: 0,
      status: "Active",
    };

    try {
      await addAdminCoupon(payload);
      setIsModalOpen(false);
      await loadCoupons();
    } catch (err) {
      toast.error("Failed to create coupon code");
    }
  };

  return (
    <div className="space-y-6 font-body">
      
      {/* Page Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-800">Coupons & Offers</h1>
          <p className="text-xs text-slate-400">Configure coupon codes, cart minimums, and discount thresholds</p>
        </div>
        <Button
          onClick={openAddModal}
          className="bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs flex items-center gap-1.5 shadow-md"
        >
          <Plus size={16} /> Create Coupon
        </Button>
      </div>

      {/* Coupons grid cards */}
      {isLoading ? (
        <div className="p-16 text-center text-slate-400 flex flex-col items-center gap-2">
          <Loader2 className="h-7 w-7 animate-spin text-emerald-700" />
          <span>Fetching coupon campaigns...</span>
        </div>
      ) : coupons.length === 0 ? (
        <div className="p-16 text-center text-slate-400 bg-white rounded-2xl border">
          No promotional coupons active. Create one to get started!
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
          {coupons.map((coupon) => (
            <div
              key={coupon.code}
              className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4 hover:shadow-md transition-shadow relative overflow-hidden flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex justify-between items-start">
                  <div className="flex items-center gap-2">
                    <Ticket className="h-5 w-5 text-emerald-700" />
                    <span className="font-mono text-sm font-bold text-slate-800 tracking-wider">
                      {coupon.code}
                    </span>
                  </div>
                  <span className={`px-2 py-0.5 rounded-full text-[8px] font-black uppercase ${
                    coupon.status === "Active" ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-500"
                  }`}>
                    {coupon.status}
                  </span>
                </div>

                <div className="space-y-1.5 text-xs text-slate-500 font-medium">
                  <div>
                    Type: <span className="text-slate-800 font-bold">{coupon.discountType}</span>
                  </div>
                  <div>
                    Value:{" "}
                    <span className="text-slate-800 font-bold text-emerald-700">
                      {coupon.discountType === "Percentage" ? `${coupon.discountValue}% Off` : `₹${coupon.discountValue} Off`}
                    </span>
                  </div>
                  <div>
                    Min Purchase: <span className="text-slate-800 font-bold">₹{coupon.minimumPurchase}</span>
                  </div>
                  <div>
                    Limit: <span className="text-slate-800 font-bold">{coupon.usedCount} / {coupon.usageLimit} claims</span>
                  </div>
                  <div>
                    Expiry: <span className="text-slate-800 font-bold">{coupon.expiryDate}</span>
                  </div>
                </div>
              </div>

              <div className="pt-3.5 border-t border-slate-50 flex justify-end">
                <button
                  onClick={() => handleDelete(coupon.code)}
                  className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg text-xs font-semibold flex items-center gap-1 transition-colors"
                >
                  <Trash2 size={13} /> Deactivate
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Coupon Modal Dialog */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in font-body">
          <div className="bg-white border border-slate-200 shadow-2xl rounded-2xl w-full max-w-sm overflow-hidden font-body">
            <div className="h-14 border-b border-slate-100 px-6 flex justify-between items-center bg-slate-50">
              <span className="font-display font-bold text-slate-800 text-sm">
                Create Coupon Code
              </span>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:bg-slate-150 hover:text-slate-700"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs">
              <div className="space-y-1.5">
                <Label htmlFor="c-code" className="text-xs font-semibold text-slate-600">Promo Code *</Label>
                <Input
                  id="c-code"
                  placeholder="e.g. FESTIVAL20"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  className="h-10 border-slate-200 focus-visible:ring-emerald-600 rounded-lg font-mono tracking-wider font-bold"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="c-type" className="text-xs font-semibold text-slate-600">Discount Type *</Label>
                  <select
                    id="c-type"
                    value={discountType}
                    onChange={(e) => setDiscountType(e.target.value as "Percentage" | "Fixed")}
                    className="w-full h-10 px-3 bg-white border border-slate-200 rounded-lg text-xs focus:outline-none focus:border-emerald-600 font-semibold"
                  >
                    <option value="Percentage">Percentage (%)</option>
                    <option value="Fixed">Fixed Amount (₹)</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="c-value" className="text-xs font-semibold text-slate-600">Discount Value *</Label>
                  <Input
                    id="c-value"
                    type="number"
                    value={discountValue}
                    onChange={(e) => setDiscountValue(Math.max(1, Number(e.target.value)))}
                    className="h-10 border-slate-200 focus-visible:ring-emerald-600 rounded-lg"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="c-min" className="text-xs font-semibold text-slate-600">Min Order Total (₹)</Label>
                  <Input
                    id="c-min"
                    type="number"
                    value={minimumPurchase}
                    onChange={(e) => setMinimumPurchase(Math.max(0, Number(e.target.value)))}
                    className="h-10 border-slate-200 focus-visible:ring-emerald-600 rounded-lg"
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="c-limit" className="text-xs font-semibold text-slate-600">Usage Claims Limit</Label>
                  <Input
                    id="c-limit"
                    type="number"
                    value={usageLimit}
                    onChange={(e) => setUsageLimit(Math.max(1, Number(e.target.value)))}
                    className="h-10 border-slate-200 focus-visible:ring-emerald-600 rounded-lg"
                    required
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="c-expiry" className="text-xs font-semibold text-slate-600">Expiry Date</Label>
                <Input
                  id="c-expiry"
                  type="date"
                  value={expiryDate}
                  onChange={(e) => setExpiryDate(e.target.value)}
                  className="h-10 border-slate-200 focus-visible:ring-emerald-600 rounded-lg"
                  required
                />
              </div>

              <div className="flex justify-end gap-2 pt-4 border-t border-slate-100">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => setIsModalOpen(false)}
                  className="rounded-xl h-10 text-xs"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  className="bg-emerald-700 hover:bg-emerald-800 text-white font-semibold rounded-xl h-10 px-5 text-xs shadow-md"
                >
                  Save Campaign
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
export default Coupons;
