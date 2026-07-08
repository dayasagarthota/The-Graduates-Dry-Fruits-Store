// Dry fruits assets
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

// Pickles assets
import avakayaPickle from "@/assets/avakaya_pickle.png";
import tomatoPickle from "@/assets/tomato_pickle.png";
import garlicPickle from "@/assets/garlic_pickle.png";
import redChilliPickle from "@/assets/red_chilli.png";
import lemonPickle from "@/assets/lemon_pickle.png";
import gonguraPickle from "@/assets/gongura.jpg";

// Snacks assets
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

export interface ProductItem {
  name: string;
  price?: string;
  image: string;
  category: string;
}

export const dryFruitItems: ProductItem[] = [
  {
    name: "Almonds",
    price: "₹850 / kg",
    image: "https://images.unsplash.com/photo-1631815333332-e3ffb24e2bf8?w=400&h=400&fit=crop",
    category: "Dry Fruits",
  },
  {
    name: "Cashews",
    price: "₹950 / kg",
    image: "https://images.unsplash.com/photo-1686721635283-70e6344183e1?w=400&h=400&fit=crop",
    category: "Dry Fruits",
  },
  {
    name: "Pistachios",
    price: "₹1200 / kg",
    image: "https://images.unsplash.com/photo-1704079662049-d00890d21a69?w=400&h=400&fit=crop",
    category: "Dry Fruits",
  },
  {
    name: "Walnuts",
    price: "₹700 / kg",
    image: "https://plus.unsplash.com/premium_photo-1668445359112-be8257306454?w=400&h=400&fit=crop",
    category: "Dry Fruits",
  },
  {
    name: "Dates",
    price: "₹450 / kg",
    image: "https://images.unsplash.com/photo-1614061811858-dde54a522f5e?w=400&h=400&fit=crop",
    category: "Dry Fruits",
  },
  {
    name: "Raisins",
    price: "₹350 / kg",
    image: "https://images.unsplash.com/photo-1608842850202-06e70ead4c10?w=400&h=400&fit=crop",
    category: "Dry Fruits",
  },
  {
    name: "Figs (Anjeer)",
    price: "₹980 / kg",
    image: figsAnjeer,
    category: "Dry Fruits",
  },
  {
    name: "Dried Apricots",
    price: "₹750 / kg",
    image: driedApricots,
    category: "Dry Fruits",
  },
  {
    name: "Prunes",
    price: "₹650 / kg",
    image: prunes,
    category: "Dry Fruits",
  },
  {
    name: "Makhana (Fox Nuts)",
    price: "₹550 / kg",
    image: makhana,
    category: "Dry Fruits",
  },
  {
    name: "Dry Coconut",
    price: "₹240 / kg",
    image: dryCoconut,
    category: "Dry Fruits",
  },
  {
    name: "Hazelnuts",
    price: "₹1100 / kg",
    image: hazelnuts,
    category: "Dry Fruits",
  },
  {
    name: "Brazil Nuts",
    price: "₹1500 / kg",
    image: brazilNuts,
    category: "Dry Fruits",
  },
  {
    name: "Pecans",
    price: "₹1400 / kg",
    image: pecans,
    category: "Dry Fruits",
  },
  {
    name: "Macadamia Nuts",
    price: "₹1900 / kg",
    image: macadamiaNuts,
    category: "Dry Fruits",
  },
  {
    name: "Pine Nuts",
    price: "₹3500 / kg",
    image: pineNuts,
    category: "Dry Fruits",
  },
  {
    name: "Dried Cranberries",
    price: "₹600 / kg",
    image: driedCranberries,
    category: "Dry Fruits",
  },
  {
    name: "Dried Blueberries",
    price: "₹950 / kg",
    image: driedBlueberries,
    category: "Dry Fruits",
  },
];

export const fitBowlItems: ProductItem[] = [
  {
    name: "Apple Slices",
    image: "https://plus.unsplash.com/premium_photo-1724849289030-421020ee0e6f?w=400&h=400&fit=crop",
    category: "Junnu's Fit Bowl",
  },
  {
    name: "Kiwi Chunks",
    image: "https://images.unsplash.com/photo-1669144454748-3da6e223c386?w=400&h=400&fit=crop",
    category: "Junnu's Fit Bowl",
  },
  {
    name: "Sprouts",
    image: "https://images.unsplash.com/photo-1600190909161-44abaa7d45f8?w=400&h=400&fit=crop",
    category: "Junnu's Fit Bowl",
  },
  {
    name: "Boiled Chana",
    image: "https://plus.unsplash.com/premium_photo-1674025749234-9f75ffe9a8ef?w=400&h=400&fit=crop",
    category: "Junnu's Fit Bowl",
  },
  {
    name: "Watermelon Cubes",
    image: "https://images.unsplash.com/photo-1587921142635-459150da9f29?w=400&h=400&fit=crop",
    category: "Junnu's Fit Bowl",
  },
  {
    name: "Pineapple Chunks",
    image: "https://plus.unsplash.com/premium_photo-1675237625806-d6258a9bb40e?w=400&h=400&fit=crop",
    category: "Junnu's Fit Bowl",
  },
  {
    name: "Dragon Fruit Slices",
    image: "https://images.unsplash.com/photo-1676630034199-ae499d5c4c1c?w=400&h=400&fit=crop",
    category: "Junnu's Fit Bowl",
  },
];

