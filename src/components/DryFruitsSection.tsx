import ProductCard from "./ProductCard";
import { dryFruitItems, ProductItem } from "@/lib/products";

interface DryFruitsSectionProps {
  onProductClick: (product: ProductItem) => void;
}

const DryFruitsSection = ({ onProductClick }: DryFruitsSectionProps) => {
  return (
    <section id="products" className="py-16 md:py-24">
      <div className="container mx-auto px-4 md:px-8">
        <div className="text-center mb-12 md:mb-16">
          <span className="badge-gold mb-4 inline-block">Our Collection</span>
          <h2 className="section-title mt-4">Premium Dry Fruits</h2>
          <p className="mt-3 font-body text-muted-foreground max-w-xl mx-auto">
            Hand-picked, finest quality dry fruits sourced directly from trusted
            farms
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 md:gap-6">
          {dryFruitItems.map((item, index) => (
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

export default DryFruitsSection;
