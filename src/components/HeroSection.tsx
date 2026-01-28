import { ArrowDown, Smartphone, Shield, Zap } from 'lucide-react';
import { TypeWriter } from './TypeWriter';

export function HeroSection() {
  return (
    <section className="relative py-16 md:py-24 overflow-hidden">
      {/* Background decoration */}
      <div className="absolute inset-0 -z-10">
        <div className="absolute top-20 left-10 w-72 h-72 bg-primary/5 rounded-full blur-3xl" />
        <div className="absolute bottom-10 right-10 w-96 h-96 bg-primary/10 rounded-full blur-3xl" />
      </div>

      <div className="container mx-auto px-4">
        <div className="max-w-3xl mx-auto text-center">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6 animate-fade-in">
            <Shield className="w-4 h-4" />
            Play Store Compliant
          </div>

          {/* Main heading */}
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold text-foreground mb-6 leading-tight animate-fade-in text-balance">
            Weave Your{' '}
            <TypeWriter words={['website', 'vibe coded projects']} />
            {' '}Into a
            <span className="text-primary block mt-2">Play Store Ready App</span>
          </h1>

          {/* Subtitle */}
          <p className="text-lg md:text-xl text-muted-foreground mb-8 max-w-2xl mx-auto animate-fade-in text-balance">
            Generate a professional Android App Bundle (.aab) from any website in minutes. 
            No coding required. Built with Play Store compliance in mind.
          </p>

          {/* Feature pills */}
          <div className="flex flex-wrap justify-center gap-3 mb-10 animate-fade-in">
            <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-card border border-border text-sm">
              <Zap className="w-4 h-4 text-primary" />
              <span>One-Click Build</span>
            </div>
            <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-card border border-border text-sm">
              <Smartphone className="w-4 h-4 text-primary" />
              <span>Native UI Elements</span>
            </div>
            <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-card border border-border text-sm">
              <Shield className="w-4 h-4 text-primary" />
              <span>Minimal Permissions</span>
            </div>
          </div>

          {/* Scroll indicator */}
          <div className="flex justify-center animate-bounce">
            <a href="#builder" className="text-muted-foreground hover:text-primary transition-colors">
              <ArrowDown className="w-6 h-6" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