export const shakeItems: ProductItem[] = [
  {
    name: "Dry Fruit Shake",
    price: "₹120",
    image: "https://plus.unsplash.com/premium_photo-1663091544172-794c537af00c?w=400&h=400&fit=crop",
    category: "Dry Fruit Shakes & Milk Shakes",
  },
  {
    name: "Badam Milk",
    price: "₹100",
    image: "https://images.unsplash.com/photo-1616429266184-7455498d96db?w=400&h=400&fit=crop",
    category: "Dry Fruit Shakes & Milk Shakes",
  },
  {
    name: "Cashew Shake",
    price: "₹130",
    image: "https://images.unsplash.com/photo-1624781740834-fbfbf5fd221a?w=400&h=400&fit=crop",
    category: "Dry Fruit Shakes & Milk Shakes",
  },
  {
    name: "Chocolate Milk Shake",
    price: "₹110",
    image: "https://images.unsplash.com/photo-1563805042-7684c019e1cb?w=400&h=400&fit=crop",
    category: "Dry Fruit Shakes & Milk Shakes",
  },
  {
    name: "Banana Shake",
    price: "₹90",
    image: "https://plus.unsplash.com/premium_photo-1695035006916-bb85c139c70c?w=400&h=400&fit=crop",
    category: "Dry Fruit Shakes & Milk Shakes",
  },
  {
    name: "RAGI AMBALI ",
    price: "₹50",
    image: "https://images.unsplash.com/photo-1586985289071-36f62f55ce44?w=400&h=400&fit=crop",
    category: "Dry Fruit Shakes & Milk Shakes",
  },
];

export const pickleItems: ProductItem[] = [
  {
    name: "Avakaya (Mango) Pickle",
    price: "₹180 / 250g",
    image: avakayaPickle,
    category: "Home Made Pickles",
  },
  {
    name: "Tomato Pickle",
    price: "₹150 / 250g",
    image: tomatoPickle,
    category: "Home Made Pickles",
  },
  {
    name: "Garlic Pickle",
    price: "₹200 / 250g",
    image: garlicPickle,
    category: "Home Made Pickles",
  },
  {
    name: "Red Chilli Pickle (Pandu Mirchi)",
    price: "₹180 / 250g",
    image: redChilliPickle,
    category: "Home Made Pickles",
  },
  {
    name: "Lemon Pickle",
    price: "₹140 / 250g",
    image: lemonPickle,
    category: "Home Made Pickles",
  },
  {
    name: "Gongura Pickle",
    price: "₹160 / 250g",
    image: gonguraPickle,
    category: "Home Made Pickles",
  },
];

export const snackItems: ProductItem[] = [
  {
    name: "Chegodilu",
    price: "₹90 / 250g",
    image: chegodilu,
    category: "Traditional Snacks",
  },
  {
    name: "Senaga Vundalu",
    price: "₹100 / 250g",
    image: senagaVundalu,
    category: "Traditional Snacks",
  },
  {
    name: "Sakinalu",
    price: "₹110 / 250g",
    image: sakinalu,
    category: "Traditional Snacks",
  },
  {
    name: "Jantikalu",
    price: "₹90 / 250g",
    image: jantikalu,
    category: "Traditional Snacks",
  },
  {
    name: "Murukulu",
    price: "₹95 / 250g",
    image: murukulu,
    category: "Traditional Snacks",
  },
  {
    name: "Karappusa",
    price: "₹85 / 250g",
    image: karappusa,
    category: "Traditional Snacks",
  },
  {
    name: "Chekkalu",
    price: "₹95 / 250g",
    image: chekkalu,
    category: "Traditional Snacks",
  },
  {
    name: "Palli Vundalu",
    price: "₹90 / 250g",
    image: palliVundalu,
    category: "Traditional Snacks",
  },
  {
    name: "Nuvvula Vundalu",
    price: "₹100 / 250g",
    image: nuvvulaVundalu,
    category: "Traditional Snacks",
  },
  {
    name: "Atukula Vundalu",
    price: "₹85 / 250g",
    image: atukulaVundalu,
    category: "Traditional Snacks",
  },
  {
    name: "Kajjikayalu",
    price: "₹120 / 250g",
    image: kajjikayalu,
    category: "Traditional Snacks",
  },
  {
    name: "Gavvalu",
    price: "₹100 / 250g",
    image: gavvalu,
    category: "Traditional Snacks",
  },
  {
    name: "Diamond Cuts",
    price: "₹80 / 250g",
    image: diamondCuts,
    category: "Traditional Snacks",
  },
  {
    name: "Minapa Garelu",
    price: "₹60 / 4 pcs",
    image: minapaGarelu,
    category: "Traditional Snacks",
  },
  {
    name: "Alasanda Vada",
    price: "₹60 / 4 pcs",
    image: alasandaVada,
    category: "Traditional Snacks",
  },
  {
    name: "Masala Vada",
    price: "₹50 / 4 pcs",
    image: masalaVada,
    category: "Traditional Snacks",
  },
];

export const allItems: ProductItem[] = [
  ...dryFruitItems,
  ...fitBowlItems,
  ...shakeItems,
  ...pickleItems,
  ...snackItems,
];
