import "./Footer.css";

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="site-footer__grid">
        <div>
          <a className="site-footer__wordmark" href="#home">
            VELNQO<span>◆</span>
          </a>
          <p>Two founders. One vision.<br />Uniqueness meets originality.</p>
          <p>Fashion · Lifestyle · Gifting</p>
        </div>
        <div>
          <h3>Explore</h3>
          <a href="#shop">All products</a>
          <a href="#studio">Design your own</a>
          <a href="#gift">Gift finder</a>
          <a href="#discover">Discover your style</a>
        </div>
        <div>
          <h3>Information</h3>
          <a href="#about">Our story</a>
          <a href="#policies">Shipping & returns</a>
          <a href="#account">My account</a>
          <a href="#track">Track requests</a>
          <a href="mailto:velnqo.11@gmail.com">Contact VELNQO</a>
        </div>
        <div>
          <h3>Business preview</h3>
          <a href="#checkout">Prepare an order enquiry</a>
          <a href="#orders-admin">Private order workspace</a>
          <p>Sample catalogue. Enquiries are not confirmed purchases.</p>
        </div>
      </div>
      <div className="site-footer__bottom">
        <span>© 2027 VELNQO</span>
        <span>Made for you. Made to be different.</span>
      </div>
    </footer>
  );
}
