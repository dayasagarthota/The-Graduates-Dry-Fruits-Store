import React, { useState, useEffect } from "react";
import { getAdminInventory, updateProductStock, InventoryItem } from "@/services/adminApi";
import { Search, RotateCcw, AlertCircle, Edit3, X, Loader2, ArrowUpRight, ArrowDownRight } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export const Inventory: React.FC = () => {
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [showLowStockOnly, setShowLowStockOnly] = useState(false);

  // Stock update modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<InventoryItem | null>(null);
  const [adjustAmount, setAdjustAmount] = useState(10);
  const [adjustType, setAdjustType] = useState<"add" | "set">("add");

  const loadInventory = async () => {
    setIsLoading(true);
    try {
      const data = await getAdminInventory();
      setInventory(data);
    } catch (err) {
      toast.error("Failed to load inventory logs");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadInventory();
  }, []);

  const openUpdateModal = (item: InventoryItem) => {
    setSelectedItem(item);
    setAdjustAmount(10);
    setAdjustType("add");
    setIsModalOpen(true);
  };

  const handleStockUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedItem) return;

    let targetStock = adjustAmount;
    if (adjustType === "add") {
      targetStock = selectedItem.currentStock + adjustAmount;
    }

    try {
      const success = await updateProductStock(selectedItem.id, targetStock);
      if (success) {
        setIsModalOpen(false);
        await loadInventory();
      } else {
        toast.error("Failed to adjust stock");
      }
    } catch (err) {
      toast.error("Error adjusting stock level");
    }
  };

  const filtered = inventory.filter((item) => {
    const matchesSearch =
      item.productName.toLowerCase().includes(search.toLowerCase()) ||
      item.sku.toLowerCase().includes(search.toLowerCase());
    const matchesAlert = !showLowStockOnly || item.currentStock <= item.lowStockAlert;
    return matchesSearch && matchesAlert;
  });

  return (
    <div className="space-y-6 font-body">
      
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-800">Inventory Logs</h1>
          <p className="text-xs text-slate-400">Track stock counts, available reserves, and low stock thresholds</p>
        </div>
        <Button
          onClick={loadInventory}
          variant="outline"
          className="border-slate-200 text-xs rounded-xl h-10 flex items-center gap-1.5"
        >
          <RotateCcw size={14} /> Refresh Counts
        </Button>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row gap-4 items-center">
        
        {/* Search */}
        <div className="relative flex-1 w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <Input
            placeholder="Search by SKU or product name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 h-10 border-slate-200 focus-visible:ring-emerald-600 rounded-xl"
          />
        </div>

        {/* Filter low stock */}
        <div className="flex items-center gap-2 shrink-0">
          <input
            id="low-stock-check"
            type="checkbox"
            checked={showLowStockOnly}
            onChange={(e) => setShowLowStockOnly(e.target.checked)}
            className="h-4 w-4 text-emerald-600 border-slate-300 rounded focus:ring-emerald-500 cursor-pointer"
          />
          <Label htmlFor="low-stock-check" className="text-xs text-slate-500 font-semibold select-none cursor-pointer flex items-center gap-1">
            <AlertCircle size={14} className="text-rose-600" /> Show Low Stock alerts only
          </Label>
        </div>

      </div>

      {/* Inventory list Table */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
        {isLoading ? (
          <div className="p-16 text-center text-slate-400 flex flex-col items-center gap-2">
            <Loader2 className="h-7 w-7 animate-spin text-emerald-700" />
            <span>Fetching inventory log levels...</span>
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-16 text-center text-slate-400">
            No inventory items matching query.
          </div>
        ) : (
          <div className="overflow-x-auto text-xs">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/50 text-slate-500 font-semibold">
                  <th className="p-4">Product Name</th>
                  <th className="p-4">SKU</th>
                  <th className="p-4">Total Stock</th>
                  <th className="p-4">Reserved Stock</th>
                  <th className="p-4">Available for sale</th>
                  <th className="p-4">Threshold</th>
                  <th className="p-4">Last Updated</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700 font-body">
                {filtered.map((item) => {
                  const isLow = item.currentStock <= item.lowStockAlert;
                  return (
                    <tr key={item.id} className="hover:bg-slate-50/30 transition-colors">
                      <td className="p-4 font-bold text-slate-800">{item.productName}</td>
                      <td className="p-4 font-mono text-slate-400 font-medium">{item.sku}</td>
                      <td className="p-4">
                        <span className={`font-bold ${isLow ? "text-rose-600 font-extrabold" : "text-slate-800"}`}>
                          {item.currentStock} units
                        </span>
                      </td>
                      <td className="p-4 text-slate-400">{item.reservedStock} units</td>
                      <td className="p-4">
                        <span className={`font-semibold ${item.availableStock <= 5 ? "text-amber-600" : "text-slate-700"}`}>
                          {item.availableStock} units
                        </span>
                      </td>
                      <td className="p-4 text-slate-400 font-semibold">{item.lowStockAlert} units</td>
                      <td className="p-4 text-slate-400">{item.lastUpdated}</td>
                      <td className="p-4 text-right">
                        <button
                          onClick={() => openUpdateModal(item)}
                          className="p-1.5 text-emerald-700 hover:bg-emerald-50 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors ml-auto"
                        >
                          <Edit3 size={13} /> Adjust Stock
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Adjust Stock Level Dialog Modal */}
      {isModalOpen && selectedItem && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in font-body">
          <div className="bg-white border border-slate-200 shadow-2xl rounded-2xl w-full max-w-sm overflow-hidden">
            <div className="h-14 border-b border-slate-100 px-6 flex justify-between items-center bg-slate-50">
              <span className="font-display font-bold text-slate-800 text-sm">
                Adjust Stock - {selectedItem.productName}
              </span>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:bg-slate-150 hover:text-slate-700"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleStockUpdate} className="p-6 space-y-4 text-xs">
              <div className="bg-slate-50 border rounded-xl p-3.5 space-y-1 text-slate-500">
                <div>SKU: <span className="font-mono text-slate-800 font-bold">{selectedItem.sku}</span></div>
                <div>Current Stock Level: <span className="text-slate-800 font-extrabold">{selectedItem.currentStock} units</span></div>
              </div>

              {/* Adjust types */}
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-slate-600 block">Adjustment Action</Label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setAdjustType("add")}
                    className={`h-9 border rounded-lg font-bold flex items-center justify-center gap-1 ${
                      adjustType === "add"
                        ? "border-emerald-700 bg-emerald-50 text-emerald-700"
                        : "border-slate-200 text-slate-500 hover:bg-slate-50"
                    }`}
                  >
                    <ArrowUpRight size={14} /> Add Stock
                  </button>
                  <button
                    type="button"
                    onClick={() => setAdjustType("set")}
                    className={`h-9 border rounded-lg font-bold flex items-center justify-center gap-1 ${
                      adjustType === "set"
                        ? "border-emerald-700 bg-emerald-50 text-emerald-700"
                        : "border-slate-200 text-slate-500 hover:bg-slate-50"
                    }`}
                  >
                    <RotateCcw size={14} /> Set Absolute
                  </button>
                </div>
              </div>

              {/* Amount input */}
              <div className="space-y-1.5">
                <Label htmlFor="stock-amount" className="text-xs font-semibold text-slate-600">
                  {adjustType === "add" ? "Quantity to Add / Restock" : "Absolute Target stock count"}
                </Label>
                <Input
                  id="stock-amount"
                  type="number"
                  value={adjustAmount}
                  onChange={(e) => setAdjustAmount(Math.max(0, Number(e.target.value)))}
                  className="h-10 border-slate-200 focus-visible:ring-emerald-600 rounded-lg font-bold text-center text-sm"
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
                  Commit Update
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
export default Inventory;
