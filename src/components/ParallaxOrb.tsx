import { useParallax } from '@/hooks/useParallax';
import { cn } from '@/lib/utils';

interface ParallaxOrbProps {
  className?: string;
  speed?: number;
  direction?: 'up' | 'down';
}

export function ParallaxOrb({ 
  className, 
  speed = 0.15, 
  direction = 'up' 
}: ParallaxOrbProps) {
  const offset = useParallax({ speed, direction });

  return (
    <div
      className={cn('absolute rounded-full blur-3xl pointer-events-none', className)}
      style={{
        transform: `translateY(${offset}px)`,
        willChange: 'transform',
      }}
    />
  );
}
