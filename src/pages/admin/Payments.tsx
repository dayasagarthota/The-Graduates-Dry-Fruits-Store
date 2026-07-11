import React, { useState, useEffect } from "react";
import { getAdminPayments, triggerPaymentRefund, AdminPayment } from "@/services/adminApi";
import { Search, Landmark, RefreshCcw, DollarSign, Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export const Payments: React.FC = () => {
  const [payments, setPayments] = useState<AdminPayment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [methodFilter, setMethodFilter] = useState("");

  const loadPayments = async () => {
    setIsLoading(true);
    try {
      const data = await getAdminPayments();
      setPayments(data);
    } catch (err) {
      toast.error("Failed to load payments logs");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadPayments();
  }, []);

  const handleRefund = async (payId: string) => {
    if (window.confirm(`Initiate complete refund for transaction ${payId}?`)) {
      try {
        await triggerPaymentRefund(payId);
        // Update payment status locally
        setPayments((prev) =>
          prev.map((p) => (p.id === payId ? { ...p, paymentStatus: "Refunded" } : p))
        );
      } catch (err) {
        toast.error("Refund transaction failed");
      }
    }
  };

  const filtered = payments.filter((p) => {
    const matchesSearch =
      p.id.toLowerCase().includes(search.toLowerCase()) ||
      p.customerName.toLowerCase().includes(search.toLowerCase()) ||
      p.orderId.toLowerCase().includes(search.toLowerCase());
    const matchesMethod = methodFilter === "" || p.paymentMethod === methodFilter;
    return matchesSearch && matchesMethod;
  });

  return (
    <div className="space-y-6 font-body">
      
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-800">Payment Management</h1>
          <p className="text-xs text-slate-400">Review payment details, audit transaction states, and execute refunds</p>
        </div>
        <Button
          onClick={loadPayments}
          variant="outline"
          className="border-slate-200 text-xs rounded-xl h-10 flex items-center gap-1.5"
        >
          <RefreshCcw size={14} /> Refresh Transactions
        </Button>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row gap-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
        
        {/* Search */}
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <Input
            placeholder="Search by Payment ID, Order ID, or customer..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 h-10 border-slate-200 focus-visible:ring-emerald-600 rounded-xl"
          />
        </div>

        {/* Method Dropdown */}
        <div className="w-full sm:w-48">
          <select
            value={methodFilter}
            onChange={(e) => setMethodFilter(e.target.value)}
            className="w-full h-10 px-3 bg-white border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-emerald-600 font-semibold text-slate-600"
          >
            <option value="">All Payment Types</option>
            <option value="UPI">UPI</option>
            <option value="Razorpay">Razorpay</option>
            <option value="Credit Card">Credit Card</option>
            <option value="Debit Card">Debit Card</option>
            <option value="Net Banking">Net Banking</option>
            <option value="Cash on Delivery">Cash on Delivery</option>
          </select>
        </div>

      </div>

      {/* Payments Table */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
        {isLoading ? (
          <div className="p-16 text-center text-slate-400 flex flex-col items-center gap-2">
            <Loader2 className="h-7 w-7 animate-spin text-emerald-700" />
            <span>Fetching payment transactions...</span>
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-16 text-center text-slate-400">
            No transactions found matching filters.
          </div>
        ) : (
          <div className="overflow-x-auto text-xs">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/50 text-slate-500 font-semibold">
                  <th className="p-4">Payment ID</th>
                  <th className="p-4">Order ID</th>
                  <th className="p-4">Customer</th>
                  <th className="p-4">Amount Paid</th>
                  <th className="p-4">Method Type</th>
                  <th className="p-4">Transaction Date</th>
                  <th className="p-4">Verify Status</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700 font-body">
                {filtered.map((pay) => (
                  <tr key={pay.id} className="hover:bg-slate-50/30 transition-colors">
                    <td className="p-4 font-mono font-bold text-slate-800">{pay.id}</td>
                    <td className="p-4 font-mono font-bold text-emerald-700">{pay.orderId}</td>
                    <td className="p-4 font-bold text-slate-700">{pay.customerName}</td>
                    <td className="p-4 font-bold text-slate-900">₹{pay.amount}</td>
                    <td className="p-4 font-semibold text-slate-500">{pay.paymentMethod}</td>
                    <td className="p-4 text-slate-400">{pay.paymentDate}</td>
                    <td className="p-4">
                      <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase ${
                        pay.paymentStatus === "Success"
                          ? "bg-emerald-50 text-emerald-700"
                          : pay.paymentStatus === "Refunded"
                            ? "bg-blue-50 text-blue-700"
                            : "bg-amber-50 text-amber-700"
                      }`}>
                        {pay.paymentStatus}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      {pay.paymentStatus === "Success" && (
                        <button
                          onClick={() => handleRefund(pay.id)}
                          className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors ml-auto"
                        >
                          <DollarSign size={13} /> Trigger Refund
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

    </div>
  );
};
export default Payments;
