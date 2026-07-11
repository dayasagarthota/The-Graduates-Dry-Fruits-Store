import React, { useState, useEffect } from "react";
import { getAdminOrders, updateOrderStatus, AdminOrder } from "@/services/adminApi";
import { Search, Eye, RefreshCw, Printer, AlertTriangle, X, Loader2, Landmark } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { toast } from "sonner";

export const Orders: React.FC = () => {
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  // Modal Control
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<AdminOrder | null>(null);
  const [statusProgressSelect, setStatusProgressSelect] = useState<AdminOrder["orderStatus"]>("Pending");

  const loadOrders = async () => {
    setIsLoading(true);
    try {
      const data = await getAdminOrders();
      setOrders(data);
    } catch (err) {
      toast.error("Failed to load active orders");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const openViewModal = (order: AdminOrder) => {
    setSelectedOrder(order);
    setStatusProgressSelect(order.orderStatus);
    setIsModalOpen(true);
  };

  const handleStatusUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrder) return;

    try {
      const success = await updateOrderStatus(selectedOrder.id, statusProgressSelect);
      if (success) {
        setIsModalOpen(false);
        await loadOrders();
      } else {
        toast.error("Failed to update status");
      }
    } catch (err) {
      toast.error("Error setting order state");
    }
  };

  const handleCancelOrder = async () => {
    if (!selectedOrder) return;
    if (window.confirm(`Are you sure you want to CANCEL order ${selectedOrder.id}?`)) {
      try {
        const success = await updateOrderStatus(selectedOrder.id, "Cancelled");
        if (success) {
          setIsModalOpen(false);
          await loadOrders();
        }
      } catch (err) {
        toast.error("Failed to cancel order");
      }
    }
  };

  const handlePrintInvoice = () => {
    if (!selectedOrder) return;
    const printContent = document.getElementById("invoice-print-area")?.innerHTML;
    const originalContent = document.body.innerHTML;

    if (printContent) {
      // Direct simple browser window print hook
      const win = window.open("", "_blank");
      win?.document.write(`
        <html>
          <head>
            <title>Invoice - ${selectedOrder.id}</title>
            <link href="https://cdn.jsdelivr.net/npm/tailwindcss@2.2.19/dist/tailwind.min.css" rel="stylesheet">
            <style>body { font-family: sans-serif; padding: 40px; }</style>
          </head>
          <body>
            ${printContent}
            <script>window.print();</script>
          </body>
        </html>
      `);
      win?.document.close();
    }
  };

  const filtered = orders.filter((o) => {
    const matchesSearch =
      o.id.toLowerCase().includes(search.toLowerCase()) ||
      o.customerName.toLowerCase().includes(search.toLowerCase()) ||
      o.mobile.includes(search) ||
      o.products.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === "" || o.orderStatus === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6 font-body">
      
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-800">Order Management</h1>
          <p className="text-xs text-slate-400">Process shipping status, download customer invoices, and audit payments</p>
        </div>
        <Button
          onClick={loadOrders}
          variant="outline"
          className="border-slate-200 text-xs rounded-xl h-10 flex items-center gap-1.5"
        >
          <RefreshCw size={14} /> Refresh List
        </Button>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row gap-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
        
        {/* Search */}
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <Input
            placeholder="Search by Order ID, customer, products, or mobile..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 h-10 border-slate-200 focus-visible:ring-emerald-600 rounded-xl"
          />
        </div>

        {/* Status Dropdown */}
        <div className="w-full sm:w-48">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full h-10 px-3 bg-white border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-emerald-600 font-semibold text-slate-600"
          >
            <option value="">All Statuses</option>
            <option value="Pending">Pending</option>
            <option value="Confirmed">Confirmed</option>
            <option value="Packed">Packed</option>
            <option value="Shipped">Shipped</option>
            <option value="Out for Delivery">Out for Delivery</option>
            <option value="Delivered">Delivered</option>
            <option value="Cancelled">Cancelled</option>
            <option value="Returned">Returned</option>
          </select>
        </div>

      </div>

      {/* Orders Table */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
        {isLoading ? (
          <div className="p-16 text-center text-slate-400 flex flex-col items-center gap-2">
            <Loader2 className="h-7 w-7 animate-spin text-emerald-700" />
            <span>Fetching store orders...</span>
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-16 text-center text-slate-400">
            No orders found matching filters.
          </div>
        ) : (
          <div className="overflow-x-auto text-xs">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/50 text-slate-500 font-semibold">
                  <th className="p-4">Order ID</th>
                  <th className="p-4">Customer</th>
                  <th className="p-4">Products Summary</th>
                  <th className="p-4">Total Amount</th>
                  <th className="p-4">Method</th>
                  <th className="p-4">Payment</th>
                  <th className="p-4">Order Status</th>
                  <th className="p-4">Date</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700 font-body">
                {filtered.map((ord) => (
                  <tr key={ord.id} className="hover:bg-slate-50/30 transition-colors">
                    <td className="p-4 font-mono font-bold text-emerald-700">{ord.id}</td>
                    <td className="p-4">
                      <span className="font-bold text-slate-800 block text-[13px]">{ord.customerName}</span>
                      <span className="text-[10px] text-slate-400 block mt-0.5">{ord.mobile}</span>
                    </td>
                    <td className="p-4 max-w-[200px] truncate font-medium text-slate-600">{ord.products}</td>
                    <td className="p-4 font-bold text-slate-900">₹{ord.totalAmount}</td>
                    <td className="p-4 font-semibold text-slate-500">{ord.paymentMethod}</td>
                    <td className="p-4">
                      <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase ${
                        ord.paymentStatus === "Paid"
                          ? "bg-emerald-50 text-emerald-700"
                          : ord.paymentStatus === "Refunded"
                            ? "bg-blue-50 text-blue-700"
                            : "bg-amber-50 text-amber-700"
                      }`}>
                        {ord.paymentStatus}
                      </span>
                    </td>
                    <td className="p-4">
                      <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase ${
                        ord.orderStatus === "Delivered"
                          ? "bg-emerald-50 text-emerald-700"
                          : ord.orderStatus === "Cancelled" || ord.orderStatus === "Returned"
                            ? "bg-rose-50 text-rose-600"
                            : "bg-blue-50 text-blue-700"
                      }`}>
                        {ord.orderStatus}
                      </span>
                    </td>
                    <td className="p-4 text-slate-400 text-[10px]">{ord.orderDate}</td>
                    <td className="p-4 text-right">
                      <button
                        onClick={() => openViewModal(ord)}
                        className="p-1.5 text-emerald-700 hover:bg-emerald-50 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors ml-auto"
                      >
                        <Eye size={13} /> Process
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Process Order View Modal */}
      {isModalOpen && selectedOrder && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in font-body">
          <div className="bg-white border border-slate-200 shadow-2xl rounded-2xl w-full max-w-xl max-h-[85vh] flex flex-col overflow-hidden">
            <div className="h-14 border-b border-slate-100 px-6 flex justify-between items-center bg-slate-50 flex-shrink-0">
              <span className="font-display font-bold text-slate-800 text-sm">
                Process Order ID - {selectedOrder.id}
              </span>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:bg-slate-150 hover:text-slate-700"
              >
                <X size={16} />
              </button>
            </div>

            <ScrollArea className="flex-1 p-6 space-y-5 text-xs text-slate-700">
              
              {/* Order Status adjustment */}
              <form onSubmit={handleStatusUpdate} className="flex items-end gap-3 pb-4 border-b border-slate-100">
                <div className="space-y-1.5 flex-1">
                  <Label htmlFor="order-status-select" className="text-[11px] font-semibold text-slate-500">
                    Update Ship Status
                  </Label>
                  <select
                    id="order-status-select"
                    value={statusProgressSelect}
                    onChange={(e) => setStatusProgressSelect(e.target.value as AdminOrder["orderStatus"])}
                    className="w-full h-10 px-3 bg-white border border-slate-200 rounded-lg text-xs focus:outline-none focus:border-emerald-600 font-semibold"
                  >
                    <option value="Pending">Pending</option>
                    <option value="Confirmed">Confirmed</option>
                    <option value="Packed">Packed</option>
                    <option value="Shipped">Shipped</option>
                    <option value="Out for Delivery">Out for Delivery</option>
                    <option value="Delivered">Delivered</option>
                    <option value="Cancelled">Cancelled</option>
                    <option value="Returned">Returned</option>
                  </select>
                </div>
                <Button
                  type="submit"
                  className="bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg h-10 text-xs px-4"
                >
                  Set Status
                </Button>
              </form>

              {/* Order details block */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <span className="font-bold text-slate-500 block">Customer Information</span>
                  <div className="font-semibold text-slate-800">{selectedOrder.customerName}</div>
                  <div>Phone: {selectedOrder.mobile}</div>
                  <div>Email: {selectedOrder.customerName.toLowerCase().replace(" ", "")}@example.com</div>
                </div>
                <div className="space-y-1">
                  <span className="font-bold text-slate-500 block">Shipping Address</span>
                  <div className="leading-relaxed">{selectedOrder.address}</div>
                </div>
              </div>

              {/* Items summary */}
              <div className="border-t border-slate-100 pt-4 space-y-2">
                <span className="font-bold text-slate-800 block">Ordered Items</span>
                <div className="p-3 bg-slate-50 border rounded-xl font-medium text-slate-600">
                  {selectedOrder.products}
                </div>
                <div className="flex justify-between items-center text-sm font-bold text-slate-800 pt-1">
                  <span>Grand Total:</span>
                  <span className="text-emerald-700">₹{selectedOrder.totalAmount}</span>
                </div>
              </div>

              {/* Payment Proof verification screenshot */}
              {selectedOrder.paymentProof && (
                <div className="border-t border-slate-100 pt-4 space-y-2">
                  <span className="font-bold text-slate-800 block">Uploaded Payment Screenshot</span>
                  <div className="relative border rounded-xl overflow-hidden p-1 bg-slate-50 text-center">
                    <img src={selectedOrder.paymentProof} className="max-h-60 mx-auto object-contain rounded-lg shadow-inner" />
                  </div>
                </div>
              )}

              {/* Invoice print workspace block (Hidden visually, read for print templates) */}
              <div id="invoice-print-area" className="hidden">
                <div className="space-y-6">
                  <div className="flex justify-between border-b pb-4">
                    <div>
                      <h1 className="text-xl font-bold text-emerald-800">The Graduates Dry Fruits Store</h1>
                      <div className="text-xs text-gray-500">Junnu's Fit Bowl & Premium Dry Fruits</div>
                      <div className="text-xs text-gray-500">MVP Colony, Visakhapatnam, AP</div>
                    </div>
                    <div className="text-right">
                      <h2 className="text-lg font-bold text-gray-800">INVOICE</h2>
                      <div className="text-xs text-gray-500">Order ID: {selectedOrder.id}</div>
                      <div className="text-xs text-gray-500">Date: {selectedOrder.orderDate}</div>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4 text-xs">
                    <div>
                      <span className="font-bold text-gray-700 block">Billed To:</span>
                      <div>{selectedOrder.customerName}</div>
                      <div>{selectedOrder.mobile}</div>
                    </div>
                    <div>
                      <span className="font-bold text-gray-700 block">Ship To:</span>
                      <div>{selectedOrder.address}</div>
                    </div>
                  </div>

                  <table className="w-full text-left text-xs border-collapse mt-4">
                    <thead>
                      <tr className="border-b bg-gray-100 font-bold">
                        <th className="p-2">Description</th>
                        <th className="p-2 text-right">Amount</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td className="p-2">{selectedOrder.products}</td>
                        <td className="p-2 text-right font-bold">₹{selectedOrder.totalAmount}</td>
                      </tr>
                    </tbody>
                  </table>

                  <div className="border-t pt-4 text-right text-xs font-bold text-gray-800">
                    Grand Total Paid: ₹{selectedOrder.totalAmount}
                  </div>
                </div>
              </div>

              {/* Actions footer */}
              <div className="flex gap-2 pt-4 border-t border-slate-100 flex-shrink-0">
                <Button
                  onClick={handlePrintInvoice}
                  className="bg-slate-700 hover:bg-slate-800 text-white rounded-lg h-10 text-xs px-4 flex items-center gap-1.5"
                >
                  <Printer size={14} /> Print Invoice
                </Button>
                
                {selectedOrder.orderStatus !== "Cancelled" && (
                  <Button
                    onClick={handleCancelOrder}
                    variant="ghost"
                    className="text-rose-600 hover:bg-rose-50 hover:text-rose-900 rounded-lg h-10 text-xs ml-auto"
                  >
                    Cancel Order
                  </Button>
                )}
              </div>

            </ScrollArea>
          </div>
        </div>
      )}

    </div>
  );
};
export default Orders;
