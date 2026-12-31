import Hero from "../components/home/Hero/Hero";
import CategoryShowcase from "../components/home/CategoryShowcase";
import FeaturedProducts from "../components/home/FeaturedProducts";
import CustomizationPromo from "../components/home/CustomizationPromo";
import Testimonials from "../components/home/Testimonials";

export default function Home() {
  return (
    <main>
      <Hero />
      <CategoryShowcase />
      <FeaturedProducts />
      <CustomizationPromo />
      <Testimonials />
    </main>
  );
}
