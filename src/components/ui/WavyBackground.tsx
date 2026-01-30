import { cn } from '@/lib/utils';
import { useEffect, useState, useRef } from 'react';

interface WavyBackgroundProps {
  className?: string;
  /** Color variant for the waves */
  variant?: 'primary' | 'accent' | 'mixed';
  /** Animation speed: slow (20s), medium (15s), fast (10s) */
  speed?: 'slow' | 'medium' | 'fast';
  /** Enable parallax scrolling effect */
  parallax?: boolean;
}

export function WavyBackground({ 
  className, 
  variant = 'primary',
  speed = 'medium',
  parallax = false
}: WavyBackgroundProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [scrollOffset, setScrollOffset] = useState(0);

  useEffect(() => {
    if (!parallax) return;

    const handleScroll = () => {
      if (!containerRef.current) return;
      
      const rect = containerRef.current.getBoundingClientRect();
      const viewportHeight = window.innerHeight;
      
      // Calculate how far the element is from the center of the viewport
      const elementCenter = rect.top + rect.height / 2;
      const viewportCenter = viewportHeight / 2;
      const offset = (viewportCenter - elementCenter) / viewportHeight;
      
      setScrollOffset(offset);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll(); // Initial calculation
    
    return () => window.removeEventListener('scroll', handleScroll);
  }, [parallax]);
  const durations = {
    slow: { wave1: '25s', wave2: '20s', wave3: '30s' },
    medium: { wave1: '18s', wave2: '14s', wave3: '22s' },
    fast: { wave1: '12s', wave2: '9s', wave3: '15s' },
  };

  const colors = {
    primary: {
      wave1: 'hsl(var(--primary) / 0.18)',
      wave2: 'hsl(var(--primary) / 0.12)',
      wave3: 'hsl(var(--primary) / 0.08)',
    },
    accent: {
      wave1: 'hsl(var(--accent) / 0.20)',
      wave2: 'hsl(var(--accent) / 0.14)',
      wave3: 'hsl(var(--accent) / 0.09)',
    },
    mixed: {
      wave1: 'hsl(var(--primary) / 0.16)',
      wave2: 'hsl(var(--accent) / 0.13)',
      wave3: 'hsl(var(--primary) / 0.09)',
    },
  };

  const timing = durations[speed];
  const palette = colors[variant];

  // Parallax multipliers for each wave layer (deeper waves move slower)
  const parallaxMultipliers = { wave1: 30, wave2: 50, wave3: 70 };

  return (
    <div 
      ref={containerRef}
      className={cn('pointer-events-none absolute inset-0 overflow-hidden z-0', className)} 
      aria-hidden="true"
    >
      {/* Subtle gradient base */}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-background/25" />
      
      {/* Wave 1 - slowest, largest */}
      <svg
        className="absolute w-[200%] h-full left-0 top-0"
        viewBox="0 0 1440 320"
        preserveAspectRatio="none"
        style={{
          animation: `wave-drift ${timing.wave1} ease-in-out infinite alternate`,
          transform: parallax ? `translateY(${scrollOffset * parallaxMultipliers.wave1}px)` : undefined,
        }}
      >
        <path
          fill={palette.wave1}
          d="M0,160L48,176C96,192,192,224,288,213.3C384,203,480,149,576,138.7C672,128,768,160,864,186.7C960,213,1056,235,1152,224C1248,213,1344,171,1392,149.3L1440,128L1440,320L1392,320C1344,320,1248,320,1152,320C1056,320,960,320,864,320C768,320,672,320,576,320C480,320,384,320,288,320C192,320,96,320,48,320L0,320Z"
        />
      </svg>

      {/* Wave 2 - medium speed */}
      <svg
        className="absolute w-[200%] h-full left-0 top-[10%]"
        viewBox="0 0 1440 320"
        preserveAspectRatio="none"
        style={{
          animation: `wave-drift ${timing.wave2} ease-in-out infinite alternate-reverse`,
          transform: parallax ? `translateY(${scrollOffset * parallaxMultipliers.wave2}px)` : undefined,
        }}
      >
        <path
          fill={palette.wave2}
          d="M0,64L48,90.7C96,117,192,171,288,181.3C384,192,480,160,576,133.3C672,107,768,85,864,101.3C960,117,1056,171,1152,181.3C1248,192,1344,160,1392,144L1440,128L1440,320L1392,320C1344,320,1248,320,1152,320C1056,320,960,320,864,320C768,320,672,320,576,320C480,320,384,320,288,320C192,320,96,320,48,320L0,320Z"
        />
      </svg>

      {/* Wave 3 - fastest, smallest opacity */}
      <svg
        className="absolute w-[200%] h-full left-0 top-[20%]"
        viewBox="0 0 1440 320"
        preserveAspectRatio="none"
        style={{
          animation: `wave-drift ${timing.wave3} ease-in-out infinite alternate`,
          transform: parallax ? `translateY(${scrollOffset * parallaxMultipliers.wave3}px)` : undefined,
        }}
      >
        <path
          fill={palette.wave3}
          d="M0,224L48,213.3C96,203,192,181,288,154.7C384,128,480,96,576,112C672,128,768,192,864,197.3C960,203,1056,149,1152,133.3C1248,117,1344,139,1392,149.3L1440,160L1440,320L1392,320C1344,320,1248,320,1152,320C1056,320,960,320,864,320C768,320,672,320,576,320C480,320,384,320,288,320C192,320,96,320,48,320L0,320Z"
        />
      </svg>
    </div>
  );
}
