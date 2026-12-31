import { motion } from "framer-motion";
import PedestalScene from "../common/PedestalScene";
import "../common/PedestalScene.css";
import "./CustomizationPromo.css";

const STEPS = [
  { label: "Upload your artwork", detail: "Bring your own print, photo or motif" },
  { label: "Choose garment & colour", detail: "Kurtis, tees and more, your palette" },
  { label: "Preview & order", detail: "See it on the garment before you commit" }
];

export default function CustomizationPromo() {
  return (
    <section className="customization-promo">
      <div className="customization-promo__backdrop">
        <PedestalScene dark flip glowOnly />
      </div>
      <div className="customization-promo__inner wrap">
        <motion.div
          className="customization-promo__copy"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        >
          <span className="eyebrow eyebrow--light">The VELNQO Studio</span>
          <h2>
            Your imagination.
            <br />
            <em>Our creation.</em>
          </h2>
          <p>Design the details, see your idea come to life and make it unmistakably yours.</p>
          <a className="btn btn-light" href="#studio">
            Explore the creative studio <span aria-hidden="true">→</span>
          </a>
        </motion.div>

        <div className="customization-promo__steps">
          {STEPS.map((step, i) => (
            <motion.div
              className="customization-promo__step"
              key={step.label}
              initial={{ opacity: 0, x: 24 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.5, delay: i * 0.1, ease: [0.16, 1, 0.3, 1] }}
            >
              <span className="customization-promo__step-number">{i + 1}</span>
              <div>
                <strong>{step.label}</strong>
                <p>{step.detail}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
