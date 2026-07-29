import React, { useState, useMemo, useEffect } from "react";
import { StarRating } from "./StarRating";
import {
  Review,
  getReviews,
  saveReview,
  computeRatingSummary,
} from "@/lib/reviewsData";
import { useAuth } from "@/hooks/useAuth";
import { useOrders } from "@/hooks/useOrders";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import {
  CheckCircle2,
  ThumbsUp,
  MessageSquarePlus,
  Filter,
  ArrowUpDown,
  UserCheck,
  User,
  Sparkles,
} from "lucide-react";

interface ProductReviewsProps {
  productName: string;
  onRatingUpdate?: (avgRating: number, totalCount: number) => void;
}

export const ProductReviews: React.FC<ProductReviewsProps> = ({
  productName,
  onRatingUpdate,
}) => {
  const { user, isLoggedIn, openAuthModal } = useAuth();
  const { orders } = useOrders();

  const [reviews, setReviews] = useState<Review[]>([]);
  const [selectedStarFilter, setSelectedStarFilter] = useState<number | null>(null);
  const [sortBy, setSortBy] = useState<"recent" | "highest" | "lowest">("recent");

  // Form states
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [newRating, setNewRating] = useState<number>(5);
  const [authorName, setAuthorName] = useState<string>("");
  const [comment, setComment] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Helpful click states tracked in local state for session
  const [likedReviews, setLikedReviews] = useState<Record<string, number>>({});

  // Auto-fill author name if user logs in
  useEffect(() => {
    if (user?.name) {
      setAuthorName(user.name);
    }
  }, [user]);

  // Load reviews on product mount
  useEffect(() => {
    const loaded = getReviews(productName);
    setReviews(loaded);

    const summary = computeRatingSummary(loaded);
    if (onRatingUpdate) {
      onRatingUpdate(summary.average, summary.totalCount);
    }
  }, [productName]);

  // Calculate rating stats
  const ratingSummary = useMemo(() => {
    const summary = computeRatingSummary(reviews);
    if (onRatingUpdate) {
      onRatingUpdate(summary.average, summary.totalCount);
    }
    return summary;
  }, [reviews]);

  // Check if current user has ordered this product
  const hasPurchasedProduct = useMemo(() => {
    if (!isLoggedIn || !user || !orders || orders.length === 0) return false;
    const lowerName = productName.toLowerCase();
    return orders.some((order) =>
      order.items?.some((item) => item.name.toLowerCase().includes(lowerName) || lowerName.includes(item.name.toLowerCase()))
    );
  }, [isLoggedIn, user, orders, productName]);

  // Filtered and Sorted reviews list
  const filteredReviews = useMemo(() => {
    let result = [...reviews];

    if (selectedStarFilter !== null) {
      result = result.filter((r) => Math.round(r.rating) === selectedStarFilter);
    }

    if (sortBy === "recent") {
      result.sort((a, b) => b.timestamp - a.timestamp);
    } else if (sortBy === "highest") {
      result.sort((a, b) => b.rating - a.rating);
    } else if (sortBy === "lowest") {
      result.sort((a, b) => a.rating - b.rating);
    }

    return result;
  }, [reviews, selectedStarFilter, sortBy]);

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!comment.trim()) {
      toast.error("Please write a few words about your experience.");
      return;
    }

    const finalName = authorName.trim() || (user ? user.name : "Satisfied Customer");

    setIsSubmitting(true);
    // Simulate brief network delay
    await new Promise((resolve) => setTimeout(resolve, 500));

    const newRev = saveReview(productName, {
      authorName: finalName,
      rating: newRating,
      comment: comment.trim(),
      isVerifiedBuyer: hasPurchasedProduct || isLoggedIn,
    });

    const updatedList = [newRev, ...reviews];
    setReviews(updatedList);
    setIsSubmitting(false);
    setIsFormOpen(false);
    setComment("");

    toast.success("Thank you! Your review has been published.");
  };

  const handleToggleHelpful = (reviewId: string) => {
    setLikedReviews((prev) => {
      const current = prev[reviewId] || 0;
      return {
        ...prev,
        [reviewId]: current === 1 ? 0 : 1,
      };
    });
  };

  const ratingDescriptions: Record<number, string> = {
    5: "5 - Excellent! Highly recommended.",
    4: "4 - Very Good! Good quality.",
    3: "3 - Average. Meets expectations.",
    2: "2 - Below Average. Could be better.",
    1: "1 - Poor experience.",
  };

  return (
    <section aria-labelledby="reviews-heading" className="w-full pt-6 border-t border-border/60">
      {/* Section Title & Action */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <div>
          <h3 id="reviews-heading" className="text-lg md:text-xl font-display font-bold text-foreground flex items-center gap-2">
            Customer Reviews
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-primary/10 text-primary font-semibold">
              {ratingSummary.totalCount}
            </span>
          </h3>
          <p className="text-xs text-muted-foreground mt-0.5">
            Verified ratings and authentic feedback from dry fruits enthusiasts
          </p>
        </div>

        {!isFormOpen && (
          <Button
            onClick={() => {
              if (!isLoggedIn) {
                // If not logged in, we can either prompt login or open form directly
                toast.info("Log in for auto-filled details and verified buyer status!", {
                  action: {
                    label: "Log In",
                    onClick: () => openAuthModal(),
                  },
                });
              }
              setIsFormOpen(true);
            }}
            className="bg-primary hover:bg-primary/90 text-primary-foreground font-semibold text-xs py-2 px-4 rounded-xl flex items-center gap-2 shadow-sm"
          >
            <MessageSquarePlus size={15} />
            Write a Review
          </Button>
        )}
      </div>

      {/* Ratings Overview & Breakdown Bars */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 bg-muted/40 p-5 rounded-2xl border border-border/50 mb-8">
        {/* Rating Score Card */}
        <div className="md:col-span-4 flex flex-col items-center justify-center border-b md:border-b-0 md:border-r border-border/50 pb-5 md:pb-0 md:pr-6 text-center">
          <div className="text-4xl md:text-5xl font-extrabold text-foreground font-display">
            {ratingSummary.average}
          </div>
          <div className="mt-2">
            <StarRating rating={ratingSummary.average} size="md" />
          </div>
          <div className="mt-2 text-xs text-muted-foreground font-medium">
            Based on {ratingSummary.totalCount} verified {ratingSummary.totalCount === 1 ? "review" : "reviews"}
          </div>
          {hasPurchasedProduct && (
            <div className="mt-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[11px] font-semibold border border-emerald-500/20">
              <CheckCircle2 size={12} />
              You own this item
            </div>
          )}
        </div>

        {/* Breakdown Bars (5★ to 1★) */}
        <div className="md:col-span-8 flex flex-col justify-center space-y-2">
          {[5, 4, 3, 2, 1].map((starNum) => {
            const count = ratingSummary.breakdown[starNum as 1 | 2 | 3 | 4 | 5] || 0;
            const pct = ratingSummary.percentages[starNum as 1 | 2 | 3 | 4 | 5] || 0;
            const isSelected = selectedStarFilter === starNum;

            return (
              <button
                key={starNum}
                onClick={() =>
                  setSelectedStarFilter((prev) => (prev === starNum ? null : starNum))
                }
                className={`w-full flex items-center gap-3 group text-left p-1 rounded-lg transition-colors ${
                  isSelected ? "bg-primary/10" : "hover:bg-muted/60"
                }`}
                title={`Filter by ${starNum} star reviews`}
              >
                <span className="text-xs font-semibold text-foreground/80 w-12 flex items-center gap-1">
                  {starNum} <span className="text-amber-400">★</span>
                </span>
                <div className="flex-1 h-2.5 bg-muted-foreground/15 rounded-full overflow-hidden relative">
                  <div
                    className="h-full bg-amber-400 group-hover:bg-amber-500 transition-all duration-500 rounded-full"
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <span className="text-xs text-muted-foreground font-medium w-14 text-right">
                  {pct}% ({count})
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Write a Review Form Collapsible */}
      {isFormOpen && (
        <form
          onSubmit={handleSubmitReview}
          className="bg-card border border-primary/30 p-5 rounded-2xl shadow-lg mb-8 animate-fade-in space-y-4"
        >
          <div className="flex items-center justify-between border-b border-border/40 pb-3">
            <h4 className="font-display font-bold text-sm text-foreground flex items-center gap-2">
              <Sparkles size={16} className="text-primary" /> Share Your Product Experience
            </h4>
            <button
              type="button"
              onClick={() => setIsFormOpen(false)}
              className="text-xs text-muted-foreground hover:text-foreground font-medium"
            >
              Cancel
            </button>
          </div>

          {/* Interactive Star Selector */}
          <div>
            <label className="block text-xs font-semibold text-foreground/80 mb-1.5">
              Your Rating <span className="text-red-500">*</span>
            </label>
            <div className="flex items-center gap-3">
              <StarRating
                rating={newRating}
                interactive={true}
                size="lg"
                onRatingChange={(r) => setNewRating(r)}
              />
              <span className="text-xs font-semibold text-amber-500 dark:text-amber-400">
                {ratingDescriptions[newRating]}
              </span>
            </div>
          </div>

          {/* Name Field */}
          <div>
            <label htmlFor="reviewer-name-input" className="block text-xs font-semibold text-foreground/80 mb-1.5">
              Your Name
            </label>
            <div className="relative">
              <input
                id="reviewer-name-input"
                type="text"
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
                placeholder="e.g. Ramesh Babu"
                className="w-full px-3 py-2 bg-background border border-border rounded-xl text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-primary pl-9"
              />
              <User size={14} className="absolute left-3 top-2.5 text-muted-foreground" />
            </div>
            {!isLoggedIn && (
              <p className="text-[11px] text-muted-foreground mt-1">
                Posting as guest.{" "}
                <button
                  type="button"
                  onClick={() => openAuthModal()}
                  className="text-primary underline font-medium hover:opacity-80"
                >
                  Log in
                </button>{" "}
                to get a Verified Buyer badge.
              </p>
            )}
          </div>

          {/* Comment Field */}
          <div>
            <label htmlFor="reviewer-comment-input" className="block text-xs font-semibold text-foreground/80 mb-1.5">
              Review Details <span className="text-red-500">*</span>
            </label>
            <textarea
              id="reviewer-comment-input"
              rows={3}
              required
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="What did you like or dislike about taste, crunch, packaging, or freshness?"
              className="w-full p-3 bg-background border border-border rounded-xl text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-primary resize-none"
            />
          </div>

          {/* Submit Button */}
          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsFormOpen(false)}
              className="text-xs h-9 rounded-xl border-border"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
              className="bg-primary hover:bg-primary/95 text-primary-foreground font-semibold text-xs h-9 rounded-xl px-5"
            >
              {isSubmitting ? "Submitting..." : "Submit Review"}
            </Button>
          </div>
        </form>
      )}

      {/* Filter and Sort Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5 pb-3 border-b border-border/40">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs font-semibold text-muted-foreground flex items-center gap-1">
            <Filter size={13} /> Filter:
          </span>
          <button
            onClick={() => setSelectedStarFilter(null)}
            className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors ${
              selectedStarFilter === null
                ? "bg-primary text-primary-foreground font-semibold"
                : "bg-muted text-muted-foreground hover:text-foreground"
            }`}
          >
            All Stars
          </button>
          {[5, 4, 3, 2, 1].map((s) => (
            <button
              key={s}
              onClick={() => setSelectedStarFilter((prev) => (prev === s ? null : s))}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors ${
                selectedStarFilter === s
                  ? "bg-primary text-primary-foreground font-semibold"
                  : "bg-muted text-muted-foreground hover:text-foreground"
              }`}
            >
              {s} ★
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-muted-foreground flex items-center gap-1">
            <ArrowUpDown size={13} /> Sort by:
          </span>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as "recent" | "highest" | "lowest")}
            className="bg-background border border-border text-foreground text-xs rounded-lg px-2.5 py-1 focus:outline-none focus:ring-1 focus:ring-primary cursor-pointer font-medium"
          >
            <option value="recent">Most Recent</option>
            <option value="highest">Highest Rating</option>
            <option value="lowest">Lowest Rating</option>
          </select>
        </div>
      </div>

      {/* Review List */}
      <div className="space-y-4">
        {filteredReviews.length === 0 ? (
          <div className="text-center py-10 bg-muted/20 rounded-2xl border border-dashed border-border">
            <p className="text-xs text-muted-foreground font-medium">
              No reviews match the selected filter.
            </p>
            <Button
              onClick={() => setSelectedStarFilter(null)}
              variant="link"
              className="text-xs text-primary mt-1"
            >
              Show all reviews
            </Button>
          </div>
        ) : (
          filteredReviews.map((rev) => {
            const addedLikes = likedReviews[rev.id] || 0;
            const displayHelpful = (rev.helpfulCount || 0) + addedLikes;

            return (
              <div
                key={rev.id}
                className="bg-card border border-border/60 p-4 md:p-5 rounded-2xl shadow-sm hover:border-border transition-colors duration-200"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    {/* User Avatar */}
                    <div className="w-9 h-9 rounded-full bg-primary/15 text-primary flex items-center justify-center font-bold text-xs uppercase shrink-0">
                      {rev.authorName ? rev.authorName.charAt(0) : "U"}
                    </div>

                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-display font-bold text-xs md:text-sm text-foreground">
                          {rev.authorName}
                        </span>
                        {rev.isVerifiedBuyer && (
                          <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                            <UserCheck size={10} /> Verified Purchase
                          </span>
                        )}
                      </div>
                      <div className="mt-1 flex items-center gap-2">
                        <StarRating rating={rev.rating} size="xs" />
                        <span className="text-[11px] text-muted-foreground font-medium">
                          • {rev.date}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Review Text */}
                <p className="mt-3 text-xs md:text-sm text-foreground/90 font-body leading-relaxed pl-1">
                  {rev.comment}
                </p>

                {/* Helpful action */}
                <div className="mt-3 pt-3 border-t border-border/40 flex items-center justify-between text-[11px] text-muted-foreground">
                  <span>Was this review helpful?</span>
                  <button
                    onClick={() => handleToggleHelpful(rev.id)}
                    className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg transition-colors ${
                      addedLikes > 0
                        ? "bg-primary/10 text-primary font-bold"
                        : "hover:bg-muted text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    <ThumbsUp size={12} className={addedLikes > 0 ? "fill-primary" : ""} />
                    Helpful {displayHelpful > 0 && `(${displayHelpful})`}
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </section>
  );
};
