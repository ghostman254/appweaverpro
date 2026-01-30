import { PhoneMockup } from './PhoneMockup';
import { DesktopMockup } from './DesktopMockup';
import { ArrowRight, Globe, Smartphone, Check, Loader2 } from 'lucide-react';
import { ParallaxOrb } from './ParallaxOrb';

export function ShowcaseSection() {
  return (
    <section className="relative py-16 md:py-24 bg-gradient-to-b from-muted/30 to-background overflow-hidden">
      {/* Decorative parallax orbs */}
      <ParallaxOrb className="top-1/4 right-0 w-96 h-96 bg-primary/20 animate-orb-2" speed={0.15} direction="down" />
      <ParallaxOrb className="bottom-0 left-1/4 w-80 h-80 bg-accent/18 animate-orb-1" speed={0.1} direction="up" />
      <div className="container mx-auto px-4 relative z-10">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
            From Website to App in Minutes
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            See how easy it is to transform your website into a professional Android application
          </p>
        </div>

        {/* Desktop and Mobile showcase */}
        <div className="flex flex-col lg:flex-row items-center justify-center gap-8 lg:gap-16">
          {/* Desktop - Input Form */}
          <div className="relative animate-fade-in">
            <DesktopMockup>
              <div className="h-full bg-background p-4">
                <div className="space-y-3">
                  {/* Header */}
                  <div className="flex items-center gap-2 mb-4">
                    <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                      <Globe className="w-4 h-4 text-primary" />
                    </div>
                    <span className="font-semibold text-sm">App Weaver Pro</span>
                  </div>
                  
                  {/* Form fields */}
                  <div className="space-y-2">
                    <div className="bg-muted rounded-md p-2">
                      <div className="text-[8px] text-muted-foreground mb-0.5">App Name</div>
                      <div className="text-[10px] font-medium">My Awesome App</div>
                    </div>
                    <div className="bg-muted rounded-md p-2">
                      <div className="text-[8px] text-muted-foreground mb-0.5">Website URL</div>
                      <div className="text-[10px] font-medium">https://mywebsite.com</div>
                    </div>
                    <div className="bg-muted rounded-md p-2">
                      <div className="text-[8px] text-muted-foreground mb-0.5">Package Name</div>
                      <div className="text-[10px] font-medium">com.mycompany.app</div>
                    </div>
                    <div className="flex gap-2">
                      <div className="bg-muted rounded-md p-2 flex-1">
                        <div className="text-[8px] text-muted-foreground mb-0.5">Theme</div>
                        <div className="w-4 h-4 rounded bg-primary" />
                      </div>
                      <div className="bg-muted rounded-md p-2 flex-1">
                        <div className="text-[8px] text-muted-foreground mb-0.5">Icon</div>
                        <div className="w-4 h-4 rounded bg-gradient-to-br from-primary to-accent" />
                      </div>
                    </div>
                  </div>
                  
                  {/* Build button */}
                  <div className="bg-primary text-primary-foreground rounded-md py-2 text-center text-[10px] font-medium">
                    Build Android App
                  </div>
                </div>
              </div>
            </DesktopMockup>
            <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 bg-card px-4 py-2 rounded-full shadow-lg border border-border">
              <span className="text-sm font-medium text-foreground">1. Configure</span>
            </div>
          </div>

          {/* Arrow */}
          <div className="hidden lg:flex flex-col items-center gap-2">
            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center animate-pulse">
              <ArrowRight className="w-8 h-8 text-primary" />
            </div>
            <div className="flex items-center gap-1 text-sm text-muted-foreground">
              <Loader2 className="w-4 h-4 animate-spin" />
              Building...
            </div>
          </div>

          {/* Mobile arrow for mobile view */}
          <div className="lg:hidden flex items-center gap-2 py-4">
            <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center animate-pulse rotate-90">
              <ArrowRight className="w-6 h-6 text-primary" />
            </div>
          </div>

          {/* Phone - Result */}
          <div className="relative animate-fade-in" style={{ animationDelay: '0.2s' }}>
            <PhoneMockup>
              <div className="h-full bg-background">
                {/* App header */}
                <div className="bg-primary px-4 py-8 pt-10">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
                      <Smartphone className="w-5 h-5 text-primary-foreground" />
                    </div>
                    <div>
                      <div className="text-primary-foreground font-semibold text-sm">My Awesome App</div>
                      <div className="text-primary-foreground/70 text-[10px]">mywebsite.com</div>
                    </div>
                  </div>
                </div>
                
                {/* Content preview */}
                <div className="p-4 space-y-3">
                  <div className="bg-muted rounded-lg p-3">
                    <div className="w-full h-16 bg-gradient-to-r from-primary/20 to-accent/20 rounded mb-2" />
                    <div className="h-2 bg-muted-foreground/20 rounded w-3/4 mb-1" />
                    <div className="h-2 bg-muted-foreground/20 rounded w-1/2" />
                  </div>
                  
                  <div className="grid grid-cols-2 gap-2">
                    <div className="bg-muted rounded-lg p-2 h-20">
                      <div className="w-full h-10 bg-primary/10 rounded mb-1" />
                      <div className="h-1.5 bg-muted-foreground/20 rounded w-3/4" />
                    </div>
                    <div className="bg-muted rounded-lg p-2 h-20">
                      <div className="w-full h-10 bg-accent/10 rounded mb-1" />
                      <div className="h-1.5 bg-muted-foreground/20 rounded w-3/4" />
                    </div>
                  </div>
                  
                  {/* Bottom nav */}
                  <div className="absolute bottom-8 left-4 right-4">
                    <div className="bg-card rounded-full p-2 flex justify-around shadow-lg border border-border">
                      <div className="w-6 h-6 rounded-full bg-primary/20" />
                      <div className="w-6 h-6 rounded-full bg-muted" />
                      <div className="w-6 h-6 rounded-full bg-muted" />
                    </div>
                  </div>
                </div>
              </div>
            </PhoneMockup>
            <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 bg-card px-4 py-2 rounded-full shadow-lg border border-border">
              <span className="text-sm font-medium text-foreground">2. Download AAB</span>
            </div>
          </div>
        </div>

        {/* Features checklist */}
        <div className="mt-20 max-w-3xl mx-auto">
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              'Splash screen included',
              'Offline error handling',
              'Back button support',
              'Loading indicators',
              'Privacy policy link',
              'Play Store ready AAB',
            ].map((feature, index) => (
              <div
                key={index}
                className="flex items-center gap-3 glass rounded-lg p-4 hover:border-primary/30 transition-colors"
              >
                <div className="w-8 h-8 rounded-full bg-success/10 flex items-center justify-center flex-shrink-0">
                  <Check className="w-4 h-4 text-success" />
                </div>
                <span className="text-sm font-medium text-foreground">{feature}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
