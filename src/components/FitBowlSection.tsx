import ProductCard from "./ProductCard";
import { fitBowlItems, ProductItem } from "@/lib/products";

interface FitBowlSectionProps {
  onProductClick: (product: ProductItem) => void;
}

const FitBowlSection = ({ onProductClick }: FitBowlSectionProps) => {
  return (
    <section id="fitbowl" className="py-16 md:py-24 gradient-warm-bg">
      <div className="container mx-auto px-4 md:px-8">
        <div className="text-center mb-12 md:mb-16">
          <span className="badge-gold mb-4 inline-block">Healthy & Fresh</span>
          <h2 className="section-title mt-4">Junnu's Fit Bowl</h2>
          <p className="mt-3 font-body text-muted-foreground max-w-xl mx-auto">
            Fresh, nutritious bowls made with the finest ingredients for your
            daily dose of health
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
          {fitBowlItems.map((item, index) => (
            <ProductCard
              key={item.name}
              image={item.image}
              name={item.name}
              delay={index}
              onClick={() => onProductClick(item)}
            />
          ))}
        </div>
      </div>
    </section>
  );
};

export default FitBowlSection;
