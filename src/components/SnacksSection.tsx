import ProductCard from "./ProductCard";
import { snackItems, ProductItem } from "@/lib/products";

interface SnacksSectionProps {
  onProductClick: (product: ProductItem) => void;
}

const SnacksSection = ({ onProductClick }: SnacksSectionProps) => {
  return (
    <section id="snacks" className="py-16 md:py-24 gradient-warm-bg">
      <div className="container mx-auto px-4 md:px-8">
        <div className="text-center mb-12 md:mb-16">
          <span className="badge-gold mb-4 inline-block">Traditional &amp; Crispy</span>
          <h2 className="section-title mt-4">Traditional Telugu Snacks</h2>
          <p className="mt-3 font-body text-muted-foreground max-w-xl mx-auto">
            Crispy, delicious, and authentic home-style snacks prepared using traditional methods and fresh ingredients
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
          {snackItems.map((item, index) => (
            <ProductCard
              key={item.name}
              image={item.image}
              name={item.name}
              price={item.price}
              delay={index}
              onClick={() => onProductClick(item)}
            />
          ))}
        </div>
      </div>
    </section>
  );
};

export default SnacksSection;
