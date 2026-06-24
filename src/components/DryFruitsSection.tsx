import ProductCard from "./ProductCard";
import figsAnjeer from "@/assets/figs_anjeer.jpg";
import driedApricots from "@/assets/dried_apricots.jpg";
import prunes from "@/assets/prunes.jpg";
import makhana from "@/assets/makhana.jpg";
import dryCoconut from "@/assets/dry_coconut.jpg";
import hazelnuts from "@/assets/hazelnuts.jpg";
import brazilNuts from "@/assets/brazil_nuts.jpg";
import pecans from "@/assets/pecans.jpg";
import macadamiaNuts from "@/assets/macadamia_nuts.jpg";
import pineNuts from "@/assets/pine_nuts.jpg";
import driedCranberries from "@/assets/dried_cranberries.jpg";
import driedBlueberries from "@/assets/dried_blueberries.jpg";

const dryFruitItems = [
  {
    name: "Almonds",
    price: "₹850 / kg",
    // Brown almonds pile — verified working
    image: "https://images.unsplash.com/photo-1631815333332-e3ffb24e2bf8?w=400&h=400&fit=crop",
  },
  {
    name: "Cashews",
    price: "₹950 / kg",
    // Cashew nuts — verified working
    image: "https://images.unsplash.com/photo-1686721635283-70e6344183e1?w=400&h=400&fit=crop",
  },
  {
    name: "Pistachios",
    price: "₹1200 / kg",
    // Pistachio nuts — verified working
    image: "https://images.unsplash.com/photo-1704079662049-d00890d21a69?w=400&h=400&fit=crop",
  },
  {
    name: "Walnuts",
    price: "₹700 / kg",
    // Walnuts shelled — verified working
    image: "https://plus.unsplash.com/premium_photo-1668445359112-be8257306454?w=400&h=400&fit=crop",
  },
  {
    name: "Dates",
    price: "₹450 / kg",
    // Medjool dates — verified working
    image: "https://images.unsplash.com/photo-1614061811858-dde54a522f5e?w=400&h=400&fit=crop",
  },
  {
    name: "Raisins",
    price: "₹350 / kg",
    // Dried raisins — verified working
    image: "https://images.unsplash.com/photo-1608842850202-06e70ead4c10?w=400&h=400&fit=crop",
  },
  {
    name: "Figs (Anjeer)",
    price: "₹980 / kg",
    image: figsAnjeer,
  },
  {
    name: "Dried Apricots",
    price: "₹750 / kg",
    image: driedApricots,
  },
  {
    name: "Prunes",
    price: "₹650 / kg",
    image: prunes,
  },
  {
    name: "Makhana (Fox Nuts)",
    price: "₹550 / kg",
    image: makhana,
  },
  {
    name: "Dry Coconut",
    price: "₹240 / kg",
    image: dryCoconut,
  },
  {
    name: "Hazelnuts",
    price: "₹1100 / kg",
    image: hazelnuts,
  },
  {
    name: "Brazil Nuts",
    price: "₹1500 / kg",
    image: brazilNuts,
  },
  {
    name: "Pecans",
    price: "₹1400 / kg",
    image: pecans,
  },
  {
    name: "Macadamia Nuts",
    price: "₹1900 / kg",
    image: macadamiaNuts,
  },
  {
    name: "Pine Nuts",
    price: "₹3500 / kg",
    image: pineNuts,
  },
  {
    name: "Dried Cranberries",
    price: "₹600 / kg",
    image: driedCranberries,
  },
  {
    name: "Dried Blueberries",
    price: "₹950 / kg",
    image: driedBlueberries,
  },
];


const DryFruitsSection = () => {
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
            />
          ))}
        </div>
      </div>
    </section>
  );
};

export default DryFruitsSection;
