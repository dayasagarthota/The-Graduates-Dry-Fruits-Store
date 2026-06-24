import ProductCard from "./ProductCard";

const shakeItems = [
  {
    name: "Dry Fruit Shake",
    price: "₹120",
    image: "https://plus.unsplash.com/premium_photo-1663091544172-794c537af00c?w=400&h=400&fit=crop",
  },
  {
    name: "Badam Milk",
    price: "₹100",
    image: "https://images.unsplash.com/photo-1616429266184-7455498d96db?w=400&h=400&fit=crop",
  },
  {
    name: "Cashew Shake",
    price: "₹130",
    image: "https://images.unsplash.com/photo-1624781740834-fbfbf5fd221a?w=400&h=400&fit=crop",
  },
  {
    name: "Chocolate Milk Shake",
    price: "₹110",
    image: "https://images.unsplash.com/photo-1563805042-7684c019e1cb?w=400&h=400&fit=crop",
  },
  {
    name: "Banana Shake",
    price: "₹90",
    image: "https://plus.unsplash.com/premium_photo-1695035006916-bb85c139c70c?w=400&h=400&fit=crop",
  },
  {
    name: "RAGI AMBALI ",
    price: "₹50",
    image: "https://images.unsplash.com/photo-1586985289071-36f62f55ce44?w=400&h=400&fit=crop",
  },
];

const ShakesSection = () => {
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
            />
          ))}
        </div>
      </div>
    </section>
  );
};

export default ShakesSection;
