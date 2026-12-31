import { motion } from "framer-motion";
import { categories } from "../../data/content";
import { categoryIcons } from "../../data/categoryIcons";
import PedestalScene from "../common/PedestalScene";
import "../common/PedestalScene.css";
import "./CategoryShowcase.css";

export default function CategoryShowcase() {
  return (
    <section className="category-showcase wrap">
      <div className="category-showcase__head">
        <span className="divider" aria-hidden="true" />
        <div>
          <h2>Shop by Category</h2>
          <p className="muted">Explore our latest collection</p>
        </div>
        <span className="divider" aria-hidden="true" />
      </div>

      <div className="category-showcase__grid">
        {categories.map((category, i) => (
          <motion.a
            key={category.id}
            href={category.href}
            className="category-card"
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.5, delay: i * 0.06, ease: [0.16, 1, 0.3, 1] }}
          >
            <span className={`category-card__photo category-card__photo--${category.id}`}>
              <PedestalScene flip={i % 2 === 1} dark={category.id === "more"} />
              <span className="category-card__icon">{categoryIcons[category.id]}</span>
            </span>
            <span className="category-card__label">
              {category.label} <span aria-hidden="true">→</span>
            </span>
          </motion.a>
        ))}
      </div>
    </section>
  );
}
