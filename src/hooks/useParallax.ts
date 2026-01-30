import { useEffect, useState } from 'react';

interface ParallaxOptions {
  speed?: number; // Multiplier for scroll effect (0.1 = slow, 0.5 = medium)
  direction?: 'up' | 'down';
}

export function useParallax({ speed = 0.3, direction = 'up' }: ParallaxOptions = {}) {
  const [offset, setOffset] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      const scrollY = window.scrollY;
      const multiplier = direction === 'up' ? -1 : 1;
      setOffset(scrollY * speed * multiplier);
    };

    // Use passive listener for better scroll performance
    window.addEventListener('scroll', handleScroll, { passive: true });
    
    return () => window.removeEventListener('scroll', handleScroll);
  }, [speed, direction]);

  return offset;
}
