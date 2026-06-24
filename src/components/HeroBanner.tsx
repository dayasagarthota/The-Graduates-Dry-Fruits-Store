import heroBanner from "@/assets/hero-banner.jpg";

const HeroBanner = () => {
  return (
    <section className="relative w-full min-h-screen overflow-hidden flex items-center justify-center">
      <img
        src={heroBanner}
        alt="Premium dry fruits collection"
        className="absolute inset-0 w-full h-full object-cover"
      />
      <div className="hero-overlay absolute inset-0" />
      <div className="relative z-10 flex flex-col items-center justify-center text-center px-4">
        <span className="badge-gold mb-4 animate-fade-up opacity-0 stagger-1">
          Premium Quality
        </span>
        <h1 className="font-display text-4xl md:text-6xl lg:text-7xl font-bold text-primary-foreground animate-fade-up opacity-0 stagger-2 max-w-4xl leading-tight">
          The Graduates
          <br />
          <span className="text-gradient-gold">Dry Fruits Store</span>
        </h1>
        <p className="mt-4 md:mt-6 font-body text-lg md:text-xl text-primary-foreground/80 max-w-2xl animate-fade-up opacity-0 stagger-3">
          Premium dry fruits, healthy fit bowls & delicious shakes — crafted for
          your wellness journey
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3 md:gap-4 animate-fade-up opacity-0 stagger-4">
          <a href="#products" className="btn-primary-custom">
            Explore Products
          </a>
        </div>
      </div>
    </section>
  );
};

export default HeroBanner;
