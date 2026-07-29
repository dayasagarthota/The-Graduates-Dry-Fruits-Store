import { useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { Share2, Download, Copy, Check, Instagram, Send } from "lucide-react";
import { toast } from "sonner";

const QRCodeFooter = () => {
  const [copied, setCopied] = useState(false);
  const siteUrl = window.location.href;

  const shareText = `Check out The Graduates Dry Fruits Store! Premium dry fruits, healthy fit bowls, refreshing shakes & homemade pickles: ${siteUrl}`;

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(siteUrl);
      setCopied(true);
      toast.success("Store link copied to clipboard!");
      setTimeout(() => setCopied(false), 2500);
    } catch {
      toast.error("Failed to copy link.");
    }
  };

  const handleWhatsAppShare = () => {
    const waUrl = `https://api.whatsapp.com/send?text=${encodeURIComponent(shareText)}`;
    window.open(waUrl, "_blank", "noopener,noreferrer");
    toast.success("Opening WhatsApp share...");
  };

  const handleInstagramShare = async () => {
    try {
      await navigator.clipboard.writeText(siteUrl);
      toast.success("Link copied! Opening Instagram to share on Story or DM.");
      setTimeout(() => {
        window.open("https://www.instagram.com/", "_blank", "noopener,noreferrer");
      }, 600);
    } catch {
      toast.error("Failed to copy link for Instagram.");
    }
  };

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: "The Graduates Dry Fruits Store",
          text: "Premium dry fruits, fit bowls, shakes & pickles!",
          url: siteUrl,
        });
      } catch {
        // User closed native share sheet
      }
    } else {
      handleCopyLink();
    }
  };

  const handleDownloadQR = () => {
    const svgElement = document.getElementById("store-qr-code") as SVGElement | null;
    if (!svgElement) {
      toast.error("Could not find QR Code element.");
      return;
    }

    try {
      const svgData = new XMLSerializer().serializeToString(svgElement);
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");
      const img = new Image();

      img.onload = () => {
        const padding = 40;
        canvas.width = img.width + padding * 2;
        canvas.height = img.height + padding * 2 + 70;

        if (ctx) {
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(0, 0, canvas.width, canvas.height);

          ctx.fillStyle = "#1e1a15";
          ctx.font = "bold 18px sans-serif";
          ctx.textAlign = "center";
          ctx.fillText("The Graduates Dry Fruits Store", canvas.width / 2, 34);

          ctx.drawImage(img, padding, 50);

          ctx.fillStyle = "#71717a";
          ctx.font = "12px sans-serif";
          ctx.fillText("Scan to visit our store online!", canvas.width / 2, canvas.height - 18);
        }

        const pngUrl = canvas.toDataURL("image/png");
        const downloadLink = document.createElement("a");
        downloadLink.href = pngUrl;
        downloadLink.download = "The-Graduates-Store-QR.png";
        document.body.appendChild(downloadLink);
        downloadLink.click();
        document.body.removeChild(downloadLink);
        toast.success("QR Code downloaded! You can now share it on Instagram or WhatsApp.");
      };

      img.src = "data:image/svg+xml;base64," + btoa(unescape(encodeURIComponent(svgData)));
    } catch {
      toast.error("Failed to generate QR Code image.");
    }
  };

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

          {/* QR Code & Sharing Section */}
          <div className="glass-card !bg-card p-6 md:p-8 text-center max-w-sm w-full shadow-2xl rounded-2xl border border-border/50">
            <h3 className="font-display text-xl font-bold text-foreground mb-1">
              Scan or Share Store
            </h3>
            <p className="font-body text-xs text-muted-foreground mb-4">
              Share with friends & family on social media
            </p>

            <div className="p-4 bg-background rounded-2xl inline-block shadow-inner border border-border/40 mb-5 transition-transform hover:scale-[1.02] duration-300">
              <QRCodeSVG
                id="store-qr-code"
                value={siteUrl}
                size={170}
                bgColor="hsl(35, 30%, 97%)"
                fgColor="hsl(25, 20%, 12%)"
                level="H"
                includeMargin={false}
              />
            </div>

            {/* Social Share Buttons */}
            <div className="flex flex-col gap-2.5">
              <div className="grid grid-cols-2 gap-2.5">
                {/* WhatsApp Share */}
                <button
                  onClick={handleWhatsAppShare}
                  className="flex items-center justify-center gap-2 bg-[#25D366] hover:bg-[#20bd5a] text-white font-body text-xs font-semibold py-2.5 px-3 rounded-xl transition-all shadow-md active:scale-95"
                  title="Share on WhatsApp"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>WhatsApp</span>
                </button>

                {/* Instagram Share */}
                <button
                  onClick={handleInstagramShare}
                  className="flex items-center justify-center gap-2 bg-gradient-to-r from-[#833ab4] via-[#fd1d1d] to-[#fcb045] hover:opacity-90 text-white font-body text-xs font-semibold py-2.5 px-3 rounded-xl transition-all shadow-md active:scale-95"
                  title="Share link on Instagram"
                >
                  <Instagram className="w-3.5 h-3.5" />
                  <span>Instagram</span>
                </button>
              </div>

              <div className="grid grid-cols-3 gap-2">
                {/* Download QR */}
                <button
                  onClick={handleDownloadQR}
                  className="flex items-center justify-center gap-1.5 bg-secondary hover:bg-secondary/80 text-secondary-foreground font-body text-[11px] font-medium py-2 px-2 rounded-xl transition-all border border-border/50"
                  title="Download QR Image"
                >
                  <Download className="w-3.5 h-3.5 text-primary" />
                  <span>QR Image</span>
                </button>

                {/* Copy Link */}
                <button
                  onClick={handleCopyLink}
                  className="flex items-center justify-center gap-1.5 bg-secondary hover:bg-secondary/80 text-secondary-foreground font-body text-[11px] font-medium py-2 px-2 rounded-xl transition-all border border-border/50"
                  title="Copy Store Link"
                >
                  {copied ? (
                    <Check className="w-3.5 h-3.5 text-green-600" />
                  ) : (
                    <Copy className="w-3.5 h-3.5 text-primary" />
                  )}
                  <span>{copied ? "Copied!" : "Copy Link"}</span>
                </button>

                {/* Native / System Share */}
                <button
                  onClick={handleNativeShare}
                  className="flex items-center justify-center gap-1.5 bg-primary/10 hover:bg-primary/20 text-primary font-body text-[11px] font-medium py-2 px-2 rounded-xl transition-all border border-primary/20"
                  title="More Share Options"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  <span>More...</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-primary-foreground/10 mt-12 pt-8 flex justify-center">
          <a
            href="https://www.instagram.com/mr_marshalll__?igsh=MWF3MjdjamFpbjZsZw=="
            target="_blank"
            rel="noopener noreferrer"
            className="group flex flex-col sm:flex-row items-center gap-3 bg-gradient-to-r from-amber-500/20 via-amber-400/30 to-amber-500/20 hover:from-amber-500/30 hover:to-amber-500/30 text-amber-200 border border-amber-400/40 px-6 py-3 rounded-full font-display text-base md:text-lg font-bold tracking-wide shadow-2xl backdrop-blur-md transition-all duration-300 hover:scale-105 hover:border-amber-400 hover:shadow-amber-500/20"
          >
            <span className="text-primary-foreground font-semibold flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-amber-400 animate-ping" />
              Developer : <span className="text-amber-400 font-extrabold font-display">Mr.Marshall</span>
            </span>

            {/* Instagram Developer Pill */}
            <div className="inline-flex items-center gap-1.5 bg-gradient-to-r from-[#833ab4] via-[#fd1d1d] to-[#fcb045] text-white text-xs font-sans font-bold px-3 py-1 rounded-full shadow-md group-hover:scale-105 transition-transform duration-300">
              <Instagram size={14} className="fill-white/20 stroke-[2.5]" />
              <span>@mr_marshalll__</span>
            </div>
          </a>
        </div>
      </div>
    </footer>
  );
};

export default QRCodeFooter;
