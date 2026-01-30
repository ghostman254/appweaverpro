interface VideoBackgroundProps {
  src: string;
  overlay?: boolean;
  overlayOpacity?: number;
}

export function VideoBackground({ 
  src, 
  overlay = true, 
  overlayOpacity = 0.7 
}: VideoBackgroundProps) {
  return (
    <div className="absolute inset-0 overflow-hidden -z-10">
      <video
        autoPlay
        loop
        muted
        playsInline
        className="absolute w-full h-full object-cover"
      >
        <source src={src} type="video/mp4" />
      </video>
      {overlay && (
        <div 
          className="absolute inset-0 bg-background"
          style={{ opacity: overlayOpacity }}
        />
      )}
    </div>
  );
}
