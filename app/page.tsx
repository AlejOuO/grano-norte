import Hero from "@/components/sections/Hero";
import Products from "@/components/sections/Products";
import HoursLocation from "@/components/sections/HoursLocation";
import FAQ from "@/components/sections/FAQ";
import Footer from "@/components/sections/Footer";

export default function HomePage() {
  return (
    <>
      <main>
        <Hero />
        <Products />
        <HoursLocation />
        <FAQ />
      </main>
      <Footer />
      <div aria-hidden="true" className="film-grain" />
    </>
  );
}
