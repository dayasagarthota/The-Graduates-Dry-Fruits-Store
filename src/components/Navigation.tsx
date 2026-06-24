import { useState, useEffect } from "react";
import { Menu, X } from "lucide-react";

interface NavigationProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
}

const tabs = [
  { id: "home", label: "Home" },
  { id: "fitbowl", label: "Junnu's Fit Bowl" },
  { id: "shakes", label: "Dry Fruit Shakes & Milk Shakes" },
  { id: "pickles", label: "Home Made Pickles" },
  { id: "snacks", label: "Traditional Snacks" },
];

const Navigation = ({ activeTab, onTabChange }: NavigationProps) => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        scrolled
          ? "bg-card shadow-md border-b border-border/50"
          : "bg-transparent"
      }`}
    >
      <div className="container mx-auto px-4 md:px-8">
        <div className={`flex items-center justify-between transition-all duration-300 ${scrolled ? "h-14 md:h-16" : "h-16 md:h-20"}`}>
          {/* Logo */}
          <div className="flex-shrink-0">
            <h1 className="font-display text-lg md:text-2xl font-bold text-gradient-gold leading-tight">
              The Graduates Dry Fruits Store
            </h1>
          </div>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-1">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => onTabChange(tab.id)}
                className={`nav-link text-sm lg:text-base transition-colors duration-300 ${
                  scrolled
                    ? activeTab === tab.id
                      ? "text-foreground font-semibold active"
                      : "text-foreground/75 hover:text-foreground"
                    : activeTab === tab.id
                      ? "text-white font-semibold active"
                      : "text-white/75 hover:text-white"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Mobile Toggle */}
          <button
            className={`md:hidden p-2 transition-colors duration-300 ${scrolled ? "text-foreground" : "text-white"}`}
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            {mobileOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Mobile Menu */}
        {mobileOpen && (
          <div className="md:hidden bg-card/95 backdrop-blur-xl rounded-xl mb-4 p-4 animate-fade-up border border-border/50">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => {
                  onTabChange(tab.id);
                  setMobileOpen(false);
                }}
                className={`block w-full text-left px-4 py-3 rounded-lg transition-all duration-200 font-body ${
                  activeTab === tab.id
                    ? "bg-primary/10 text-primary font-semibold"
                    : "text-foreground/70 hover:bg-muted"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navigation;
