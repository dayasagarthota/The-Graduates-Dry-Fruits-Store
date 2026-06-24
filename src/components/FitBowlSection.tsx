import ProductCard from "./ProductCard";

const fitBowlItems = [
  {
    name: "Apple Slices",
    image: "https://plus.unsplash.com/premium_photo-1724849289030-421020ee0e6f?w=400&h=400&fit=crop",
  },
  {
    name: "Kiwi Chunks",
    image: "https://images.unsplash.com/photo-1669144454748-3da6e223c386?w=400&h=400&fit=crop",
  },
  {
    name: "Sprouts",
    image: "https://images.unsplash.com/photo-1600190909161-44abaa7d45f8?w=400&h=400&fit=crop",
  },
  {
    name: "Boiled Chana",
    image: "https://plus.unsplash.com/premium_photo-1674025749234-9f75ffe9a8ef?w=400&h=400&fit=crop",
  },
  {
    name: "Watermelon Cubes",
    image: "https://images.unsplash.com/photo-1587921142635-459150da9f29?w=400&h=400&fit=crop",
  },
  {
    name: "Pineapple Chunks",
    image: "https://plus.unsplash.com/premium_photo-1675237625806-d6258a9bb40e?w=400&h=400&fit=crop",
  },
  {
    name: "Dragon Fruit Slices",
    image: "https://images.unsplash.com/photo-1676630034199-ae499d5c4c1c?w=400&h=400&fit=crop",
  },
];

const FitBowlSection = () => {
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
            />
          ))}
        </div>
      </div>
    </section>
  );
};

export default FitBowlSection;
