import { PhoneMockup } from './PhoneMockup';
import { DesktopMockup } from './DesktopMockup';
import { ArrowRight, Globe, Smartphone, Check, Loader2 } from 'lucide-react';
import { ParallaxOrb } from './ParallaxOrb';

export function ShowcaseSection() {
  return (
    <section className="relative py-16 md:py-24 bg-muted/30 overflow-hidden">
      {/* Decorative parallax orbs */}
      <ParallaxOrb className="top-20 left-10 w-72 h-72 bg-primary/15 animate-orb-1" speed={0.1} direction="up" />
      <ParallaxOrb className="bottom-10 right-20 w-80 h-80 bg-accent/15 animate-orb-2" speed={0.15} direction="down" />
      
      <div className="container mx-auto px-4 relative z-10">
        <div className="text-center mb-12">
          <p className="text-sm text-primary uppercase tracking-widest mb-3">See It In Action</p>
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
            From Website to <span className="font-serif italic">Native App</span>
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Your website transforms into a professional Android app with native features and Play Store compliance.
          </p>
        </div>
        
        <div className="grid lg:grid-cols-2 gap-8 lg:gap-12 items-center max-w-6xl mx-auto">
          {/* Desktop mockup - showing website */}
          <div className="glass-strong rounded-2xl p-6 lg:p-8">
            <div className="flex items-center gap-2 mb-4">
              <Globe className="w-5 h-5 text-primary" />
              <span className="text-sm font-medium text-foreground glass-text">Your Website</span>
            </div>
            <DesktopMockup className="w-full">
              <div className="h-full bg-background p-4">
                <div className="bg-gradient-to-r from-primary/20 to-accent/20 h-24 rounded-lg mb-4" />
                <div className="space-y-2 mb-4">
                  <div className="h-3 bg-muted rounded w-3/4" />
                  <div className="h-3 bg-muted rounded w-1/2" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="h-16 bg-muted rounded-lg" />
                  <div className="h-16 bg-muted rounded-lg" />
                </div>
              </div>
            </DesktopMockup>
          </div>
          
          {/* Arrow and transformation */}
          <div className="flex flex-col items-center gap-6">
            <div className="glass-strong rounded-full p-4 shadow-lg">
              <ArrowRight className="w-6 h-6 text-primary lg:rotate-0 rotate-90" />
            </div>
            
            {/* Phone mockup - showing app */}
            <div className="glass-strong rounded-2xl p-6">
              <div className="flex items-center gap-2 mb-4">
                <Smartphone className="w-5 h-5 text-primary" />
                <span className="text-sm font-medium text-foreground glass-text">Android App</span>
              </div>
              <PhoneMockup className="w-48 mx-auto">
                <div className="h-full bg-background">
                  <div className="bg-gradient-to-r from-primary to-accent px-3 py-6 pt-8">
                    <div className="h-2 bg-primary-foreground/30 rounded w-2/3 mb-1" />
                    <div className="h-1.5 bg-primary-foreground/20 rounded w-1/2" />
                  </div>
                  <div className="p-3 space-y-2">
                    <div className="h-12 bg-muted rounded-lg" />
                    <div className="grid grid-cols-2 gap-2">
                      <div className="h-8 bg-muted rounded" />
                      <div className="h-8 bg-muted rounded" />
                    </div>
                  </div>
                </div>
              </PhoneMockup>
            </div>
            
            {/* Features list */}
            <div className="glass-strong rounded-xl p-4 w-full max-w-xs">
              <p className="text-xs font-medium text-primary mb-3 glass-text">Includes:</p>
              <ul className="space-y-2">
                {['Splash Screen', 'Native Navigation', 'Offline Support', 'Play Store Ready'].map((feature) => (
                  <li key={feature} className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Check className="w-4 h-4 text-primary flex-shrink-0" />
                    {feature}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
