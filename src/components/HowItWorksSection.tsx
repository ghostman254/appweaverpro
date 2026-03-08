import { useState, useRef, useEffect } from 'react';
import { Globe, Settings, Download, Upload } from 'lucide-react';
import { cn } from '@/lib/utils';
import { ParallaxOrb } from './ParallaxOrb';
import phoneMockup from '@/assets/phone-mockup.png';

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
  const videoRef = useRef<HTMLVideoElement>(null);
  const phoneRef = useRef<HTMLDivElement>(null);
  const [isVideoReady, setIsVideoReady] = useState(false);
  const [isPhoneVisible, setIsPhoneVisible] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const handleVideoReady = () => {
      setIsVideoReady(true);
    };

    video.addEventListener('canplay', handleVideoReady);
    
    return () => {
      video.removeEventListener('canplay', handleVideoReady);
    };
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsPhoneVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.3 }
    );

    if (phoneRef.current) {
      observer.observe(phoneRef.current);
    }

    return () => observer.disconnect();
  }, []);

  return (
    <section className="relative py-16 md:py-24 overflow-hidden">
      {/* Video background */}
      <div className="absolute inset-0 z-0 bg-background">
        <video
          ref={videoRef}
          autoPlay
          loop
          muted
          playsInline
          preload="auto"
          aria-hidden="true"
          src="/videos/how-it-works-bg.mp4"
          className={`w-full h-full object-cover transition-opacity duration-500 ${isVideoReady ? 'opacity-100' : 'opacity-0'}`}
          style={{ filter: 'saturate(1.08) contrast(1.05)' }}
        />
        {/* Overlay for readability */}
        <div className="absolute inset-0 bg-background/60" />
        <div className="absolute inset-0 bg-gradient-to-b from-background/70 via-background/30 to-background/70" />
      </div>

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
          {/* Phone mockup image */}
          <div className="order-2 lg:order-1 flex justify-center lg:items-start">
            <div 
              ref={phoneRef}
              className={cn(
                "relative animate-float transition-all duration-300",
                isPhoneVisible ? "animate-scale-in" : "opacity-0"
              )}
            >
              <img 
                src={phoneMockup} 
                alt="App Weaver Pro mobile mockup" 
                className="w-full max-w-2xl lg:max-w-3xl xl:max-w-4xl transform hover:scale-[1.08] transition-transform duration-500"
              />
              
              {/* Floating badge */}
              <div className="absolute bottom-8 left-1/2 -translate-x-1/2 glass px-4 py-2 rounded-full shadow-lg">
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
