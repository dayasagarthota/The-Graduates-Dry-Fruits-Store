import ProductCard from "./ProductCard";
import avakayaPickle from "@/assets/avakaya_pickle.png";
import tomatoPickle from "@/assets/tomato_pickle.png";
import garlicPickle from "@/assets/garlic_pickle.png";
import redChilliPickle from "@/assets/red_chilli.png";
import lemonPickle from "@/assets/lemon_pickle.png";
import gonguraPickle from "@/assets/gongura.jpg";


const pickleItems = [
  {
    name: "Avakaya (Mango) Pickle",
    price: "₹180 / 250g",
    image: avakayaPickle,
  },
  {
    name: "Tomato Pickle",
    price: "₹150 / 250g",
    image: tomatoPickle,
  },
  {
    name: "Garlic Pickle",
    price: "₹200 / 250g",
    image: garlicPickle,
  },
  {
    name: "Red Chilli Pickle (Pandu Mirchi)",
    price: "₹180 / 250g",
    image: redChilliPickle,
  },
  {
    name: "Lemon Pickle",
    price: "₹140 / 250g",
    image: lemonPickle,
  },
  {
    name: "Gongura Pickle",
    price: "₹160 / 250g",
    image: gonguraPickle,
  },
];


const PicklesSection = () => {
  return (
    <section id="pickles" className="py-16 md:py-24">
      <div className="container mx-auto px-4 md:px-8">
        <div className="text-center mb-12 md:mb-16">
          <span className="badge-gold mb-4 inline-block">Traditional &amp; Spicy</span>
          <h2 className="section-title mt-4">Home Made Pickles</h2>
          <p className="mt-3 font-body text-muted-foreground max-w-xl mx-auto">
            Aromatic, authentic, and spicy home-style pickles made with premium spices and cold-pressed oils
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 md:gap-6">
          {pickleItems.map((item, index) => (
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

export default PicklesSection;
