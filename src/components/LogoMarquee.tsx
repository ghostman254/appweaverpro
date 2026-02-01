import { cn } from '@/lib/utils';

// Import logo images
import growpureLogo from '@/assets/logos/growpure.webp';
import bintisLogo from '@/assets/logos/bintis-healthcare.webp';
import hekoLogo from '@/assets/logos/heko-timbers.webp';
import isdpLogo from '@/assets/logos/isdp.webp';
import gobanimoLogo from '@/assets/logos/gobanimo.webp';
import kamserLogo from '@/assets/logos/kamser.webp';
import merisaLogo from '@/assets/logos/merisa.webp';
import wastewiseLogo from '@/assets/logos/wastewise.webp';

const logos = [
  { name: 'GrowPure', src: growpureLogo },
  { name: "Binti's Healthcare", src: bintisLogo },
  { name: 'Heko Timbers', src: hekoLogo },
  { name: 'ISDP', src: isdpLogo },
  { name: 'Gobanimo Real Estate', src: gobanimoLogo },
  { name: 'Kamser Widows CBO', src: kamserLogo },
  { name: 'MeRisa Kiddo Cloud', src: merisaLogo },
  { name: 'WasteWise Solutions', src: wastewiseLogo },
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
              <div className="flex items-center justify-center opacity-80 hover:opacity-100 transition-opacity duration-300">
                <img 
                  src={logo.src} 
                  alt={logo.name} 
                  className="h-16 md:h-20 w-auto object-contain"
                />
              </div>
            </div>
          ))}
          {/* Duplicate set for seamless loop */}
          {logos.map((logo, index) => (
            <div
              key={`second-${index}`}
              className="flex-shrink-0 mx-8 md:mx-12"
            >
              <div className="flex items-center justify-center opacity-80 hover:opacity-100 transition-opacity duration-300">
                <img 
                  src={logo.src} 
                  alt={logo.name} 
                  className="h-16 md:h-20 w-auto object-contain"
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
