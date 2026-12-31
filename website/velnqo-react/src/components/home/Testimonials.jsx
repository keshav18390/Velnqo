import { motion } from "framer-motion";
import { testimonials } from "../../data/content";
import PedestalScene from "../common/PedestalScene";
import "../common/PedestalScene.css";
import "./Testimonials.css";

export default function Testimonials() {
  return (
    <section className="testimonials wrap">
      <div className="testimonials__backdrop">
        <PedestalScene glowOnly />
      </div>
      <div className="testimonials__head">
        <span className="eyebrow">Loved by customers</span>
        <h2>What people are saying</h2>
      </div>

      <div className="testimonials__grid">
        {testimonials.map((item, i) => (
          <motion.figure
            className="testimonial-card"
            key={item.name}
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.5, delay: i * 0.08, ease: [0.16, 1, 0.3, 1] }}
          >
            <span className="testimonial-card__stars" aria-hidden="true">
              ★★★★★
            </span>
            <blockquote>“{item.quote}”</blockquote>
            <figcaption>
              <strong>{item.name}</strong>
              <span>{item.role}</span>
            </figcaption>
          </motion.figure>
        ))}
      </div>
    </section>
  );
}
