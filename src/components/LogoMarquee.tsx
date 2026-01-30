import { cn } from '@/lib/utils';

const logos = [
  { name: 'TechCorp', initials: 'TC' },
  { name: 'StartupX', initials: 'SX' },
  { name: 'DevStudio', initials: 'DS' },
  { name: 'AppLabs', initials: 'AL' },
  { name: 'CloudFlow', initials: 'CF' },
  { name: 'DataSync', initials: 'DT' },
  { name: 'WebPro', initials: 'WP' },
  { name: 'MobileFirst', initials: 'MF' },
];

interface LogoMarqueeProps {
  className?: string;
}

export function LogoMarquee({ className }: LogoMarqueeProps) {
  return (
    <section className={cn('py-12 md:py-16 bg-muted/30 overflow-hidden', className)}>
      <div className="container mx-auto px-4 mb-8">
        <p className="text-center text-sm text-muted-foreground uppercase tracking-widest">
          Trusted by Growing Companies
        </p>
      </div>
      
      {/* Marquee container with fade edges */}
      <div className="relative">
        {/* Left fade */}
        <div className="absolute left-0 top-0 bottom-0 w-32 bg-gradient-to-r from-muted/30 via-muted/30 to-transparent z-10" />
        {/* Right fade */}
        <div className="absolute right-0 top-0 bottom-0 w-32 bg-gradient-to-l from-muted/30 via-muted/30 to-transparent z-10" />
        
        {/* Scrolling track - reversed direction */}
        <div className="flex animate-marquee-reverse">
          {/* First set */}
          {logos.map((logo, index) => (
            <div
              key={`first-${index}`}
              className="flex-shrink-0 mx-8 md:mx-12"
            >
              <div className="flex items-center gap-3 opacity-60 hover:opacity-100 transition-opacity duration-300">
                <div className="w-10 h-10 rounded-lg bg-foreground/5 flex items-center justify-center border border-border">
                  <span className="text-sm font-semibold text-foreground/70">{logo.initials}</span>
                </div>
                <span className="text-lg font-medium text-foreground/70 whitespace-nowrap">{logo.name}</span>
              </div>
            </div>
          ))}
          {/* Duplicate set for seamless loop */}
          {logos.map((logo, index) => (
            <div
              key={`second-${index}`}
              className="flex-shrink-0 mx-8 md:mx-12"
            >
              <div className="flex items-center gap-3 opacity-60 hover:opacity-100 transition-opacity duration-300">
                <div className="w-10 h-10 rounded-lg bg-foreground/5 flex items-center justify-center border border-border">
                  <span className="text-sm font-semibold text-foreground/70">{logo.initials}</span>
                </div>
                <span className="text-lg font-medium text-foreground/70 whitespace-nowrap">{logo.name}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
