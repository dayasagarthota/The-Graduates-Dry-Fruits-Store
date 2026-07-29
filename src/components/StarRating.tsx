import React, { useState } from "react";
import { Star } from "lucide-react";

interface StarRatingProps {
  rating: number; // 0 to 5 (can be decimal like 4.8)
  maxStars?: number;
  size?: "xs" | "sm" | "md" | "lg";
  interactive?: boolean;
  onRatingChange?: (newRating: number) => void;
  showScore?: boolean;
  totalReviews?: number;
  className?: string;
}

export const StarRating: React.FC<StarRatingProps> = ({
  rating,
  maxStars = 5,
  size = "sm",
  interactive = false,
  onRatingChange,
  showScore = false,
  totalReviews,
  className = "",
}) => {
  const [hoverRating, setHoverRating] = useState<number | null>(null);

  const starSizes = {
    xs: 12,
    sm: 15,
    md: 18,
    lg: 24,
  };

  const starPixelSize = starSizes[size] || 15;

  const currentDisplayRating = hoverRating !== null ? hoverRating : rating;

  return (
    <div className={`inline-flex items-center gap-1.5 ${className}`}>
      <div
        className="flex items-center gap-0.5"
        role={interactive ? "radiogroup" : "img"}
        aria-label={interactive ? "Select rating" : `Rating: ${rating} out of 5 stars`}
      >
        {Array.from({ length: maxStars }).map((_, index) => {
          const starValue = index + 1;
          const isFilled = currentDisplayRating >= starValue;
          const isHalf = !isFilled && currentDisplayRating > index && currentDisplayRating < starValue;

          if (interactive) {
            return (
              <button
                key={index}
                type="button"
                role="radio"
                aria-checked={rating === starValue}
                aria-label={`${starValue} star${starValue > 1 ? "s" : ""}`}
                onClick={() => onRatingChange?.(starValue)}
                onMouseEnter={() => setHoverRating(starValue)}
                onMouseLeave={() => setHoverRating(null)}
                className="p-0.5 transition-transform duration-150 hover:scale-125 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-full cursor-pointer text-amber-400"
              >
                <Star
                  size={starPixelSize}
                  className={`${
                    starValue <= (hoverRating ?? rating)
                      ? "fill-amber-400 text-amber-400"
                      : "fill-transparent text-muted-foreground/40"
                  } transition-colors duration-150`}
                />
              </button>
            );
          }

          return (
            <div key={index} className="relative inline-block text-amber-400">
              {isHalf ? (
                <div className="relative">
                  <Star size={starPixelSize} className="fill-transparent text-muted-foreground/30" />
                  <div className="absolute inset-0 overflow-hidden w-1/2">
                    <Star size={starPixelSize} className="fill-amber-400 text-amber-400" />
                  </div>
                </div>
              ) : (
                <Star
                  size={starPixelSize}
                  className={
                    isFilled
                      ? "fill-amber-400 text-amber-400"
                      : "fill-transparent text-muted-foreground/30"
                  }
                />
              )}
            </div>
          );
        })}
      </div>

      {showScore && (
        <span className="font-semibold text-foreground text-xs md:text-sm ml-0.5">
          {rating.toFixed(1)}
        </span>
      )}

      {totalReviews !== undefined && (
        <span className="text-xs text-muted-foreground font-normal">
          ({totalReviews} {totalReviews === 1 ? "review" : "reviews"})
        </span>
      )}
    </div>
  );
};
