import "./AnnouncementBar.css";

export default function AnnouncementBar() {
  return (
    <div className="announcement-bar">
      <span>✨ Free shipping on orders above ₹999</span>
      <span className="announcement-bar__dot" aria-hidden="true">|</span>
      <span>30-day easy returns</span>
      <span className="announcement-bar__dot" aria-hidden="true">✨</span>
    </div>
  );
}
