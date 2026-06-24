import ProductCard from "./ProductCard";
import chegodilu from "@/assets/chegodilu.png";
import senagaVundalu from "@/assets/senaga_vundalu.png";
import sakinalu from "@/assets/sakinalu.png";
import jantikalu from "@/assets/jantikalu.png";
import murukulu from "@/assets/murukulu.png";
import karappusa from "@/assets/karappusa.png";
import chekkalu from "@/assets/chekkalu.png";
import palliVundalu from "@/assets/palli_vundalu.jpg";
import nuvvulaVundalu from "@/assets/nuvvula_vundalu.jpg";
import atukulaVundalu from "@/assets/atukula_vundalu.jpg";
import kajjikayalu from "@/assets/kajjikayalu.jpg";
import gavvalu from "@/assets/gavvalu.jpg";
import diamondCuts from "@/assets/diamond_cuts.jpg";
import minapaGarelu from "@/assets/minapa_garelu.jpg";
import alasandaVada from "@/assets/alasanda_vada.jpg";
import masalaVada from "@/assets/masala_vada.jpg";

const snackItems = [
  {
    name: "Chegodilu",
    price: "₹90 / 250g",
    image: chegodilu,
  },
  {
    name: "Senaga Vundalu",
    price: "₹100 / 250g",
    image: senagaVundalu,
  },
  {
    name: "Sakinalu",
    price: "₹110 / 250g",
    image: sakinalu,
  },
  {
    name: "Jantikalu",
    price: "₹90 / 250g",
    image: jantikalu,
  },
  {
    name: "Murukulu",
    price: "₹95 / 250g",
    image: murukulu,
  },
  {
    name: "Karappusa",
    price: "₹85 / 250g",
    image: karappusa,
  },
  {
    name: "Chekkalu",
    price: "₹95 / 250g",
    image: chekkalu,
  },
  {
    name: "Palli Vundalu",
    price: "₹90 / 250g",
    image: palliVundalu,
  },
  {
    name: "Nuvvula Vundalu",
    price: "₹100 / 250g",
    image: nuvvulaVundalu,
  },
  {
    name: "Atukula Vundalu",
    price: "₹85 / 250g",
    image: atukulaVundalu,
  },
  {
    name: "Kajjikayalu",
    price: "₹120 / 250g",
    image: kajjikayalu,
  },
  {
    name: "Gavvalu",
    price: "₹100 / 250g",
    image: gavvalu,
  },
  {
    name: "Diamond Cuts",
    price: "₹80 / 250g",
    image: diamondCuts,
  },
  {
    name: "Minapa Garelu",
    price: "₹60 / 4 pcs",
    image: minapaGarelu,
  },
  {
    name: "Alasanda Vada",
    price: "₹60 / 4 pcs",
    image: alasandaVada,
  },
  {
    name: "Masala Vada",
    price: "₹50 / 4 pcs",
    image: masalaVada,
  },
];


const SnacksSection = () => {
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
            />
          ))}
        </div>
      </div>
    </section>
  );
};

export default SnacksSection;
