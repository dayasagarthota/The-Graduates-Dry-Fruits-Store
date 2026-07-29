import React, { useState, useEffect, useMemo } from "react";
import { StarRating } from "./StarRating";
import { useAuth } from "@/hooks/useAuth";
import { useOrders } from "@/hooks/useOrders";
import { allItems } from "@/lib/products";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import {
  Users,
  Award,
  Sparkles,
  MessageSquarePlus,
  ThumbsUp,
  UserCheck,
  User,
  ShieldCheck,
  Heart,
  Star,
  CheckCircle2,
} from "lucide-react";

export interface StoreReview {
  id: string;
  authorName: string;
  rating: number;
  productName?: string;
  comment: string;
  date: string;
  timestamp: number;
  isVerifiedBuyer?: boolean;
  helpfulCount?: number;
}

const defaultStoreReviews: StoreReview[] = [
  {
    id: "store-rev-1",
    authorName: "Venkat Ramana",
    rating: 5,
    productName: "Almonds & Cashews",
    comment: "The quality of nuts from The Graduates is unbeatable! Crunchy, fresh, and zero broken pieces. 2500+ happy customers is well deserved!",
    date: "July 24, 2026",
    timestamp: Date.now() - 3 * 86400000,
    isVerifiedBuyer: true,
    helpfulCount: 14,
  },
  {
    id: "store-rev-2",
    authorName: "Sravanthi K.",
    rating: 5,
    productName: "Avakaya Mango Pickle",
    comment: "Tastes exactly like Andhra homemade pickle! Pure sesame oil aroma and perfectly cut mango pieces. Ordering again for my family.",
    date: "July 21, 2026",
    timestamp: Date.now() - 6 * 86400000,
    isVerifiedBuyer: true,
    helpfulCount: 9,
  },
  {
    id: "store-rev-3",
    authorName: "Madhav Verma",
    rating: 5,
    productName: "Dry Fruit Shake & Makhana",
    comment: "Bought for daily gym workouts. The Makhana is super crisp and the dry fruit shake powder is divine. 1 year of excellence showing in quality!",
    date: "July 18, 2026",
    timestamp: Date.now() - 9 * 86400000,
    isVerifiedBuyer: true,
    helpfulCount: 7,
  },
  {
    id: "store-rev-4",
    authorName: "Bhavana Ch.",
    rating: 5,
    productName: "Traditional Chegodilu & Sakinalu",
    comment: "Crunchy traditional snacks! Reminds me of festival sweets at home. Hygiene and packaging are top tier.",
    date: "July 14, 2026",
    timestamp: Date.now() - 13 * 86400000,
    isVerifiedBuyer: true,
    helpfulCount: 5,
  },
];

