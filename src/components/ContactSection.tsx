import { Phone, Instagram, MessageCircle } from "lucide-react";
import { useState } from "react";
import ownerPhoto from "@/assets/owner.jpg";

const ContactSection = () => {
  const [lightboxOpen, setLightboxOpen] = useState(false);

  return (
    <section id="contact" className="py-16 md:py-24">
      {/* Lightbox Modal */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setLightboxOpen(false)}
        >
          <div className="relative max-w-sm w-full animate-fade-up" onClick={(e) => e.stopPropagation()}>
            <img
              src={ownerPhoto}
              alt="B. Ganesh Kumar"
              className="w-full rounded-2xl shadow-2xl object-cover"
            />
            <p className="text-center text-white font-display text-xl font-bold mt-4">B. Ganesh Kumar</p>
            <p className="text-center text-white/70 font-body text-sm">Owner, The Graduates Dry Fruits Store</p>
            <button
              onClick={() => setLightboxOpen(false)}
              className="absolute top-3 right-3 bg-black/50 text-white rounded-full w-8 h-8 flex items-center justify-center hover:bg-black/80 transition-colors text-lg font-bold"
            >
              ✕
            </button>
          </div>
        </div>
      )}

      <div className="container mx-auto px-4 md:px-8">
        <div className="text-center mb-12">
          <span className="badge-gold mb-4 inline-block">Get in Touch</span>
          <h2 className="section-title mt-4">Contact Us</h2>
          <p className="mt-3 font-body text-muted-foreground max-w-xl mx-auto">
            Reach out to us for orders, inquiries, or just to say hello!
          </p>
        </div>

        <div className="max-w-lg mx-auto">
          <div className="glass-card p-8 md:p-10 space-y-6">
            {/* Name */}
            <div className="flex items-center gap-4">
              <button
                onClick={() => setLightboxOpen(true)}
                className="w-14 h-14 rounded-full overflow-hidden flex-shrink-0 ring-2 ring-[hsl(42,70%,50%)] hover:ring-4 transition-all duration-300 hover:scale-110 focus:outline-none"
                title="View owner photo"
              >
                <img
                  src={ownerPhoto}
                  alt="B. Ganesh Kumar"
                  className="w-full h-full object-cover object-top"
                />
              </button>
              <div>
                <p className="font-body text-sm text-muted-foreground">Owner</p>
                <button
                  onClick={() => setLightboxOpen(true)}
                  className="font-display text-lg font-semibold text-foreground hover:text-primary transition-colors duration-300 cursor-pointer text-left"
                >
                  B. Ganesh Kumar
                </button>
              </div>
            </div>

            {/* Phone */}
            <a
              href="tel:9014803397"
              className="flex items-center gap-4 group"
            >
              <div className="w-12 h-12 rounded-full gradient-green flex items-center justify-center flex-shrink-0 transition-transform duration-300 group-hover:scale-110">
                <Phone className="w-5 h-5 text-primary-foreground" />
              </div>
              <div>
                <p className="font-body text-sm text-muted-foreground">
                  Mobile
                </p>
                <p className="font-display text-lg font-semibold text-foreground group-hover:text-primary transition-colors duration-300">
                  9014803397
                </p>
              </div>
            </a>

            {/* Instagram */}
            <a
              href="https://www.instagram.com/the_graduates_dry_fruits_store?utm_source=ig_web_button_share_sheet&igsh=ZDNlZDc0MzIxNw=="
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-4 group"
            >
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[hsl(330,70%,50%)] to-[hsl(30,90%,55%)] flex items-center justify-center flex-shrink-0 transition-transform duration-300 group-hover:scale-110">
                <Instagram className="w-5 h-5 text-accent-foreground" />
              </div>
              <div>
                <p className="font-body text-sm text-muted-foreground">
                  Instagram
                </p>
                <p className="font-display text-lg font-semibold text-foreground group-hover:text-primary transition-colors duration-300">
                  @the_graduates_dry_fruits_store
                </p>
              </div>
            </a>

            {/* WhatsApp Order */}
            <a
              href="https://wa.me/919014803397?text=Hi%2C%20I%20would%20like%20to%20place%20an%20order%20from%20The%20Graduates%20Dry%20Fruits%20Store"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-4 group"
            >
              <div className="w-12 h-12 rounded-full bg-[hsl(142,70%,40%)] flex items-center justify-center flex-shrink-0 transition-transform duration-300 group-hover:scale-110">
                <MessageCircle className="w-5 h-5 text-accent-foreground" />
              </div>
              <div>
                <p className="font-body text-sm text-muted-foreground">
                  WhatsApp
                </p>
                <p className="font-display text-lg font-semibold text-foreground group-hover:text-primary transition-colors duration-300">
                  Order on WhatsApp
                </p>
              </div>
            </a>
          </div>

          {/* Floating WhatsApp Button */}
        </div>
      </div>
    </section>
  );
};

export default ContactSection;
