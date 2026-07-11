import React, { useState, useEffect } from "react";
import { getAdminCustomers, toggleCustomerBlockStatus, AdminCustomer } from "@/services/adminApi";
import { Search, ShieldAlert, Ban, UserCheck, Trash2, Eye, X, Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export const Customers: React.FC = () => {
  const [customers, setCustomers] = useState<AdminCustomer[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState("");

  // Customer view modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState<AdminCustomer | null>(null);

  const loadCustomers = async () => {
    setIsLoading(true);
    try {
      const data = await getAdminCustomers();
      setCustomers(data);
    } catch (err) {
      toast.error("Failed to load customer list");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadCustomers();
  }, []);

  const handleToggleBlock = async (cust: AdminCustomer) => {
    const act = cust.status === "Active" ? "BLOCK" : "UNBLOCK";
    if (window.confirm(`Are you sure you want to ${act} customer "${cust.name}"?`)) {
      try {
        const success = await toggleCustomerBlockStatus(cust.id);
        if (success) {
          if (selectedCustomer?.id === cust.id) {
            setSelectedCustomer({ ...cust, status: cust.status === "Active" ? "Blocked" : "Active" });
          }
          await loadCustomers();
        }
      } catch (err) {
        toast.error("Failed to toggle block status");
      }
    }
  };

  const handleDelete = (id: string) => {
    if (window.confirm("Delete this customer profile permanently from database?")) {
      const filtered = customers.filter(c => c.id !== id);
      setCustomers(filtered);
      localStorage.setItem("admin_customers_list", JSON.stringify(filtered));
      setIsModalOpen(false);
      toast.success("Customer profile deleted successfully");
    }
  };

  const filtered = customers.filter((c) =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.email.toLowerCase().includes(search.toLowerCase()) ||
    c.mobile.includes(search)
  );

  return (
    <div className="space-y-6 font-body">
      
      {/* Page Header */}
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-800">Customer Profiles</h1>
        <p className="text-xs text-slate-400">View registration dates, purchase logs, and customer transaction totals</p>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <Input
            placeholder="Search by customer name, email, or phone number..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 h-10 border-slate-200 focus-visible:ring-emerald-600 rounded-xl"
          />
        </div>
      </div>

      {/* Customers Table */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
        {isLoading ? (
          <div className="p-16 text-center text-slate-400 flex flex-col items-center gap-2">
            <Loader2 className="h-7 w-7 animate-spin text-emerald-700" />
            <span>Fetching customer records...</span>
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-16 text-center text-slate-400">
            No customers found matching search query.
          </div>
        ) : (
          <div className="overflow-x-auto text-xs">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/50 text-slate-500 font-semibold">
                  <th className="p-4">Customer</th>
                  <th className="p-4">Phone</th>
                  <th className="p-4">Address</th>
                  <th className="p-4">Total Orders</th>
                  <th className="p-4">Total Spending</th>
                  <th className="p-4">Date Joined</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700 font-body">
                {filtered.map((cust) => (
                  <tr key={cust.id} className="hover:bg-slate-50/30 transition-colors">
                    <td className="p-4">
                      <span className="font-bold text-slate-800 block text-[13px]">{cust.name}</span>
                      <span className="text-[10px] text-slate-400 block mt-0.5">{cust.email}</span>
                    </td>
                    <td className="p-4 font-mono font-medium text-slate-500">{cust.mobile}</td>
                    <td className="p-4 max-w-[150px] truncate text-slate-500">{cust.address}</td>
                    <td className="p-4 font-bold text-slate-700">{cust.totalOrders} checkouts</td>
                    <td className="p-4 font-bold text-slate-900">₹{cust.totalSpending}</td>
                    <td className="p-4 text-slate-400">{cust.registrationDate}</td>
                    <td className="p-4">
                      <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase ${
                        cust.status === "Active" ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-600"
                      }`}>
                        {cust.status}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      <button
                        onClick={() => {
                          setSelectedCustomer(cust);
                          setIsModalOpen(true);
                        }}
                        className="p-1.5 text-emerald-700 hover:bg-emerald-50 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors ml-auto"
                      >
                        <Eye size={13} /> Profile
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Customer profile modal */}
      {isModalOpen && selectedCustomer && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in font-body">
          <div className="bg-white border border-slate-200 shadow-2xl rounded-2xl w-full max-w-sm overflow-hidden">
            <div className="h-14 border-b border-slate-100 px-6 flex justify-between items-center bg-slate-50">
              <span className="font-display font-bold text-slate-800 text-sm">
                Customer Card - {selectedCustomer.id}
              </span>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:bg-slate-150 hover:text-slate-700"
              >
                <X size={16} />
              </button>
            </div>

            <div className="p-6 space-y-4 text-xs text-slate-700">
              <div className="flex gap-4">
                <div className="w-14 h-14 rounded-full bg-slate-100 border flex items-center justify-center font-bold text-slate-600 text-lg">
                  {selectedCustomer.name.split(" ").map(n => n[0]).join("")}
                </div>
                <div className="space-y-1">
                  <h4 className="font-display text-sm font-bold text-slate-800">{selectedCustomer.name}</h4>
                  <div>Email: <span className="font-semibold text-slate-800">{selectedCustomer.email}</span></div>
                  <div>Phone: <span className="font-semibold text-slate-800">{selectedCustomer.mobile}</span></div>
                </div>
              </div>

              <div className="border-t border-slate-100 pt-3.5 space-y-2">
                <span className="font-bold text-slate-800 block">Registration Information</span>
                <div className="grid grid-cols-2 gap-2 text-slate-500">
                  <div>Registered on: <span className="text-slate-800 font-bold">{selectedCustomer.registrationDate}</span></div>
                  <div>Spending Total: <span className="text-emerald-700 font-extrabold">₹{selectedCustomer.totalSpending}</span></div>
                  <div>Purchase Volume: <span className="text-slate-800 font-bold">{selectedCustomer.totalOrders} checkouts</span></div>
                  <div>Status: <span className="font-bold">{selectedCustomer.status}</span></div>
                </div>
              </div>

              <div className="border-t border-slate-100 pt-3.5 space-y-1.5">
                <span className="font-bold text-slate-800 block">Saved Address</span>
                <p className="text-slate-500 leading-normal">{selectedCustomer.address}</p>
              </div>

              {/* Action buttons */}
              <div className="flex gap-2 pt-4 border-t border-slate-100">
                <Button
                  onClick={() => handleToggleBlock(selectedCustomer)}
                  className={`flex-1 font-semibold h-10 rounded-xl text-xs flex items-center justify-center gap-1.5 ${
                    selectedCustomer.status === "Active"
                      ? "bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200"
                      : "bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200"
                  }`}
                >
                  {selectedCustomer.status === "Active" ? (
                    <>
                      <Ban size={14} /> Block Account
                    </>
                  ) : (
                    <>
                      <UserCheck size={14} /> Reactivate Profile
                    </>
                  )}
                </Button>
                <Button
                  onClick={() => handleDelete(selectedCustomer.id)}
                  variant="ghost"
                  className="text-slate-400 hover:bg-rose-50 hover:text-rose-600 rounded-xl h-10 text-xs shrink-0"
                >
                  <Trash2 size={15} />
                </Button>
              </div>

            </div>
          </div>
        </div>
      )}

    </div>
  );
};
export default Customers;
