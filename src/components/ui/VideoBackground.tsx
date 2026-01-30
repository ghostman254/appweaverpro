interface VideoBackgroundProps {
  src: string;
  overlay?: boolean;
  /**
   * Strength of the overlay. Higher = more readable text, less visible video.
   * Applied as a top->bottom gradient.
   */
  overlayOpacity?: number;
}

export function VideoBackground({ 
  src, 
  overlay = true, 
  overlayOpacity = 0.55 
}: VideoBackgroundProps) {
  const top = overlayOpacity;
  const mid = Math.max(0, overlayOpacity * 0.55);
  const bottom = Math.max(0, overlayOpacity * 0.18);

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden z-0">
      <video
        autoPlay
        loop
        muted
        playsInline
        preload="auto"
        className="absolute inset-0 h-full w-full object-cover"
      >
        <source src={src} type="video/mp4" />
      </video>
      {overlay && (
        <div
          className="absolute inset-0"
          style={{
            background: `linear-gradient(to bottom, hsl(var(--background) / ${top}), hsl(var(--background) / ${mid}) 45%, hsl(var(--background) / ${bottom}))`,
          }}
        />
      )}
    </div>
  );
}
