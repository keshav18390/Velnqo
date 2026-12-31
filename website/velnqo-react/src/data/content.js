// Illustrative sample content for the homepage. Prices and copy mirror the
// style of the existing VELNQO catalogue; wire this up to the real product
// API/Supabase data source when porting the catalogue pages.

export const categories = [
  { id: "kurtis", label: "Kurtis", href: "#category/Fashion" },
  { id: "apparel", label: "Apparel", href: "#category/Apparel" },
  { id: "covers", label: "Mobile Covers", href: "#category/Tech" },
  { id: "drinkware", label: "Drinkware", href: "#category/Drinkware" },
  { id: "gifts", label: "Gifts", href: "#category/Gifts" },
  { id: "more", label: "More", href: "#shop" }
];

export const featuredProducts = [
  { id: "p0", name: "Bloom Cotton Kurti", price: 699, tag: "Botanical edit" },
  { id: "p1", name: "Your Canvas Kurti", price: 849, tag: "Customisable" },
  { id: "p2", name: "Everyday Graphic Tee", price: 399, tag: "Everyday graphic" },
  { id: "p3", name: "Urban Comfort Lower", price: 599, tag: "Urban essentials" },
  { id: "p12", name: "Rosewood Cotton Kurti", price: 749, tag: "Rosewood floral" },
  { id: "p13", name: "Pine Relaxed Tee", price: 449, tag: "Pine essentials" },
  { id: "p7", name: "Custom Print Mobile Cover", price: 349, tag: "Make it yours" },
  { id: "p9", name: "Botanical Steel Sipper", price: 549, tag: "Everyday lifestyle" }
];

export const trustPoints = [
  { title: "Free shipping", detail: "On orders above \u20b9999" },
  { title: "Secure payments", detail: "Protected checkout, every time" },
  { title: "24/7 support", detail: "We're here whenever you need us" }
];

export const testimonials = [
  {
    quote: "The print came out exactly like the preview \u2014 the fit is perfect and the fabric feels premium.",
    name: "Ananya R.",
    role: "Verified buyer, Botanical Kurti"
  },
  {
    quote: "Customising my own kurti felt effortless. It arrived feeling genuinely one-of-a-kind.",
    name: "Devika S.",
    role: "Verified buyer, Custom Studio"
  },
  {
    quote: "Ordered a gift box for my sister \u2014 the packaging and the little personal touches made it feel special.",
    name: "Rhea M.",
    role: "Verified buyer, Gift Finder"
  }
];
