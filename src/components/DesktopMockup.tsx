import { cn } from '@/lib/utils';

interface DesktopMockupProps {
  children: React.ReactNode;
  className?: string;
}

export function DesktopMockup({ children, className }: DesktopMockupProps) {
  return (
    <div className={cn("relative mx-auto", className)}>
      {/* Monitor frame */}
      <div className="relative bg-foreground rounded-xl p-2 shadow-xl">
        {/* Screen bezel */}
        <div className="relative bg-background rounded-lg overflow-hidden">
          {/* Browser chrome */}
          <div className="bg-muted px-4 py-2 flex items-center gap-2 border-b border-border">
            {/* Traffic lights */}
            <div className="flex gap-1.5">
              <div className="w-2.5 h-2.5 rounded-full bg-destructive/70" />
              <div className="w-2.5 h-2.5 rounded-full bg-warning/70" />
              <div className="w-2.5 h-2.5 rounded-full bg-success/70" />
            </div>
            {/* URL bar */}
            <div className="flex-1 mx-4">
              <div className="bg-background rounded-md px-3 py-1 text-xs text-muted-foreground flex items-center gap-2">
                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
                appweaverpro.com
              </div>
            </div>
          </div>
          
          {/* Screen content */}
          <div className="w-[400px] h-[260px] overflow-hidden">
            {children}
          </div>
        </div>
      </div>
      
      {/* Stand */}
      <div className="relative mx-auto">
        <div className="w-20 h-8 bg-gradient-to-b from-foreground to-foreground/80 mx-auto" />
        <div className="w-32 h-2 bg-foreground rounded-t-sm mx-auto" />
      </div>
    </div>
  );
}
