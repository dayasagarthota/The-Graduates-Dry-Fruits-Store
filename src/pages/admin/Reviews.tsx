import React, { useState, useEffect } from "react";
import { getAdminReviews, updateReviewStatus, AdminReview } from "@/services/adminApi";
import { MessageSquare, Star, Check, X, Trash2, Loader2, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export const Reviews: React.FC = () => {
  const [reviews, setReviews] = useState<AdminReview[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("Pending");

  const loadReviews = async () => {
    setIsLoading(true);
    try {
      const data = await getAdminReviews();
      setReviews(data);
    } catch (err) {
      toast.error("Failed to load customer reviews");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadReviews();
  }, []);

  const handleStatusChange = async (id: string, nextStatus: "Approved" | "Rejected") => {
    try {
      const success = await updateReviewStatus(id, nextStatus);
      if (success) {
        setReviews((prev) =>
          prev.map((r) => (r.id === id ? { ...r, status: nextStatus } : r))
        );
      }
    } catch (err) {
      toast.error("Status adjustment failed");
    }
  };

  const handleDelete = (id: string) => {
    if (window.confirm("Permanently delete this product review from catalog?")) {
      const filtered = reviews.filter(r => r.id !== id);
      setReviews(filtered);
      localStorage.setItem("admin_reviews", JSON.stringify(filtered));
      toast.success("Review deleted successfully");
    }
  };

  const filtered = reviews.filter((r) =>
    statusFilter === "" || r.status === statusFilter
  );

  return (
    <div className="space-y-6 font-body">
      
      {/* Page Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-800">Review Moderator</h1>
          <p className="text-xs text-slate-400">Moderate product ratings and approve or reject user testimonials</p>
        </div>
        <Button
          onClick={loadReviews}
          variant="outline"
          className="border-slate-200 text-xs rounded-xl h-10 flex items-center gap-1.5"
        >
          <RefreshCw size={14} /> Refresh Reviews
        </Button>
      </div>

      {/* Filter tab buttons */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between flex-wrap gap-3">
        <div className="flex gap-2 text-xs font-semibold">
          {["Pending", "Approved", "Rejected"].map((tab) => (
            <button
              key={tab}
              onClick={() => setStatusFilter(tab)}
              className={`px-4 py-2 rounded-xl border transition-all ${
                statusFilter === tab
                  ? "border-emerald-700 bg-emerald-50 text-emerald-700 font-bold"
                  : "border-slate-200 text-slate-500 hover:bg-slate-50"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
        
        <span className="text-[10px] text-slate-400 font-medium">
          Showing {filtered.length} reviews
        </span>
      </div>

      {/* Reviews list grid */}
      {isLoading ? (
        <div className="p-16 text-center text-slate-400 flex flex-col items-center gap-2">
          <Loader2 className="h-7 w-7 animate-spin text-emerald-700" />
          <span>Fetching product reviews...</span>
        </div>
      ) : filtered.length === 0 ? (
        <div className="p-16 text-center text-slate-400 bg-white rounded-2xl border">
          No product reviews found matching active tab status.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filtered.map((rev) => (
            <div
              key={rev.id}
              className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4 hover:shadow-md transition-shadow relative flex flex-col justify-between"
            >
              <div className="space-y-2">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-display text-sm font-bold text-slate-800">{rev.customerName}</h3>
                    <span className="text-[9px] text-slate-400 block mt-0.5">Reviewed: {rev.date}</span>
                  </div>
                  
                  {/* Stars rating */}
                  <div className="flex items-center gap-0.5 text-amber-500">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        size={11}
                        fill={i < rev.rating ? "currentColor" : "none"}
                        className={i < rev.rating ? "text-amber-500" : "text-slate-200"}
                      />
                    ))}
                  </div>
                </div>

                <div className="text-[11px] font-semibold text-emerald-700 font-mono">
                  Product: {rev.productName}
                </div>

                <p className="text-[11px] leading-relaxed text-slate-500 font-medium italic">
                  "{rev.reviewText}"
                </p>
              </div>

              {/* Approval controls */}
              <div className="pt-3 border-t border-slate-50 flex gap-2 justify-end mt-2">
                {rev.status === "Pending" && (
                  <>
                    <button
                      onClick={() => handleStatusChange(rev.id, "Approved")}
                      className="p-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 rounded-lg text-xs font-semibold flex items-center gap-1 border border-emerald-100"
                    >
                      <Check size={12} /> Approve
                    </button>
                    <button
                      onClick={() => handleStatusChange(rev.id, "Rejected")}
                      className="p-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-lg text-xs font-semibold flex items-center gap-1 border border-rose-100"
                    >
                      <X size={12} /> Reject
                    </button>
                  </>
                )}
                
                <button
                  onClick={() => handleDelete(rev.id)}
                  className="p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 rounded-lg text-xs transition-colors shrink-0 ml-2"
                  title="Delete review"
                >
                  <Trash2 size={13} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

    </div>
  );
};
export default Reviews;
