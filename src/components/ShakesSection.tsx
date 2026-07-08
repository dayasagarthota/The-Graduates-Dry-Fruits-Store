import ProductCard from "./ProductCard";
import { shakeItems, ProductItem } from "@/lib/products";

interface ShakesSectionProps {
  onProductClick: (product: ProductItem) => void;
}

const ShakesSection = ({ onProductClick }: ShakesSectionProps) => {
  return (
    <section id="shakes" className="py-16 md:py-24 gradient-warm-bg">
      <div className="container mx-auto px-4 md:px-8">
        <div className="text-center mb-12 md:mb-16">
          <span className="badge-gold mb-4 inline-block">Refreshing</span>
          <h2 className="section-title mt-4">
            Dry Fruit Shakes & Milk Shakes
          </h2>
          <p className="mt-3 font-body text-muted-foreground max-w-xl mx-auto">
            Creamy, rich shakes blended with premium dry fruits and fresh milk
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 md:gap-6">
          {shakeItems.map((item, index) => (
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

export default ShakesSection;
