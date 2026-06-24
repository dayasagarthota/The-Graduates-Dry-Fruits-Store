import { useState } from "react";
import Navigation from "@/components/Navigation";
import HeroBanner from "@/components/HeroBanner";
import FitBowlSection from "@/components/FitBowlSection";
import DryFruitsSection from "@/components/DryFruitsSection";
import ShakesSection from "@/components/ShakesSection";
import PicklesSection from "@/components/PicklesSection";
import SnacksSection from "@/components/SnacksSection";
import ContactSection from "@/components/ContactSection";
import QRCodeFooter from "@/components/QRCodeFooter";
import WhatsAppFloat from "@/components/WhatsAppFloat";

const Index = () => {
  const [activeTab, setActiveTab] = useState("home");

  const handleTabChange = (tab: string) => {
    setActiveTab(tab);
    const sectionMap: Record<string, string> = {
      home: "products",
      fitbowl: "fitbowl",
      shakes: "shakes",
      pickles: "pickles",
      snacks: "snacks",
    };
    const target = document.getElementById(sectionMap[tab]);
    if (target) {
      target.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navigation activeTab={activeTab} onTabChange={handleTabChange} />

      {/* Hero */}
      <HeroBanner />

      {/* Dry Fruits Section */}
      <DryFruitsSection />

      {/* Fit Bowl Section */}
      <FitBowlSection />

      {/* Shakes Section */}
      <ShakesSection />

      {/* Pickles Section */}
      <PicklesSection />

      {/* Snacks Section */}
      <SnacksSection />

      {/* Contact Section */}
      <ContactSection />

      {/* Footer with QR Code */}
      <QRCodeFooter />

      {/* Floating WhatsApp Button */}
      <WhatsAppFloat />
    </div>
  );
};

export default Index;
