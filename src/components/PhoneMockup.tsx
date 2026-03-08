import { cn } from '@/lib/utils';

interface PhoneMockupProps {
  children: React.ReactNode;
  className?: string;
}

export function PhoneMockup({ children, className }: PhoneMockupProps) {
  return (
    <div className={cn("relative mx-auto", className)}>
      {/* Phone frame */}
      <div className="relative bg-foreground rounded-[2.5rem] p-2 shadow-xl">
        {/* Inner bezel */}
        <div className="relative bg-background rounded-[2rem] overflow-hidden">
          {/* Notch */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-24 h-6 bg-foreground rounded-b-2xl z-10" />
          
          {/* Screen content */}
          <div className="relative w-[320px] h-[640px] overflow-hidden">
            {children}
          </div>
          
          {/* Home indicator */}
          <div className="absolute bottom-2 left-1/2 -translate-x-1/2 w-24 h-1 bg-foreground/20 rounded-full" />
        </div>
      </div>
      
      {/* Side buttons */}
      <div className="absolute right-[-3px] top-24 w-1 h-12 bg-foreground rounded-l-sm" />
      <div className="absolute left-[-3px] top-20 w-1 h-8 bg-foreground rounded-r-sm" />
      <div className="absolute left-[-3px] top-32 w-1 h-8 bg-foreground rounded-r-sm" />
    </div>
  );
}
