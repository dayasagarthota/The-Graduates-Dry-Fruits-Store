import React, { useState, useEffect } from "react";
import { getAdminCategories, addAdminCategory, updateAdminCategory, deleteAdminCategory, AdminCategory } from "@/services/adminApi";
import { Search, Plus, Edit2, Trash2, X, Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export const Categories: React.FC = () => {
  const [categories, setCategories] = useState<AdminCategory[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState("");

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"add" | "edit">("add");
  const [selectedCategory, setSelectedCategory] = useState<AdminCategory | null>(null);

  // Form Fields
  const [name, setName] = useState("");
  const [image, setImage] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState<"Active" | "Inactive">("Active");

  const loadCategories = async () => {
    setIsLoading(true);
    try {
      const data = await getAdminCategories();
      setCategories(data);
    } catch (err) {
      toast.error("Failed to load categories catalog");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadCategories();
  }, []);

  const openAddModal = () => {
    setModalMode("add");
    setSelectedCategory(null);
    setName("");
    setImage("https://images.unsplash.com/photo-1508061253366-f7da158b6d46?w=300");
    setDescription("");
    setStatus("Active");
    setIsModalOpen(true);
  };

  const openEditModal = (cat: AdminCategory) => {
    setModalMode("edit");
    setSelectedCategory(cat);
    setName(cat.name);
    setImage(cat.image);
    setDescription(cat.description);
    setStatus(cat.status);
    setIsModalOpen(true);
  };

  const handleDelete = async (name: string) => {
    if (window.confirm(`Delete category "${name}"?`)) {
      try {
        await deleteAdminCategory(name);
        await loadCategories();
      } catch (err) {
        toast.error("Deletion failed");
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const payload: AdminCategory = { name, image, description, status };

    try {
      if (modalMode === "add") {
        await addAdminCategory(payload);
      } else {
        await updateAdminCategory(payload);
      }
      setIsModalOpen(false);
      await loadCategories();
    } catch (err) {
      toast.error("Failed to save category");
    }
  };

  const filtered = categories.filter((c) =>
    c.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6 font-body">
      
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-800">Category Management</h1>
          <p className="text-xs text-slate-400">Classify products into distinct catalog sections</p>
        </div>
        <Button
          onClick={openAddModal}
          className="bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs flex items-center gap-1.5 shadow-md"
        >
          <Plus size={16} /> Create Category
        </Button>
      </div>

      {/* Search Header */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <Input
            placeholder="Search categories by name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 h-10 border-slate-200 focus-visible:ring-emerald-600 rounded-xl"
          />
        </div>
      </div>

      {/* Grid of categories cards */}
      {isLoading ? (
        <div className="p-16 text-center text-slate-400 flex flex-col items-center gap-2">
          <Loader2 className="h-7 w-7 animate-spin text-emerald-700" />
          <span>Loading catalog categories...</span>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {filtered.map((cat) => (
            <div
              key={cat.name}
              className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow group flex flex-col justify-between"
            >
              <div>
                <div className="h-32 w-full bg-slate-100 relative overflow-hidden flex items-center justify-center">
                  <img
                    src={cat.image}
                    alt={cat.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute top-3 right-3">
                    <span className={`px-2 py-0.5 rounded-full text-[8px] font-black uppercase shadow-sm ${
                      cat.status === "Active" ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-500"
                    }`}>
                      {cat.status}
                    </span>
                  </div>
                </div>
                <div className="p-4 space-y-1">
                  <h3 className="font-display text-sm font-bold text-slate-800">{cat.name}</h3>
                  <p className="text-[11px] text-slate-400 leading-normal line-clamp-2">
                    {cat.description || "No custom category descriptions declared."}
                  </p>
                </div>
              </div>
              <div className="p-4 pt-0 flex justify-end gap-1.5 border-t border-slate-50 mt-2">
                <button
                  onClick={() => openEditModal(cat)}
                  className="p-1.5 text-emerald-700 hover:bg-emerald-50 rounded-lg text-xs font-semibold flex items-center gap-1 transition-colors"
                >
                  <Edit2 size={12} /> Edit
                </button>
                <button
                  onClick={() => handleDelete(cat.name)}
                  className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg text-xs font-semibold flex items-center gap-1 transition-colors"
                >
                  <Trash2 size={12} /> Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Edit Category Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in font-body">
          <div className="bg-white border border-slate-200 shadow-2xl rounded-2xl w-full max-w-md overflow-hidden">
            <div className="h-14 border-b border-slate-100 px-6 flex justify-between items-center bg-slate-50">
              <span className="font-display font-bold text-slate-800 text-sm">
                {modalMode === "add" ? "Create Category" : "Edit Category"}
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
                <Label htmlFor="cat-name" className="text-xs font-semibold text-slate-600">Category Name *</Label>
                <Input
                  id="cat-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="h-10 border-slate-200 focus-visible:ring-emerald-600 rounded-lg"
                  required
                  disabled={modalMode === "edit"}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="cat-image" className="text-xs font-semibold text-slate-600">Category Image URL</Label>
                <Input
                  id="cat-image"
                  value={image}
                  onChange={(e) => setImage(e.target.value)}
                  className="h-10 border-slate-200 focus-visible:ring-emerald-600 rounded-lg"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="cat-desc" className="text-xs font-semibold text-slate-600">Description</Label>
                <textarea
                  id="cat-desc"
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full border border-slate-200 rounded-lg p-3 text-xs focus:outline-none focus:border-emerald-600"
                />
              </div>

              <div className="flex items-center justify-between border-t border-slate-100 pt-3">
                <div className="flex items-center gap-2">
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as "Active" | "Inactive")}
                    className="h-8 px-2 bg-white border border-slate-200 rounded-lg text-xs focus:outline-none focus:border-emerald-600 font-semibold"
                  >
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                  <span className="text-[10px] text-slate-400 font-medium">Catalog visibility</span>
                </div>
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
                  Save Category
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
export default Categories;
