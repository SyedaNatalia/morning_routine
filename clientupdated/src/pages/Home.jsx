import Navbar from '../components/Navbar';
import Hero from '../components/Hero';
import Features from '../components/Features';
import HowItWorks from '../components/HowItWorks';
import ProgressHighlight from '../components/ProgressHighlight';
import FAQ from '../components/FAQ';
import CTA from '../components/CTA';
import Footer from '../components/Footer';
import useScrollReveal from '../hooks/useScrollReveal';

export default function Home() {
  useScrollReveal();

  return (
    <div className="min-h-screen bg-paper">
      <Navbar />
      <Hero />
      <Features />
      <HowItWorks />
      <ProgressHighlight />
      <FAQ />
      <CTA />
      <Footer />
    </div>
  );
}
