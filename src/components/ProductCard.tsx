interface ProductCardProps {
  image: string;
  name: string;
  price?: string;
  delay?: number;
}

const ProductCard = ({ image, name, price, delay = 0 }: ProductCardProps) => {
  return (
    <div
      className="glass-card opacity-0 animate-fade-up group"
      style={{ animationDelay: `${delay * 0.1}s` }}
    >
      <div className="product-image-wrapper aspect-square">
        <img
          src={image}
          alt={name}
          className="w-full h-full object-cover"
          loading="lazy"
        />
      </div>
      <div className="p-4 md:p-5">
        <h3 className="font-display text-lg font-semibold text-foreground group-hover:text-primary transition-colors duration-300">
          {name}
        </h3>
        {price && (
          <p className="mt-1 font-body text-sm font-medium text-gradient-gold">
            {price}
          </p>
        )}
      </div>
    </div>
  );
};

export default ProductCard;
