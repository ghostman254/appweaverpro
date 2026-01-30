import { Header } from '@/components/Header';
import { HeroSection } from '@/components/HeroSection';
import { ShowcaseSection } from '@/components/ShowcaseSection';
import { AppBuilderForm } from '@/components/AppBuilderForm';
import { FeaturesSection } from '@/components/FeaturesSection';
import { FAQSection } from '@/components/FAQSection';
import { Footer } from '@/components/Footer';
import { PaymentGate } from '@/components/PaymentGate';

const Index = () => {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      
      <main className="flex-1">
        <HeroSection />
        <ShowcaseSection />
        
        {/* Builder section */}
        <section id="builder" className="py-8 md:py-12">
          <div className="container mx-auto px-4">
            <div className="max-w-2xl mx-auto">
              <div className="text-center mb-8">
                <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-3">
                  Build Your Android App
                </h2>
                <p className="text-muted-foreground">
                  Fill in the details below and we'll generate a Play Store-ready Android App Bundle.
                </p>
              </div>
              
              <PaymentGate>
                <AppBuilderForm />
              </PaymentGate>
            </div>
          </div>
        </section>
        
        <FeaturesSection />
        <FAQSection />
      </main>
      
      <Footer />
    </div>
  );
};

export default Index;
