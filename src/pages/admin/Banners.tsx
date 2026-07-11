import React, { useState, useEffect } from "react";
import { getAdminBanners, uploadBannerItem, BannerItem } from "@/services/adminApi";
import { Plus, X, Upload, ImageIcon, Link as LinkIcon, Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export const Banners: React.FC = () => {
  const [banners, setBanners] = useState<BannerItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Form State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [bannerType, setBannerType] = useState<BannerItem["type"]>("Homepage");
  const [title, setTitle] = useState("");
  const [imageUrl, setImageUrl] = useState("https://images.unsplash.com/photo-1596547609652-9cf5d8d76921?w=1000");
  const [linkTo, setLinkTo] = useState("#products");

  // Drag and drop emulation state
  const [dragActive, setDragActive] = useState(false);

  const loadBanners = async () => {
    setIsLoading(true);
    try {
      const data = await getAdminBanners();
      setBanners(data);
    } catch (err) {
      toast.error("Failed to load layout banners list");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadBanners();
  }, []);

  const openAddModal = () => {
    setTitle("");
    setBannerType("Homepage");
    setImageUrl("https://images.unsplash.com/photo-1596547609652-9cf5d8d76921?w=1000");
    setLinkTo("#products");
    setIsModalOpen(true);
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      const reader = new FileReader();
      reader.onloadend = () => {
        setImageUrl(reader.result as string);
        toast.success(`Dropped file "${file.name}" ready for upload!`);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onloadend = () => {
        setImageUrl(reader.result as string);
        toast.success(`File "${file.name}" loaded successfully!`);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDelete = (id: string) => {
    if (window.confirm("Remove this promotional banner from rotation?")) {
      const filtered = banners.filter(b => b.id !== id);
      setBanners(filtered);
      localStorage.setItem("admin_banners", JSON.stringify(filtered));
      toast.success("Banner removed successfully");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !imageUrl) return;

    const payload: BannerItem = {
      id: `B-${Math.floor(100 + Math.random() * 900)}`,
      type: bannerType,
      imageUrl,
      title: title.trim(),
      linkTo,
    };

    try {
      await uploadBannerItem(payload);
      setIsModalOpen(false);
      await loadBanners();
    } catch (err) {
      toast.error("Failed to upload promotional banner");
    }
  };

  return (
    <div className="space-y-6 font-body">
      
      {/* Page Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-800">Banner Management</h1>
          <p className="text-xs text-slate-400">Manage storefront homepage sliders, offers, and seasonal headers</p>
        </div>
        <Button
          onClick={openAddModal}
          className="bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs flex items-center gap-1.5 shadow-md"
        >
          <Plus size={16} /> Upload Banner
        </Button>
      </div>

      {/* Grid of banner assets */}
      {isLoading ? (
        <div className="p-16 text-center text-slate-400 flex flex-col items-center gap-2">
          <Loader2 className="h-7 w-7 animate-spin text-emerald-700" />
          <span>Loading storefront banners...</span>
        </div>
      ) : banners.length === 0 ? (
        <div className="p-16 text-center text-slate-400 bg-white rounded-2xl border">
          No banners active. Upload one to highlight featured promotions!
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {banners.map((ban) => (
            <div
              key={ban.id}
              className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow group flex flex-col justify-between"
            >
              <div>
                <div className="h-44 w-full bg-slate-100 relative overflow-hidden flex items-center justify-center">
                  <img
                    src={ban.imageUrl}
                    alt={ban.title}
                    className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-300"
                  />
                  <div className="absolute top-3 left-3">
                    <span className="px-2 py-0.5 bg-slate-900/70 backdrop-blur-sm text-[8px] font-black uppercase text-white rounded">
                      {ban.type} Banner
                    </span>
                  </div>
                </div>
                <div className="p-4 space-y-1.5">
                  <h3 className="font-display text-sm font-bold text-slate-800">{ban.title}</h3>
                  <div className="flex items-center gap-1 text-[10px] text-slate-400 font-semibold">
                    <LinkIcon size={10} /> Link target: <span className="font-mono text-slate-600 bg-slate-50 px-1 py-0.5 rounded">{ban.linkTo}</span>
                  </div>
                </div>
              </div>
              <div className="p-4 pt-0 flex justify-end border-t border-slate-50 mt-2">
                <button
                  onClick={() => handleDelete(ban.id)}
                  className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg text-xs font-semibold flex items-center gap-1 transition-colors"
                >
                  <X size={12} /> Remove
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Banner Modal Dialog */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in font-body">
          <div className="bg-white border border-slate-200 shadow-2xl rounded-2xl w-full max-w-md overflow-hidden font-body">
            <div className="h-14 border-b border-slate-100 px-6 flex justify-between items-center bg-slate-50">
              <span className="font-display font-bold text-slate-800 text-sm">
                Upload Promotion Banner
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
                <Label htmlFor="b-title" className="text-xs font-semibold text-slate-600">Banner Title *</Label>
                <Input
                  id="b-title"
                  placeholder="e.g. Winter Fresh Cashews Launch"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="h-10 border-slate-200 focus-visible:ring-emerald-600 rounded-lg"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="b-type" className="text-xs font-semibold text-slate-600">Rotation Category *</Label>
                  <select
                    id="b-type"
                    value={bannerType}
                    onChange={(e) => setBannerType(e.target.value as BannerItem["type"])}
                    className="w-full h-10 px-3 bg-white border border-slate-200 rounded-lg text-xs focus:outline-none focus:border-emerald-600 font-semibold text-slate-600"
                  >
                    <option value="Homepage">Homepage Slider</option>
                    <option value="Festival">Festival Theme Banner</option>
                    <option value="Offer">Discount Offer Header</option>
                    <option value="New Arrival">New Arrivals Showcase</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="b-link" className="text-xs font-semibold text-slate-600">Anchor Navigation Link *</Label>
                  <Input
                    id="b-link"
                    placeholder="e.g. #products, /fitbowl"
                    value={linkTo}
                    onChange={(e) => setLinkTo(e.target.value)}
                    className="h-10 border-slate-200 focus-visible:ring-emerald-600 rounded-lg"
                    required
                  />
                </div>
              </div>

              {/* Drag and drop image upload panel */}
              <div className="space-y-2">
                <Label className="text-xs font-semibold text-slate-600 block">Banner Image URL or Upload</Label>
                
                {imageUrl.startsWith("data:image") ? (
                  <div className="relative border rounded-xl overflow-hidden p-1.5 bg-slate-50 text-center">
                    <img src={imageUrl} className="h-28 mx-auto object-contain rounded-lg" />
                    <button
                      type="button"
                      onClick={() => setImageUrl("https://images.unsplash.com/photo-1596547609652-9cf5d8d76921?w=1000")}
                      className="absolute top-2.5 right-2.5 p-1.5 bg-rose-600 hover:bg-rose-700 rounded-full text-white shadow"
                    >
                      <X size={12} />
                    </button>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <Input
                      placeholder="Image Asset URL (e.g. https://images.unsplash.com/...)"
                      value={imageUrl}
                      onChange={(e) => setImageUrl(e.target.value)}
                      className="h-10 border-slate-200 focus-visible:ring-emerald-600 rounded-lg text-xs"
                    />
                    
                    <div
                      onDragEnter={handleDrag}
                      onDragOver={handleDrag}
                      onDragLeave={handleDrag}
                      onDrop={handleDrop}
                      className={`border-2 border-dashed rounded-xl p-4 flex flex-col items-center justify-center cursor-pointer transition-colors ${
                        dragActive ? "border-emerald-700 bg-emerald-50/10" : "border-slate-200 hover:border-slate-300"
                      }`}
                    >
                      <Upload className="h-5 w-5 text-slate-400 mb-1" />
                      <span className="text-[10px] font-semibold text-slate-500">Drag & Drop banner image here</span>
                      <span className="text-[9px] text-slate-400 mt-0.5">or select local file</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleFileChange}
                        className="hidden"
                        id="local-banner-upload"
                      />
                      <label htmlFor="local-banner-upload" className="mt-2 px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded text-[9px] font-bold select-none cursor-pointer">
                        Choose File
                      </label>
                    </div>
                  </div>
                )}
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
                  Deploy Banner
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
export default Banners;
