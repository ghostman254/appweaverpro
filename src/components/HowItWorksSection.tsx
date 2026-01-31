import { PhoneMockup } from './PhoneMockup';
import { Globe, Settings, Download, Upload } from 'lucide-react';
import { cn } from '@/lib/utils';
import { ParallaxOrb } from './ParallaxOrb';

const steps = [
  {
    icon: Globe,
    step: '01',
    title: 'Enter Your URL',
    description: 'Paste your website URL and we verify it works on mobile browsers.',
  },
  {
    icon: Settings,
    step: '02',
    title: 'Customize Your App',
    description: 'Set your app name, icon, theme color, and package identifier.',
  },
  {
    icon: Download,
    step: '03',
    title: 'Build Your AAB',
    description: 'We compile everything into a Play Store-ready App Bundle.',
  },
  {
    icon: Upload,
    step: '04',
    title: 'Upload to Play Store',
    description: 'Download and submit directly to Google Play Console.',
  },
];

export function HowItWorksSection() {
  return (
    <section className="relative py-16 md:py-24 overflow-hidden">
      {/* Decorative parallax orbs */}
      <ParallaxOrb className="top-1/3 right-0 w-96 h-96 bg-primary/15 animate-orb-2" speed={0.12} direction="down" />
      <ParallaxOrb className="bottom-0 left-10 w-72 h-72 bg-accent/15 animate-orb-3" speed={0.08} direction="up" />
      
      <div className="container mx-auto px-4 relative z-10">
        <div className="text-center mb-16">
          <p className="text-sm text-primary uppercase tracking-widest mb-3">Simple Process</p>
          <h2 className="text-3xl md:text-4xl font-bold text-foreground">
            How It Works
          </h2>
        </div>
        
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center max-w-6xl mx-auto">
          {/* Phone mockup */}
          <div className="order-2 lg:order-1 flex justify-center">
            <div className="relative">
              <PhoneMockup className="transform hover:scale-105 transition-transform duration-500">
                <div className="h-full bg-background">
                  {/* App header */}
                  <div className="bg-gradient-to-r from-primary to-accent px-4 py-8 pt-10">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
                        <Globe className="w-5 h-5 text-primary-foreground" />
                      </div>
                      <div>
                        <div className="text-primary-foreground font-semibold text-sm">Your App</div>
                        <div className="text-primary-foreground/70 text-[10px]">yourwebsite.com</div>
                      </div>
                    </div>
                  </div>
                  
                  {/* Content */}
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
              </PhoneMockup>
              
              {/* Floating badge */}
              <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 glass px-4 py-2 rounded-full shadow-lg">
                <span className="text-sm font-medium text-foreground">Play Store Ready</span>
              </div>
            </div>
          </div>
          
          {/* Steps */}
          <div className="order-1 lg:order-2 space-y-6">
            {steps.map((step, index) => (
              <div
                key={index}
                className={cn(
                  'group flex gap-5 p-5 rounded-2xl transition-all duration-300',
                  'glass-subtle hover:glass-strong hover:shadow-lg'
                )}
              >
                <div className="flex-shrink-0">
                  <div className="w-14 h-14 rounded-2xl bg-primary/15 flex items-center justify-center group-hover:bg-primary group-hover:scale-110 transition-all duration-300">
                    <step.icon className="w-6 h-6 text-primary group-hover:text-primary-foreground transition-colors" />
                  </div>
                </div>
                <div className="flex-1">
                  <div className="text-xs font-medium text-primary mb-1">{step.step}</div>
                  <h3 className="text-lg font-semibold text-foreground mb-1 glass-text">{step.title}</h3>
                  <p className="text-sm text-muted-foreground">{step.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
