import { useEffect, useRef } from 'react';
import { ArrowDown, Smartphone, Shield, Zap } from 'lucide-react';
import Hls from 'hls.js';
import { TypeWriter } from './TypeWriter';
import { Button } from './ui/button';

export function HeroSection() {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const src = "/videos/bg-video.m3u8";
    let hls: Hls | null = null;

    if (Hls.isSupported()) {
      hls = new Hls();
      hls.loadSource(src);
      hls.attachMedia(video);
      hls.on(Hls.Events.MANIFEST_PARSED, () => {
        hls?.startLoad(0);
        video.play().catch(() => {
          // Autoplay may be blocked, video will play on user interaction
        });
      });
    } else if (video.canPlayType("application/vnd.apple.mpegurl")) {
      // Safari native HLS support
      video.src = src;
      video.play().catch(() => {});
    }

    return () => hls?.destroy();
  }, []);

  return (
    <section className="relative pt-28 pb-16 md:pt-36 md:pb-24 overflow-hidden">
      {/* Video background */}
      <div className="absolute inset-0 z-0">
        <video
          ref={videoRef}
          autoPlay
          loop
          muted
          playsInline
          className="w-full h-full object-cover"
        />
        {/* Overlay for readability */}
        <div className="absolute inset-0 bg-background/70 backdrop-blur-sm" />
      </div>

      <div className="container mx-auto px-4 relative z-10">
        <div className="max-w-3xl mx-auto text-center">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6 animate-fade-in">
            <Shield className="w-4 h-4" />
            Play Store Compliant
          </div>

          {/* Main heading with serif typography */}
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-foreground mb-6 leading-tight animate-fade-in">
            <span className="font-serif italic">Weave</span> Your{' '}
            <TypeWriter words={['website', 'vibe coded projects']} />
            <span className="block mt-2">
              Into a <span className="font-serif italic text-primary">Play Store</span> Ready App
            </span>
          </h1>

          {/* Subtitle */}
          <p className="text-lg md:text-xl text-muted-foreground mb-10 max-w-2xl mx-auto animate-fade-in text-balance">
            Generate a professional Android App Bundle (.aab) from any website in minutes. 
            No coding required. Built with Play Store compliance in mind.
          </p>

          {/* Primary CTA Button */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-12 animate-fade-in">
            <Button 
              size="lg"
              className="px-8 py-6 text-lg font-semibold rounded-xl shadow-glow hover:scale-105 transition-transform duration-300"
              onClick={() => document.getElementById('builder')?.scrollIntoView({ behavior: 'smooth' })}
            >
              Start Building Free
            </Button>
            <Button 
              variant="outline"
              size="lg"
              className="px-8 py-6 text-lg rounded-xl glass hover:bg-foreground/5"
              onClick={() => document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' })}
            >
              See How It Works
            </Button>
          </div>

          {/* Feature pills with glass effect */}
          <div className="flex flex-wrap justify-center gap-3 mb-10 animate-fade-in">
            <div className="flex items-center gap-2 px-4 py-2 rounded-lg glass text-sm">
              <Zap className="w-4 h-4 text-primary" />
              <span>One-Click Build</span>
            </div>
            <div className="flex items-center gap-2 px-4 py-2 rounded-lg glass text-sm">
              <Smartphone className="w-4 h-4 text-primary" />
              <span>Native UI Elements</span>
            </div>
            <div className="flex items-center gap-2 px-4 py-2 rounded-lg glass text-sm">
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
