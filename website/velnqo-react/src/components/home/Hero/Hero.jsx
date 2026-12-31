import { useState } from "react";
import { motion } from "framer-motion";
import GarmentScene from "./GarmentScene";
import "./Hero.css";

const GARMENT_STYLES = [
  { tile: 0, label: "Botanical kurti" },
  { tile: 2, label: "Graphic tee" }
];

const TRUST_ITEMS = [
  {
    label: "Free Shipping",
    detail: "Above ₹999",
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M3 7h11v8H3zM14 10h4l3 3v2h-7z" />
        <circle cx="7.5" cy="18" r="1.6" />
        <circle cx="17.5" cy="18" r="1.6" />
      </svg>
    )
  },
  {
    label: "Secure Payments",
    detail: "& Returns",
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 2 4 5v6c0 5 3.4 8.7 8 10 4.6-1.3 8-5 8-10V5z" />
      </svg>
    )
  },
  {
    label: "24/7 Customer",
    detail: "Support",
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M4 13a8 8 0 0 1 16 0" />
        <rect x="2.5" y="13" width="4" height="6" rx="1.5" />
        <rect x="17.5" y="13" width="4" height="6" rx="1.5" />
      </svg>
    )
  }
];

const fadeUp = {
  hidden: { opacity: 0, y: 22 },
  visible: (delay = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.7, delay, ease: [0.16, 1, 0.3, 1] }
  })
};

export default function Hero() {
  const [activeTile, setActiveTile] = useState(0);

  return (
    <section className="hero">
      <div className="hero__copy">
        <motion.span className="hero__badge" initial="hidden" animate="visible" custom={0} variants={fadeUp}>
          ✦ Premium Fashion for You
        </motion.span>

        <motion.h1 initial="hidden" animate="visible" custom={0.1} variants={fadeUp}>
          Off the hanger.
          <br />
          <em>Into your style.</em>
        </motion.h1>

        <motion.p initial="hidden" animate="visible" custom={0.22} variants={fadeUp}>
          Discover premium, stylish and comfortable clothing that fits your vibe. Be you, always.
        </motion.p>

        <motion.div className="hero__actions" initial="hidden" animate="visible" custom={0.32} variants={fadeUp}>
          <a className="btn btn-primary" href="#shop">
            Shop the Collection <span aria-hidden="true">→</span>
          </a>
          <a className="btn btn-outline" href="#studio">
            Explore Customization <span aria-hidden="true">✎</span>
          </a>
        </motion.div>

        <motion.div className="hero__trust" initial="hidden" animate="visible" custom={0.42} variants={fadeUp}>
          {TRUST_ITEMS.map((item) => (
            <div className="hero__trust-item" key={item.label}>
              <span className="hero__trust-icon">{item.icon}</span>
              <span>
                <strong>{item.label}</strong>
                <small>{item.detail}</small>
              </span>
            </div>
          ))}
        </motion.div>

        <span className="hero__scroll-hint">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <rect x="8" y="2" width="8" height="14" rx="4" />
            <path d="M12 6v4" />
          </svg>
          Scroll to explore
        </span>
      </div>

      <div className="hero__stage">
        <GarmentScene activeTile={activeTile} />

        <span className="hero__flourish">Wear Confidence</span>

        <div className="hero__live-badge">
          <span className="hero__live-dot" aria-hidden="true" />
          Live 3D Preview
        </div>

        <div className="hero__picker" role="group" aria-label="Choose a garment to preview">
          {GARMENT_STYLES.map((style) => (
            <button
              key={style.tile}
              type="button"
              aria-pressed={activeTile === style.tile}
              onClick={() => setActiveTile(style.tile)}
            >
              {style.label}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
