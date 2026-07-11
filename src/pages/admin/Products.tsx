import React, { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { getAdminProducts, addAdminProduct, updateAdminProduct, deleteAdminProduct, getAdminCategories, AdminProduct, AdminCategory } from "@/services/adminApi";
import { Search, Plus, Edit2, Trash2, Eye, X, Upload, HelpCircle, Check, Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { toast } from "sonner";

export const Products: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [categories, setCategories] = useState<AdminCategory[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Filters & Search
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  // Modal Control
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"add" | "edit" | "view">("add");
  const [selectedProduct, setSelectedProduct] = useState<AdminProduct | null>(null);

  // Form Fields State
  const [name, setName] = useState("");
  const [sku, setSku] = useState("");
  const [category, setCategory] = useState("");
  const [brand, setBrand] = useState("The Graduates");
  const [description, setDescription] = useState("");
  const [ingredients, setIngredients] = useState("");
  const [nutritionFacts, setNutritionFacts] = useState("");
  const [weight, setWeight] = useState("250g");
  const [price, setPrice] = useState(0);
  const [discountPrice, setDiscountPrice] = useState(0);
  const [stock, setStock] = useState(50);
  const [status, setStatus] = useState<"Active" | "Inactive">("Active");
  const [featuredProduct, setFeaturedProduct] = useState(false);
  const [bestSeller, setBestSeller] = useState(false);
  const [imageUrlInput, setImageUrlInput] = useState("");
  const [imagesList, setImagesList] = useState<string[]>([]);

  // Pre-load products list & categories
  const loadInitialData = async () => {
    setIsLoading(true);
    try {
      const prodData = await getAdminProducts();
      const catData = await getAdminCategories();
      setProducts(prodData);
      setCategories(catData);
    } catch (err) {
      toast.error("Failed to load catalog inventory");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadInitialData();
  }, []);

  // Listen to search params or deep link queries
  useEffect(() => {
    const action = searchParams.get("action");
    const searchQueryParam = searchParams.get("search");
    
    if (searchQueryParam) {
      setSearch(searchQueryParam);
    }
    
    if (action === "add") {
      openAddModal();
      searchParams.delete("action");
      setSearchParams(searchParams);
    }
  }, [searchParams]);

  const openAddModal = () => {
    setModalMode("add");
    setSelectedProduct(null);
    setName("");
    setSku("");
    setCategory(categories[0]?.name || "Almonds");
    setBrand("The Graduates");
    setDescription("");
    setIngredients("");
    setNutritionFacts("");
    setWeight("250g");
    setPrice(200);
    setDiscountPrice(180);
    setStock(50);
    setStatus("Active");
    setFeaturedProduct(false);
    setBestSeller(false);
    setImageUrlInput("");
    setImagesList(["https://images.unsplash.com/photo-1508061253366-f7da158b6d46?w=500"]);
    setIsModalOpen(true);
  };

  const openEditModal = (product: AdminProduct) => {
    setModalMode("edit");
    setSelectedProduct(product);
    setName(product.name);
    setSku(product.sku);
    setCategory(product.category);
    setBrand(product.brand);
    setDescription(product.description);
    setIngredients(product.ingredients);
    setNutritionFacts(product.nutritionFacts);
    setWeight(product.weight);
    setPrice(product.price);
    setDiscountPrice(product.discountPrice);
    setStock(product.stock);
    setStatus(product.status);
    setFeaturedProduct(product.featuredProduct);
    setBestSeller(product.bestSeller);
    setImagesList(product.images);
    setImageUrlInput("");
    setIsModalOpen(true);
  };

  const openViewModal = (product: AdminProduct) => {
    setModalMode("view");
    setSelectedProduct(product);
    setIsModalOpen(true);
  };

  const handleAddImageUrl = () => {
    if (imageUrlInput.trim() && !imagesList.includes(imageUrlInput)) {
      setImagesList([...imagesList, imageUrlInput.trim()]);
      setImageUrlInput("");
      toast.success("Image URL added to list");
    }
  };

  const handleRemoveImageUrl = (index: number) => {
    setImagesList(imagesList.filter((_, idx) => idx !== index));
  };

  const handleDelete = async (id: string) => {
    if (window.confirm("Are you sure you want to delete this product?")) {
      try {
        await deleteAdminProduct(id);
        await loadInitialData();
      } catch (err) {
        toast.error("Failed to delete product");
      }
    }
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !sku || !category || !price) {
      toast.error("Please fill in all required fields");
      return;
    }

    const payload: AdminProduct = {
      id: selectedProduct?.id,
      name,
      sku,
      category,
      brand,
      description,
      ingredients,
      nutritionFacts,
      weight,
      price: Number(price),
      discountPrice: Number(discountPrice),
      quantity: Number(stock),
      stock: Number(stock),
      rating: selectedProduct?.rating || 5.0,
      status,
      featuredProduct,
      bestSeller,
      images: imagesList.length > 0 ? imagesList : ["https://images.unsplash.com/photo-1508061253366-f7da158b6d46?w=500"],
    };

    try {
      if (modalMode === "add") {
        await addAdminProduct(payload);
      } else {
        await updateAdminProduct(payload);
      }
      setIsModalOpen(false);
      await loadInitialData();
    } catch (err) {
      toast.error("Failed to save product configurations");
    }
  };

  // Filter & Search Logic
  const filteredProducts = products.filter((p) => {
    const matchesSearch =
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.sku.toLowerCase().includes(search.toLowerCase()) ||
      p.description.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = categoryFilter === "" || p.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  // Pagination Logic
  const totalItems = filteredProducts.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  const paginatedProducts = filteredProducts.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  return (
    <div className="space-y-6 font-body">
      
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-800">Product Management</h1>
          <p className="text-xs text-slate-400">Add, edit, view, and organize products in catalog</p>
        </div>
        <Button
          onClick={openAddModal}
          className="bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs flex items-center gap-1.5 shadow-md shadow-emerald-700/10"
        >
          <Plus size={16} /> Add New Product
        </Button>
      </div>

      {/* Filter Options Header */}
      <div className="flex flex-col sm:flex-row gap-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
        
        {/* Search Input */}
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <Input
            placeholder="Search by SKU, Name, Description..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setCurrentPage(1); }}
            className="pl-9 h-10 border-slate-200 focus-visible:ring-emerald-600 rounded-xl"
          />
        </div>

        {/* Category Dropdown */}
        <div className="w-full sm:w-48">
          <select
            value={categoryFilter}
            onChange={(e) => { setCategoryFilter(e.target.value); setCurrentPage(1); }}
            className="w-full h-10 px-3 bg-white border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-emerald-600 font-semibold text-slate-600"
          >
            <option value="">All Categories</option>
            {categories.map((c) => (
              <option key={c.name} value={c.name}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

      </div>

      {/* Products list view card */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
        {isLoading ? (
          <div className="p-16 text-center text-slate-400 flex flex-col items-center gap-2">
            <Loader2 className="h-7 w-7 animate-spin text-emerald-700" />
            <span>Fetching catalog items...</span>
          </div>
        ) : paginatedProducts.length === 0 ? (
          <div className="p-16 text-center text-slate-400">
            No products found matching filters.
          </div>
        ) : (
          <div className="overflow-x-auto text-xs">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/50 text-slate-500 font-semibold">
                  <th className="p-4">Image</th>
                  <th className="p-4">Product Name</th>
                  <th className="p-4">SKU</th>
                  <th className="p-4">Category</th>
                  <th className="p-4">Weight</th>
                  <th className="p-4">Price (Disc)</th>
                  <th className="p-4">Stock</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {paginatedProducts.map((prod) => (
                  <tr key={prod.id} className="hover:bg-slate-50/30 transition-colors">
                    <td className="p-4">
                      <div className="w-10 h-10 rounded-lg overflow-hidden bg-slate-100 border border-slate-200 flex items-center justify-center">
                        <img src={prod.images[0]} alt={prod.name} className="w-full h-full object-cover" />
                      </div>
                    </td>
                    <td className="p-4">
                      <div>
                        <span className="font-bold text-slate-800 block text-[13px]">{prod.name}</span>
                        <div className="flex items-center gap-1.5 mt-0.5">
                          {prod.featuredProduct && (
                            <span className="bg-blue-50 text-blue-700 text-[8px] font-bold px-1 py-0.5 rounded uppercase">Featured</span>
                          )}
                          {prod.bestSeller && (
                            <span className="bg-amber-50 text-amber-700 text-[8px] font-bold px-1 py-0.5 rounded uppercase">Bestseller</span>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="p-4 font-mono font-semibold text-slate-500">{prod.sku}</td>
                    <td className="p-4 font-semibold text-slate-600">{prod.category}</td>
                    <td className="p-4 font-medium text-slate-500">{prod.weight}</td>
                    <td className="p-4">
                      <span className="font-bold text-slate-900 block">₹{prod.discountPrice}</span>
                      {prod.price > prod.discountPrice && (
                        <span className="text-[10px] text-slate-400 line-through">₹{prod.price}</span>
                      )}
                    </td>
                    <td className="p-4">
                      <span className={`font-bold ${prod.stock <= 10 ? "text-rose-600 font-extrabold" : "text-slate-700"}`}>
                        {prod.stock} units
                      </span>
                    </td>
                    <td className="p-4">
                      <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase ${
                        prod.status === "Active" ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-500"
                      }`}>
                        {prod.status}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      <div className="flex justify-end gap-1.5">
                        <button
                          onClick={() => openViewModal(prod)}
                          className="p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-800 rounded-lg transition-colors"
                          title="View product specifications"
                        >
                          <Eye size={14} />
                        </button>
                        <button
                          onClick={() => openEditModal(prod)}
                          className="p-1.5 text-emerald-700 hover:bg-emerald-50 hover:text-emerald-900 rounded-lg transition-colors"
                          title="Edit product details"
                        >
                          <Edit2 size={14} />
                        </button>
                        <button
                          onClick={() => handleDelete(prod.id || "")}
                          className="p-1.5 text-rose-600 hover:bg-rose-50 hover:text-rose-900 rounded-lg transition-colors"
                          title="Delete product"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination navigation */}
        {totalPages > 1 && (
          <div className="p-4 border-t border-slate-100 flex justify-between items-center text-xs">
            <span className="text-slate-400 font-medium">
              Showing {(currentPage - 1) * itemsPerPage + 1} - {Math.min(currentPage * itemsPerPage, totalItems)} of {totalItems} items
            </span>
            <div className="flex gap-1">
              <Button
                variant="outline"
                onClick={() => setCurrentPage(currentPage - 1)}
                disabled={currentPage === 1}
                className="h-8 w-16 px-1 rounded-lg text-[10px]"
              >
                Previous
              </Button>
              <Button
                variant="outline"
                onClick={() => setCurrentPage(currentPage + 1)}
                disabled={currentPage === totalPages}
                className="h-8 w-16 px-1 rounded-lg text-[10px]"
              >
                Next
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* CRUD DIALOG MODAL INTERACTIVE PORTAL */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in font-body">
          <div className="bg-white border border-slate-200 shadow-2xl rounded-2xl w-full max-w-2xl max-h-[85vh] flex flex-col overflow-hidden">
            
            {/* Modal header */}
            <div className="h-14 border-b border-slate-100 px-6 flex justify-between items-center bg-slate-50 flex-shrink-0">
              <span className="font-display font-bold text-slate-800 text-sm">
                {modalMode === "add" && "Add New Product"}
                {modalMode === "edit" && `Edit Product Details - ${selectedProduct?.id}`}
                {modalMode === "view" && "Product Specifications View"}
              </span>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:bg-slate-150 hover:text-slate-700 transition-colors"
              >
                <X size={16} />
              </button>
            </div>

            {/* Modal Scroll area */}
            <ScrollArea className="flex-1 p-6">
              {modalMode === "view" && selectedProduct ? (
                // VIEW SPECIFICATIONS ONLY MODE
                <div className="space-y-6 text-xs text-slate-700">
                  <div className="flex gap-4">
                    <div className="w-28 h-28 rounded-xl overflow-hidden border bg-slate-100 flex-shrink-0">
                      <img src={selectedProduct.images[0]} className="w-full h-full object-cover" />
                    </div>
                    <div className="space-y-1">
                      <h4 className="font-display text-base font-bold text-slate-800">{selectedProduct.name}</h4>
                      <div className="text-[10px] text-slate-400 font-mono">SKU: {selectedProduct.sku}</div>
                      <div>Category: <span className="font-semibold">{selectedProduct.category}</span></div>
                      <div>Weight: <span className="font-semibold">{selectedProduct.weight}</span></div>
                      <div>Rating: <span className="font-bold text-amber-500">★ {selectedProduct.rating}</span></div>
                      <div className="text-emerald-700 font-bold text-sm">₹{selectedProduct.discountPrice}</div>
                    </div>
                  </div>
                  <div className="border-t border-slate-100 pt-3 space-y-2">
                    <span className="font-bold text-slate-800 block">Description</span>
                    <p className="text-slate-500 leading-relaxed">{selectedProduct.description}</p>
                  </div>
                  <div className="border-t border-slate-100 pt-3 space-y-2">
                    <span className="font-bold text-slate-800 block">Ingredients</span>
                    <p className="text-slate-500 leading-relaxed">{selectedProduct.ingredients || "No custom ingredients declared."}</p>
                  </div>
                  <div className="border-t border-slate-100 pt-3 space-y-2">
                    <span className="font-bold text-slate-800 block">Nutrition Facts</span>
                    <p className="text-slate-500 leading-relaxed">{selectedProduct.nutritionFacts || "No custom nutritional profiles declared."}</p>
                  </div>
                </div>
              ) : (
                // ADD & EDIT FORM FIELDS
                <form onSubmit={handleFormSubmit} className="space-y-4">
                  
                  {/* Row 1: Name and SKU */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <Label htmlFor="form-name" className="text-xs font-semibold text-slate-600">Product Name *</Label>
                      <Input
                        id="form-name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="h-10 border-slate-200 focus-visible:ring-emerald-600 rounded-lg"
                        required
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="form-sku" className="text-xs font-semibold text-slate-600">SKU Code *</Label>
                      <Input
                        id="form-sku"
                        placeholder="e.g. DF-ALM-250"
                        value={sku}
                        onChange={(e) => setSku(e.target.value)}
                        className="h-10 border-slate-200 focus-visible:ring-emerald-600 rounded-lg font-mono text-[11px]"
                        required
                      />
                    </div>
                  </div>

                  {/* Row 2: Category, Brand, Weight */}
                  <div className="grid grid-cols-3 gap-4">
                    <div className="space-y-1.5">
                      <Label htmlFor="form-category" className="text-xs font-semibold text-slate-600">Category *</Label>
                      <select
                        id="form-category"
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                        className="w-full h-10 px-3 bg-white border border-slate-200 rounded-lg text-xs focus:outline-none focus:border-emerald-600 font-semibold text-slate-600"
                        required
                      >
                        {categories.map((c) => (
                          <option key={c.name} value={c.name}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="form-brand" className="text-xs font-semibold text-slate-600">Brand</Label>
                      <Input
                        id="form-brand"
                        value={brand}
                        onChange={(e) => setBrand(e.target.value)}
                        className="h-10 border-slate-200 focus-visible:ring-emerald-600 rounded-lg"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="form-weight" className="text-xs font-semibold text-slate-600">Weight Variant *</Label>
                      <Input
                        id="form-weight"
                        placeholder="e.g. 250g, 500g, 1kg, 8 pcs"
                        value={weight}
                        onChange={(e) => setWeight(e.target.value)}
                        className="h-10 border-slate-200 focus-visible:ring-emerald-600 rounded-lg"
                        required
                      />
                    </div>
                  </div>

                  {/* Row 3: Pricing and Stock */}
                  <div className="grid grid-cols-3 gap-4">
                    <div className="space-y-1.5">
                      <Label htmlFor="form-price" className="text-xs font-semibold text-slate-600">Original Price (₹) *</Label>
                      <Input
                        id="form-price"
                        type="number"
                        value={price}
                        onChange={(e) => setPrice(Number(e.target.value))}
                        className="h-10 border-slate-200 focus-visible:ring-emerald-600 rounded-lg"
                        required
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="form-discount" className="text-xs font-semibold text-slate-600">Discount Price (₹)</Label>
                      <Input
                        id="form-discount"
                        type="number"
                        value={discountPrice}
                        onChange={(e) => setDiscountPrice(Number(e.target.value))}
                        className="h-10 border-slate-200 focus-visible:ring-emerald-600 rounded-lg"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="form-stock" className="text-xs font-semibold text-slate-600">Inventory Stock Level *</Label>
                      <Input
                        id="form-stock"
                        type="number"
                        value={stock}
                        onChange={(e) => setStock(Number(e.target.value))}
                        className="h-10 border-slate-200 focus-visible:ring-emerald-600 rounded-lg"
                        required
                      />
                    </div>
                  </div>

                  {/* Description area */}
                  <div className="space-y-1.5">
                    <Label htmlFor="form-desc" className="text-xs font-semibold text-slate-600">Description</Label>
                    <textarea
                      id="form-desc"
                      rows={2}
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      className="w-full border border-slate-200 rounded-lg p-3 text-xs focus:outline-none focus:border-emerald-600"
                    />
                  </div>

                  {/* Ingredients & Nutrition */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <Label htmlFor="form-ingredients" className="text-xs font-semibold text-slate-600">Ingredients</Label>
                      <textarea
                        id="form-ingredients"
                        rows={2}
                        placeholder="e.g. 100% natural pistachios"
                        value={ingredients}
                        onChange={(e) => setIngredients(e.target.value)}
                        className="w-full border border-slate-200 rounded-lg p-3 text-xs focus:outline-none focus:border-emerald-600"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="form-nutrition" className="text-xs font-semibold text-slate-600">Nutrition Facts</Label>
                      <textarea
                        id="form-nutrition"
                        rows={2}
                        placeholder="e.g. Fat: 14g, Carbs: 8g, Protein: 6g"
                        value={nutritionFacts}
                        onChange={(e) => setNutritionFacts(e.target.value)}
                        className="w-full border border-slate-200 rounded-lg p-3 text-xs focus:outline-none focus:border-emerald-600"
                      />
                    </div>
                  </div>

                  {/* Row 4: Multiple Images Upload */}
                  <div className="space-y-2 border border-slate-100 rounded-xl p-3 bg-slate-50/50">
                    <Label className="text-xs font-bold text-slate-700 block">Product Images Gallery</Label>
                    <div className="flex gap-2">
                      <Input
                        placeholder="Paste Image URL (e.g. https://unsplash.com/...)"
                        value={imageUrlInput}
                        onChange={(e) => setImageUrlInput(e.target.value)}
                        className="h-9 bg-white border-slate-200 focus-visible:ring-emerald-600 rounded-lg text-xs"
                      />
                      <Button
                        type="button"
                        onClick={handleAddImageUrl}
                        className="bg-slate-700 hover:bg-slate-800 text-white rounded-lg h-9 text-[10px] font-bold shrink-0"
                      >
                        Add URL
                      </Button>
                    </div>

                    {/* Previews wrapper */}
                    {imagesList.length > 0 && (
                      <div className="flex flex-wrap gap-2 pt-2">
                        {imagesList.map((url, idx) => (
                          <div key={idx} className="relative w-14 h-14 border rounded-lg overflow-hidden group bg-white shadow-sm flex items-center justify-center">
                            <img src={url} className="w-full h-full object-cover" />
                            <button
                              type="button"
                              onClick={() => handleRemoveImageUrl(idx)}
                              className="absolute top-0.5 right-0.5 p-0.5 bg-rose-600 hover:bg-rose-700 rounded-full text-white shadow"
                            >
                              <X size={8} />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Row 5: Status & Flags */}
                  <div className="flex justify-between items-center border-t border-slate-100 pt-3 flex-wrap gap-4">
                    <div className="flex items-center gap-2">
                      <select
                        value={status}
                        onChange={(e) => setStatus(e.target.value as "Active" | "Inactive")}
                        className="h-8 px-2 bg-white border border-slate-200 rounded-lg text-xs focus:outline-none focus:border-emerald-600 font-semibold"
                      >
                        <option value="Active">Active</option>
                        <option value="Inactive">Inactive</option>
                      </select>
                      <span className="text-[10px] text-slate-400 font-medium">Catalog visibility status</span>
                    </div>

                    <div className="flex items-center gap-4 text-xs font-semibold text-slate-600">
                      <label className="flex items-center gap-1.5 select-none cursor-pointer">
                        <input
                          type="checkbox"
                          checked={featuredProduct}
                          onChange={(e) => setFeaturedProduct(e.target.checked)}
                          className="h-4 w-4 text-emerald-600 border-slate-300 rounded focus:ring-emerald-500 cursor-pointer"
                        />
                        <span>Featured Product</span>
                      </label>

                      <label className="flex items-center gap-1.5 select-none cursor-pointer">
                        <input
                          type="checkbox"
                          checked={bestSeller}
                          onChange={(e) => setBestSeller(e.target.checked)}
                          className="h-4 w-4 text-emerald-600 border-slate-300 rounded focus:ring-emerald-500 cursor-pointer"
                        />
                        <span>Best Seller</span>
                      </label>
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
                      {modalMode === "add" ? "Save Product" : "Save Changes"}
                    </Button>
                  </div>
                </form>
              )}
            </ScrollArea>

          </div>
        </div>
      )}

    </div>
  );
};
export default Products;
