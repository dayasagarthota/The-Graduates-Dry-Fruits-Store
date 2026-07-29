import { useMemo } from "react";
import { Eye } from "lucide-react";
import { StarRating } from "./StarRating";
import { getReviews, computeRatingSummary } from "@/lib/reviewsData";

interface ProductCardProps {
  image: string;
  name: string;
  price?: string;
  delay?: number;
  onClick?: () => void;
}

const ProductCard = ({ image, name, price, delay = 0, onClick }: ProductCardProps) => {
  const ratingSummary = useMemo(() => {
    const revs = getReviews(name);
    return computeRatingSummary(revs);
  }, [name]);

  return (
    <div
      className="glass-card opacity-0 animate-fade-up group cursor-pointer relative overflow-hidden flex flex-col justify-between"
      style={{ animationDelay: `${delay * 0.1}s` }}
      onClick={onClick}
    >
      <div className="product-image-wrapper aspect-square relative">
        <img
          src={image}
          alt={name}
          className="w-full h-full object-cover"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
          <span className="bg-primary/90 text-primary-foreground p-2 rounded-full shadow-lg transform translate-y-4 group-hover:translate-y-0 transition-all duration-300">
            <Eye size={16} />
          </span>
        </div>
      </div>
      <div className="p-4 md:p-5 flex flex-col justify-between flex-grow">
        <div>
          <h3 className="font-display text-sm md:text-base font-semibold text-foreground group-hover:text-primary transition-colors duration-300 truncate">
            {name}
          </h3>

          <div className="mt-1">
            <StarRating
              rating={ratingSummary.average}
              showScore={true}
              totalReviews={ratingSummary.totalCount}
              size="xs"
            />
          </div>
        </div>

        {price && (
          <p className="mt-2 font-body text-xs md:text-sm font-medium text-gradient-gold">
            {price}
          </p>
        )}
      </div>
    </div>
  );
};

export default ProductCard;

