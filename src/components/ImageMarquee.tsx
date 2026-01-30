import { cn } from '@/lib/utils';

const showcaseImages = [
  { id: 1, gradient: 'from-primary/30 to-accent/20' },
  { id: 2, gradient: 'from-accent/30 to-primary/20' },
  { id: 3, gradient: 'from-primary/20 to-info/30' },
  { id: 4, gradient: 'from-info/30 to-accent/20' },
  { id: 5, gradient: 'from-accent/20 to-primary/30' },
  { id: 6, gradient: 'from-primary/30 to-accent/30' },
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
              <div className={cn(
                'w-64 h-40 rounded-xl bg-gradient-to-br glass overflow-hidden',
                image.gradient
              )}>
                <div className="w-full h-full flex items-center justify-center">
                  <div className="space-y-2 p-4">
                    <div className="w-32 h-2 bg-foreground/10 rounded" />
                    <div className="w-24 h-2 bg-foreground/10 rounded" />
                    <div className="w-28 h-2 bg-foreground/10 rounded" />
                  </div>
                </div>
              </div>
            </div>
          ))}
          {/* Duplicate set for seamless loop */}
          {showcaseImages.map((image) => (
            <div
              key={`second-${image.id}`}
              className="flex-shrink-0 mx-3"
            >
              <div className={cn(
                'w-64 h-40 rounded-xl bg-gradient-to-br glass overflow-hidden',
                image.gradient
              )}>
                <div className="w-full h-full flex items-center justify-center">
                  <div className="space-y-2 p-4">
                    <div className="w-32 h-2 bg-foreground/10 rounded" />
                    <div className="w-24 h-2 bg-foreground/10 rounded" />
                    <div className="w-28 h-2 bg-foreground/10 rounded" />
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
