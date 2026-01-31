import { cn } from '@/lib/utils';

// Import showcase images
import sokoniApp from '@/assets/showcase/sokoni-app.png';
import elimuSmart from '@/assets/showcase/elimu-smart.png';
import webTraffic from '@/assets/showcase/web-traffic.png';
import customerService from '@/assets/showcase/customer-service.png';
import crmDashboard from '@/assets/showcase/crm-dashboard.png';

const showcaseImages = [
  { id: 1, src: sokoniApp, alt: 'Sokoni App - Local Market' },
  { id: 2, src: elimuSmart, alt: 'Elimu Smart - Education Platform' },
  { id: 3, src: webTraffic, alt: 'Web Traffic Analytics Dashboard' },
  { id: 4, src: customerService, alt: 'Customer Service Dashboard' },
  { id: 5, src: crmDashboard, alt: 'CRM Dashboard' },
];

interface ImageMarqueeProps {
  className?: string;
}

export function ImageMarquee({ className }: ImageMarqueeProps) {
  return (
    <section className={cn('py-12 md:py-16 overflow-hidden', className)}>
      <div className="container mx-auto px-4 mb-8">
        <p className="text-center text-sm text-muted-foreground uppercase tracking-widest">
          Transform Any Website Into An App
        </p>
      </div>
      
      {/* Marquee container with fade edges */}
      <div className="relative">
        {/* Left fade */}
        <div className="absolute left-0 top-0 bottom-0 w-32 bg-gradient-to-r from-background to-transparent z-10" />
        {/* Right fade */}
        <div className="absolute right-0 top-0 bottom-0 w-32 bg-gradient-to-l from-background to-transparent z-10" />
        
        {/* Scrolling track */}
        <div className="flex animate-marquee">
          {/* First set */}
          {showcaseImages.map((image) => (
            <div
              key={`first-${image.id}`}
              className="flex-shrink-0 mx-3"
            >
              <div className="w-80 h-52 rounded-xl glass-strong overflow-hidden group hover:scale-105 transition-transform duration-300">
                <img 
                  src={image.src} 
                  alt={image.alt}
                  className="w-full h-full object-cover object-top"
                />
              </div>
            </div>
          ))}
          {/* Duplicate set for seamless loop */}
          {showcaseImages.map((image) => (
            <div
              key={`second-${image.id}`}
              className="flex-shrink-0 mx-3"
            >
              <div className="w-80 h-52 rounded-xl glass-strong overflow-hidden group hover:scale-105 transition-transform duration-300">
                <img 
                  src={image.src} 
                  alt={image.alt}
                  className="w-full h-full object-cover object-top"
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
