import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Globe, Smartphone, Check } from 'lucide-react';
import { ParallaxOrb } from './ParallaxOrb';

export function ShowcaseSection() {
  const videoId = 'RgLauVE5eXs';
  const containerRef = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect(); // Only trigger once
        }
      },
      { threshold: 0.3 }
    );

    if (containerRef.current) {
      observer.observe(containerRef.current);
    }

    return () => observer.disconnect();
  }, []);

  return (
    <section className="relative py-16 md:py-24 bg-muted/30 overflow-hidden">
      {/* Decorative parallax orbs */}
      <ParallaxOrb className="top-20 left-10 w-72 h-72 bg-primary/15 animate-orb-1" speed={0.1} direction="up" />
      <ParallaxOrb className="bottom-10 right-20 w-80 h-80 bg-accent/15 animate-orb-2" speed={0.15} direction="down" />
      
      <div className="container mx-auto px-4 relative z-10">
        <div className="text-center mb-12">
          <p className="text-sm text-primary uppercase tracking-widest mb-3">See It In Action</p>
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
            Transform Any Website Into An <span className="font-serif italic">App</span>
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            From e-commerce to dashboards, education platforms to CRM systems — any website can become a professional Android app.
          </p>
        </div>
        
        {/* YouTube Video Embed */}
        <div ref={containerRef} className="max-w-4xl mx-auto mb-12">
          <div className="glass-strong rounded-2xl p-4">
            <div className="relative overflow-hidden rounded-xl aspect-video">
              {isVisible && (
                <iframe
                  src={`https://www.youtube.com/embed/${videoId}?autoplay=1&mute=1&loop=1&playlist=${videoId}&rel=0`}
                  title="WebToApp Demo Video"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="absolute inset-0 w-full h-full"
                />
              )}
            </div>
          </div>
        </div>
        
        {/* Transformation indicator and features */}
        <div className="flex flex-col items-center gap-6 max-w-md mx-auto">
          <div className="flex items-center gap-4">
            <div className="glass-strong rounded-full p-3">
              <Globe className="w-5 h-5 text-primary" />
            </div>
            <div className="glass-strong rounded-full p-3">
              <ArrowRight className="w-5 h-5 text-primary" />
            </div>
            <div className="glass-strong rounded-full p-3">
              <Smartphone className="w-5 h-5 text-primary" />
            </div>
          </div>
          
          {/* Features list */}
          <div className="glass-strong rounded-xl p-5 w-full">
            <p className="text-xs font-medium text-primary mb-3 glass-text text-center">Every App Includes:</p>
            <div className="grid grid-cols-2 gap-3">
              {['Splash Screen', 'Native Navigation', 'Offline Support', 'Play Store Ready'].map((feature) => (
                <div key={feature} className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Check className="w-4 h-4 text-primary flex-shrink-0" />
                  <span className="glass-text">{feature}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
