import PedestalScene from "./PedestalScene";
import "./PedestalScene.css";
import "./ProductCard.css";

export default function ProductCard({ product, flip = false }) {
  return (
    <article className="product-card">
      <div className="product-card__photo">
        <PedestalScene flip={flip} />
        <button type="button" className="product-card__heart" aria-label={`Save ${product.name} to wishlist`}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 20 4 12C-2 5 7 1 12 7c5-6 14-2 8 5z" />
          </svg>
        </button>
      </div>
      <div className="product-card__info">
        <span className="product-card__tag">{product.tag}</span>
        <h3>{product.name}</h3>
        <div className="product-card__row">
          <span className="product-card__price">₹{product.price}</span>
          <a className="product-card__link" href={`#product/${product.id}`}>
            View
          </a>
        </div>
      </div>
    </article>
  );
}
