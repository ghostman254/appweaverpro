import { useState } from 'react';
import { Header } from '@/components/Header';
import { HeroSection } from '@/components/HeroSection';
import { ImageMarquee } from '@/components/ImageMarquee';
import { LogoMarquee } from '@/components/LogoMarquee';
import { HowItWorksSection } from '@/components/HowItWorksSection';
import { ShowcaseSection } from '@/components/ShowcaseSection';
import { AppBuilderForm } from '@/components/AppBuilderForm';
import { FeaturesSection } from '@/components/FeaturesSection';
import { FAQSection } from '@/components/FAQSection';
import { Footer } from '@/components/Footer';
import { PaymentGate } from '@/components/PaymentGate';
import { BackToTop } from '@/components/BackToTop';
import { LivePhonePreview } from '@/components/LivePhonePreview';
import type { NavButton, NavPosition } from '@/components/NavBarConfig';

const Index = () => {
  const [previewUrl, setPreviewUrl] = useState('');
  const [previewAppName, setPreviewAppName] = useState('');
  const [previewThemeColor, setPreviewThemeColor] = useState('#22C55E');
  const [previewIcon, setPreviewIcon] = useState<File | null>(null);
  const [previewNavButtons, setPreviewNavButtons] = useState<NavButton[]>([]);
  const [previewNavPosition, setPreviewNavPosition] = useState<NavPosition>('bottom');

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      
      <main className="flex-1">
        <HeroSection />
        <ImageMarquee />
        <LogoMarquee />
        <section id="how-it-works">
          <HowItWorksSection />
        </section>
        <ShowcaseSection />
        
        {/* Builder section */}
        <section id="builder" className="py-8 md:py-12">
          <div className="container mx-auto px-4">
            <div className="text-center mb-8">
              <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-3">
                <span className="font-serif italic">Build</span> Your Android App
              </h2>
              <p className="text-muted-foreground">
                Fill in the details below and we'll generate a Play Store-ready Android App Bundle.
              </p>
            </div>

            <div className="flex flex-col lg:flex-row gap-8 lg:gap-12 max-w-6xl mx-auto items-start">
              {/* Form */}
              <div className="flex-1 max-w-2xl w-full mx-auto lg:mx-0">
                <PaymentGate>
                  <AppBuilderForm
                    onPreviewChange={(url, name, color, icon, navButtons, navPosition) => {
                      setPreviewUrl(url);
                      setPreviewAppName(name);
                      setPreviewThemeColor(color);
                      setPreviewIcon(icon);
                      setPreviewNavButtons(navButtons);
                      setPreviewNavPosition(navPosition);
                    }}
                  />
                </PaymentGate>

                {/* Mobile Phone Preview - shown below form on small screens */}
                <div className="flex lg:hidden justify-center mt-8">
                  <LivePhonePreview
                    websiteUrl={previewUrl}
                    appName={previewAppName}
                    themeColor={previewThemeColor}
                    appIcon={previewIcon}
                    navButtons={previewNavButtons}
                    navPosition={previewNavPosition}
                  />
                </div>
              </div>

              {/* Desktop Phone Preview - sticky sidebar */}
              <div className="hidden lg:flex flex-shrink-0 sticky top-24">
                <LivePhonePreview
                  websiteUrl={previewUrl}
                  appName={previewAppName}
                  themeColor={previewThemeColor}
                  appIcon={previewIcon}
                  navButtons={previewNavButtons}
                  navPosition={previewNavPosition}
                />
              </div>
            </div>
          </div>
        </section>
        
        <FeaturesSection />
        <FAQSection />
      </main>
      
      <Footer />
      <BackToTop />
    </div>
  );
};

export default Index;