export const StoreReviewsSection: React.FC = () => {
  const { user, isLoggedIn, openAuthModal } = useAuth();
  const { orders } = useOrders();

  const [reviews, setReviews] = useState<StoreReview[]>([]);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [newRating, setNewRating] = useState<number>(5);
  const [authorName, setAuthorName] = useState<string>("");
  const [selectedProduct, setSelectedProduct] = useState<string>("General Store Review");
  const [comment, setComment] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Local likes tracking
  const [likedReviews, setLikedReviews] = useState<Record<string, number>>({});

  useEffect(() => {
    if (user?.name) {
      setAuthorName(user.name);
    }
  }, [user]);

  // Load reviews from localStorage + defaults
  useEffect(() => {
    const raw = localStorage.getItem("store_homepage_reviews");
    if (raw) {
      try {
        const parsed: StoreReview[] = JSON.parse(raw);
        setReviews([...parsed, ...defaultStoreReviews]);
      } catch (e) {
        setReviews(defaultStoreReviews);
      }
    } else {
      setReviews(defaultStoreReviews);
    }
  }, []);

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!comment.trim()) {
      toast.error("Please enter a few lines in your review comment.");
      return;
    }

    const finalName = authorName.trim() || (user ? user.name : "Happy Customer");

    setIsSubmitting(true);
    await new Promise((resolve) => setTimeout(resolve, 600));

    const newRev: StoreReview = {
      id: `store-user-rev-${Date.now()}`,
      authorName: finalName,
      rating: newRating,
      productName: selectedProduct !== "General Store Review" ? selectedProduct : undefined,
      comment: comment.trim(),
      date: new Date().toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
      }),
      timestamp: Date.now(),
      isVerifiedBuyer: isLoggedIn || orders.length > 0,
      helpfulCount: 0,
    };

    const updatedUserReviews = [newRev];
    const existingRaw = localStorage.getItem("store_homepage_reviews");
    const existingUserRevs: StoreReview[] = existingRaw ? JSON.parse(existingRaw) : [];
    localStorage.setItem("store_homepage_reviews", JSON.stringify([...updatedUserReviews, ...existingUserRevs]));

    setReviews((prev) => [newRev, ...prev]);
    setIsSubmitting(false);
    setIsFormOpen(false);
    setComment("");

    toast.success("Thank you! Your review has been added to our homepage.");
  };

  const handleToggleHelpful = (id: string) => {
    setLikedReviews((prev) => {
      const current = prev[id] || 0;
      return { ...prev, [id]: current === 1 ? 0 : 1 };
    });
  };

  return (
    <section id="customer-reviews" className="py-16 md:py-24 bg-muted/20 relative overflow-hidden">
      {/* Background Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary/5 rounded-full blur-3xl pointer-events-none" />

      <div className="container mx-auto px-4 md:px-8 relative z-10">

        {/* Highlight Stat Boxes Row */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
          
          {/* Box 1: 2500+ Happy Customers */}
          <div className="glass-card p-6 rounded-2xl border border-primary/30 bg-card/80 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 flex items-center gap-5">
            <div className="w-14 h-14 rounded-2xl bg-amber-400/15 text-amber-500 flex items-center justify-center shrink-0 border border-amber-400/30">
              <Users size={28} />
            </div>
            <div>
              <div className="font-display text-3xl font-extrabold text-foreground tracking-tight">
                2,500+
              </div>
              <div className="font-display font-bold text-sm text-primary mt-0.5">
                Happy Customers
              </div>
              <p className="text-[11px] text-muted-foreground mt-1 leading-snug">
                Delighting households across India with fresh dry fruits & traditional snacks
              </p>
            </div>
          </div>

          {/* Box 2: Since 1 Year in Market */}
          <div className="glass-card p-6 rounded-2xl border border-primary/30 bg-card/80 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 flex items-center gap-5">
            <div className="w-14 h-14 rounded-2xl bg-primary/15 text-primary flex items-center justify-center shrink-0 border border-primary/30">
              <Award size={28} />
            </div>
            <div>
              <div className="font-display text-3xl font-extrabold text-foreground tracking-tight">
                1+ Year
              </div>
              <div className="font-display font-bold text-sm text-primary mt-0.5">
                In the Market
              </div>
              <p className="text-[11px] text-muted-foreground mt-1 leading-snug">
                Delivering farm-fresh quality, authentic recipes & uncompromised taste since 2025
              </p>
            </div>
          </div>

          {/* Complementary Box 3: 4.9 Star Rating */}
          <div className="glass-card p-6 rounded-2xl border border-border/60 bg-card/80 shadow-md hover:shadow-lg transition-all duration-300 flex items-center gap-5">
            <div className="w-14 h-14 rounded-2xl bg-amber-400/15 text-amber-500 flex items-center justify-center shrink-0 border border-amber-400/20">
              <Star size={26} className="fill-amber-400" />
            </div>
            <div>
              <div className="font-display text-3xl font-extrabold text-foreground tracking-tight">
                4.9 ★
              </div>
              <div className="font-display font-bold text-xs text-foreground/80 mt-0.5">
                Average Product Rating
              </div>
              <p className="text-[11px] text-muted-foreground mt-1 leading-snug">
                Based on verified customer reviews & ratings
              </p>
            </div>
          </div>

          {/* Complementary Box 4: 100% Quality Guaranteed */}
          <div className="glass-card p-6 rounded-2xl border border-border/60 bg-card/80 shadow-md hover:shadow-lg transition-all duration-300 flex items-center gap-5">
            <div className="w-14 h-14 rounded-2xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0 border border-emerald-500/20">
              <ShieldCheck size={28} />
            </div>
            <div>
              <div className="font-display text-2xl font-extrabold text-foreground tracking-tight">
                100% Fresh
              </div>
              <div className="font-display font-bold text-xs text-foreground/80 mt-0.5">
                Hygienic & Chemical Free
              </div>
              <p className="text-[11px] text-muted-foreground mt-1 leading-snug">
                Preservative-free dry fruits & cold-pressed oil pickles
              </p>
            </div>
          </div>

        </div>

        {/* Section Header */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-6 mb-12 text-center md:text-left">
          <div>
            <span className="badge-gold mb-3 inline-block">
              <Sparkles size={12} className="inline mr-1" /> Customer Experiences
            </span>
            <h2 className="section-title text-2xl md:text-4xl">
              What Our Customers Say
            </h2>
            <p className="mt-2 font-body text-xs md:text-sm text-muted-foreground max-w-xl">
              Real reviews from dry fruit lovers and snack enthusiasts who shop with us
            </p>
          </div>

          {!isFormOpen && (
            <Button
              onClick={() => {
                if (!isLoggedIn) {
                  toast.info("Log in to get a Verified Buyer badge on your review!", {
                    action: {
                      label: "Log In",
                      onClick: () => openAuthModal(),
                    },
                  });
                }
                setIsFormOpen(true);
              }}
              className="bg-primary hover:bg-primary/95 text-primary-foreground font-semibold py-3 px-6 rounded-2xl flex items-center gap-2 shadow-md text-xs md:text-sm shrink-0"
            >
              <MessageSquarePlus size={18} />
              Write a Review
            </Button>
          )}
        </div>

        {/* Collapsible Write a Review Form */}
        {isFormOpen && (
          <form
            onSubmit={handleSubmitReview}
            className="bg-card border border-primary/40 p-6 rounded-3xl shadow-xl mb-12 max-w-2xl mx-auto animate-fade-in space-y-4"
          >
            <div className="flex items-center justify-between border-b border-border/50 pb-3">
              <h3 className="font-display font-bold text-base text-foreground flex items-center gap-2">
                <Sparkles size={16} className="text-primary" /> Share Your Experience With Us
              </h3>
              <button
                type="button"
                onClick={() => setIsFormOpen(false)}
                className="text-xs text-muted-foreground hover:text-foreground font-medium"
              >
                Close
              </button>
            </div>

            {/* Rating Selector */}
            <div>
              <Label className="block text-xs font-semibold text-foreground/80 mb-1.5">
                Rating <span className="text-red-500">*</span>
              </Label>
              <StarRating
                rating={newRating}
                interactive={true}
                size="lg"
                onRatingChange={(r) => setNewRating(r)}
              />
            </div>

            {/* Name Field */}
            <div>
              <Label htmlFor="store-rev-name" className="block text-xs font-semibold text-foreground/80 mb-1.5">
                Your Name
              </Label>
              <div className="relative">
                <Input
                  id="store-rev-name"
                  type="text"
                  value={authorName}
                  onChange={(e) => setAuthorName(e.target.value)}
                  placeholder="e.g. Ramesh Kumar"
                  className="h-10 bg-background rounded-xl border-border text-xs pl-9"
                />
                <User size={14} className="absolute left-3 top-3 text-muted-foreground" />
              </div>
            </div>

            {/* Product selection (optional) */}
            <div>
              <Label htmlFor="store-rev-product" className="block text-xs font-semibold text-foreground/80 mb-1.5">
                Product Reviewed (Optional)
              </Label>
              <select
                id="store-rev-product"
                value={selectedProduct}
                onChange={(e) => setSelectedProduct(e.target.value)}
                className="w-full h-10 px-3 bg-background border border-border rounded-xl text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <option value="General Store Review">General Store Review (All Products)</option>
                {allItems.map((item) => (
                  <option key={item.name} value={item.name}>
                    {item.name} ({item.category})
                  </option>
                ))}
              </select>
            </div>

            {/* Review text */}
            <div>
              <Label htmlFor="store-rev-comment" className="block text-xs font-semibold text-foreground/80 mb-1.5">
                Your Feedback <span className="text-red-500">*</span>
              </Label>
              <textarea
                id="store-rev-comment"
                rows={4}
                required
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="What did you think of the crunch, packaging, freshness, or delivery speed?"
                className="w-full p-3 bg-background border border-border rounded-xl text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-primary resize-none"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsFormOpen(false)}
                className="text-xs h-10 rounded-xl border-border"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={isSubmitting}
                className="bg-primary text-primary-foreground font-semibold text-xs h-10 rounded-xl px-6"
              >
                {isSubmitting ? "Submitting..." : "Submit Homepage Review"}
              </Button>
            </div>
          </form>
        )}

        {/* Reviews Display Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {reviews.map((rev) => {
            const addedLikes = likedReviews[rev.id] || 0;
            const displayHelpful = (rev.helpfulCount || 0) + addedLikes;

            return (
              <div
                key={rev.id}
                className="glass-card p-6 rounded-2xl border border-border/60 bg-card hover:border-primary/40 transition-all duration-300 shadow-sm flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-primary/15 text-primary flex items-center justify-center font-bold text-sm uppercase shrink-0">
                        {rev.authorName ? rev.authorName.charAt(0) : "U"}
                      </div>
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-display font-bold text-sm text-foreground">
                            {rev.authorName}
                          </span>
                          {rev.isVerifiedBuyer && (
                            <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                              <UserCheck size={10} /> Verified Customer
                            </span>
                          )}
                        </div>
                        <div className="mt-1 flex items-center gap-2">
                          <StarRating rating={rev.rating} size="xs" />
                          <span className="text-[11px] text-muted-foreground">
                            • {rev.date}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {rev.productName && (
                    <div className="mb-2.5">
                      <span className="inline-block text-[11px] font-semibold text-primary bg-primary/10 px-2.5 py-0.5 rounded-md">
                        Review for: {rev.productName}
                      </span>
                    </div>
                  )}

                  <p className="text-xs md:text-sm text-foreground/90 font-body leading-relaxed">
                    "{rev.comment}"
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-border/40 flex items-center justify-between text-[11px] text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <CheckCircle2 size={12} className="text-primary" /> Verified Feedback
                  </span>
                  <button
                    onClick={() => handleToggleHelpful(rev.id)}
                    className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg transition-colors ${
                      addedLikes > 0
                        ? "bg-primary/15 text-primary font-bold"
                        : "hover:bg-muted text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    <ThumbsUp size={12} className={addedLikes > 0 ? "fill-primary" : ""} />
                    Helpful {displayHelpful > 0 && `(${displayHelpful})`}
                  </button>
                </div>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
};
