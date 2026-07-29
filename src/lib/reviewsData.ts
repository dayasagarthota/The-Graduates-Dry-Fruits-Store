export interface Review {
  id: string;
  productId: string;
  authorName: string;
  rating: number; // 1 to 5
  comment: string;
  date: string; // Formatted date string
  timestamp: number; // Date.now() for sorting
  isVerifiedBuyer?: boolean;
  helpfulCount?: number;
}

export interface RatingSummary {
  average: number; // e.g. 4.8
  totalCount: number;
  breakdown: {
    5: number;
    4: number;
    3: number;
    2: number;
    1: number;
  };
  percentages: {
    5: number;
    4: number;
    3: number;
    2: number;
    1: number;
  };
}

export const getProductId = (name: string): string => {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
};

// Initial seed reviews for demonstration
const defaultSeedReviews: Record<string, Review[]> = {
  almonds: [
    {
      id: "seed-alm-1",
      productId: "almonds",
      authorName: "Rajesh Kumar",
      rating: 5,
      comment: "Exceptionally crisp and fresh almonds! Packing was top notch and zero broken nuts.",
      date: "July 20, 2026",
      timestamp: Date.now() - 7 * 86400000,
      isVerifiedBuyer: true,
      helpfulCount: 8,
    },
    {
      id: "seed-alm-2",
      productId: "almonds",
      authorName: "Ananya Reddy",
      rating: 5,
      comment: "Super high quality California almonds. Great value for money, ordering again for sure!",
      date: "July 15, 2026",
      timestamp: Date.now() - 12 * 86400000,
      isVerifiedBuyer: true,
      helpfulCount: 4,
    },
    {
      id: "seed-alm-3",
      productId: "almonds",
      authorName: "Vikram Sharma",
      rating: 4,
      comment: "Very good quality nuts, good crunch and rich taste. Delivery took 2 days.",
      date: "July 10, 2026",
      timestamp: Date.now() - 17 * 86400000,
      isVerifiedBuyer: true,
      helpfulCount: 2,
    },
  ],
  cashews: [
    {
      id: "seed-cas-1",
      productId: "cashews",
      authorName: "Priya S.",
      rating: 5,
      comment: "Whole W240 cashews, smooth texture and sweet taste. Best cashews I've bought online.",
      date: "July 22, 2026",
      timestamp: Date.now() - 5 * 86400000,
      isVerifiedBuyer: true,
      helpfulCount: 6,
    },
    {
      id: "seed-cas-2",
      productId: "cashews",
      authorName: "Srinivas Rao",
      rating: 4,
      comment: "Great quality, packaged very hygienically. Perfectly sealed container.",
      date: "July 18, 2026",
      timestamp: Date.now() - 9 * 86400000,
      isVerifiedBuyer: true,
      helpfulCount: 1,
    },
  ],
  "avakaya-mango-pickle": [
    {
      id: "seed-avk-1",
      productId: "avakaya-mango-pickle",
      authorName: "Lakshmi Narayana",
      rating: 5,
      comment: "Authentic Andhra home-style flavor! Just like how grandmother makes it with pure sesame oil.",
      date: "July 24, 2026",
      timestamp: Date.now() - 3 * 86400000,
      isVerifiedBuyer: true,
      helpfulCount: 12,
    },
    {
      id: "seed-avk-2",
      productId: "avakaya-mango-pickle",
      authorName: "Kavitha M.",
      rating: 5,
      comment: "Perfect spice level and firm cut mango pieces. Highly recommended!",
      date: "July 19, 2026",
      timestamp: Date.now() - 8 * 86400000,
      isVerifiedBuyer: true,
      helpfulCount: 5,
    },
  ],
  "dry-fruit-shake": [
    {
      id: "seed-shk-1",
      productId: "dry-fruit-shake",
      authorName: "Rahul Verma",
      rating: 5,
      comment: "Thick, rich, and filled with real chopped nuts. Extremely satisfying post-workout drink!",
      date: "July 25, 2026",
      timestamp: Date.now() - 2 * 86400000,
      isVerifiedBuyer: true,
      helpfulCount: 3,
    },
  ],
};

// Generic seed fallback generator for products without specific reviews
const generateGenericReviews = (productName: string): Review[] => {
  const pid = getProductId(productName);
  return [
    {
      id: `gen-1-${pid}`,
      productId: pid,
      authorName: "Suresh P.",
      rating: 5,
      comment: `Extremely fresh ${productName.toLowerCase()}. Great taste, authentic quality and very prompt delivery!`,
      date: "July 18, 2026",
      timestamp: Date.now() - 9 * 86400000,
      isVerifiedBuyer: true,
      helpfulCount: 5,
    },
    {
      id: `gen-2-${pid}`,
      productId: pid,
      authorName: "Meenakshi K.",
      rating: 4,
      comment: "Very pleased with the quality and packaging. Fresh ingredients and delicious flavor.",
      date: "July 12, 2026",
      timestamp: Date.now() - 15 * 86400000,
      isVerifiedBuyer: true,
      helpfulCount: 2,
    },
  ];
};

export const getReviews = (productName: string): Review[] => {
  const pid = getProductId(productName);
  const storageKey = `reviews_prod_${pid}`;
  
  const customRaw = localStorage.getItem(storageKey);
  let customReviews: Review[] = customRaw ? JSON.parse(customRaw) : [];

  let baseSeed = defaultSeedReviews[pid];
  if (!baseSeed) {
    baseSeed = generateGenericReviews(productName);
  }

  // Combine custom reviews (first) and seed reviews
  const allReviews = [...customReviews, ...baseSeed];
  return allReviews;
};

export const saveReview = (
  productName: string,
  newReviewData: Omit<Review, "id" | "productId" | "date" | "timestamp">
): Review => {
  const pid = getProductId(productName);
  const storageKey = `reviews_prod_${pid}`;

  const customRaw = localStorage.getItem(storageKey);
  const customReviews: Review[] = customRaw ? JSON.parse(customRaw) : [];

  const newReview: Review = {
    ...newReviewData,
    id: `rev-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
    productId: pid,
    date: new Date().toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    }),
    timestamp: Date.now(),
    helpfulCount: 0,
  };

  customReviews.unshift(newReview);
  localStorage.setItem(storageKey, JSON.stringify(customReviews));

  return newReview;
};

export const computeRatingSummary = (reviews: Review[]): RatingSummary => {
  const breakdown = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
  let totalSum = 0;

  reviews.forEach((r) => {
    const rInt = Math.max(1, Math.min(5, Math.round(r.rating))) as 1 | 2 | 3 | 4 | 5;
    breakdown[rInt] = (breakdown[rInt] || 0) + 1;
    totalSum += r.rating;
  });

  const totalCount = reviews.length;
  const average = totalCount > 0 ? parseFloat((totalSum / totalCount).toFixed(1)) : 5.0;

  const percentages = {
    5: totalCount > 0 ? Math.round((breakdown[5] / totalCount) * 100) : 0,
    4: totalCount > 0 ? Math.round((breakdown[4] / totalCount) * 100) : 0,
    3: totalCount > 0 ? Math.round((breakdown[3] / totalCount) * 100) : 0,
    2: totalCount > 0 ? Math.round((breakdown[2] / totalCount) * 100) : 0,
    1: totalCount > 0 ? Math.round((breakdown[1] / totalCount) * 100) : 0,
  };

  return {
    average,
    totalCount,
    breakdown,
    percentages,
  };
};
