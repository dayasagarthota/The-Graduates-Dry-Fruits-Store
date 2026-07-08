import { QRCodeSVG } from "qrcode.react";

const QRCodeFooter = () => {
  const siteUrl = window.location.href;

  return (
    <footer className="py-16 md:py-24 bg-foreground">
      <div className="container mx-auto px-4 md:px-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-12">
          {/* Brand Info */}
          <div className="text-center md:text-left max-w-md">
            <h2 className="font-display text-3xl md:text-4xl font-bold text-primary-foreground">
              The Graduates
            </h2>
            <p className="font-display text-lg text-gold mt-1">
              Dry Fruits Store
            </p>
            <p className="mt-4 font-body text-primary-foreground/60 leading-relaxed">
              Premium quality dry fruits, healthy fit bowls, and refreshing
              shakes — your one-stop destination for healthy living.
            </p>
            <p className="mt-6 font-body text-primary-foreground/40 text-sm">
              © {new Date().getFullYear()} The Graduates Dry Fruits Store. All
              rights reserved.
            </p>
          </div>

          {/* QR Code */}
          <div className="glass-card !bg-card p-6 md:p-8 text-center">
            <h3 className="font-display text-lg font-semibold text-foreground mb-4">
              Scan to Visit
            </h3>
            <div className="p-4 bg-background rounded-xl inline-block">
              <QRCodeSVG
                value={siteUrl}
                size={160}
                bgColor="hsl(35, 30%, 97%)"
                fgColor="hsl(25, 20%, 12%)"
                level="H"
                includeMargin={false}
              />
            </div>
            <p className="mt-3 font-body text-muted-foreground text-sm">
              Share with friends & family
            </p>
          </div>
        </div>

        <div className="border-t border-primary-foreground/10 mt-12 pt-8 flex justify-center">
          <div className="gradient-gold text-[#1e1a15] px-8 py-3 rounded-full font-display text-lg md:text-xl font-bold tracking-wide shadow-xl hover:scale-105 transition-all duration-300">
            This Website Was Developed by Mr. Marshall
          </div>
        </div>
      </div>
    </footer>
  );
};

export default QRCodeFooter;
