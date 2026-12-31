import { motion } from "framer-motion";
import { featuredProducts } from "../../data/content";
import ProductCard from "../common/ProductCard";
import "./FeaturedProducts.css";

export default function FeaturedProducts() {
  return (
    <section className="featured wrap">
      <div className="featured__head">
        <div>
          <span className="eyebrow">Fresh in</span>
          <h2>Trending this season</h2>
        </div>
        <a className="btn btn-outline" href="#shop">
          Shop all
        </a>
      </div>

      <div className="featured__grid">
        {featuredProducts.map((product, i) => (
          <motion.div
            key={product.id}
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.5, delay: (i % 4) * 0.06, ease: [0.16, 1, 0.3, 1] }}
          >
            <ProductCard product={product} flip={i % 2 === 1} />
          </motion.div>
        ))}
      </div>

      <p className="featured__note">Illustrative collection · Preview prices</p>
    </section>
  );
}
