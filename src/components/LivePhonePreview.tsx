import { useState, useEffect, useRef } from 'react';
import { PhoneMockup } from '@/components/PhoneMockup';
import { Globe, Loader2, MonitorSmartphone, ExternalLink } from 'lucide-react';
import { cn } from '@/lib/utils';

interface LivePhonePreviewProps {
  websiteUrl: string;
  appName: string;
  themeColor: string;
  appIcon?: File | null;
}

export function LivePhonePreview({ websiteUrl, appName, themeColor, appIcon }: LivePhonePreviewProps) {
  const [isValidUrl, setIsValidUrl] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [iconPreview, setIconPreview] = useState<string | null>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    if (websiteUrl) {
      try {
        new URL(websiteUrl);
        setIsValidUrl(true);
      } catch {
        setIsValidUrl(false);
      }
    } else {
      setIsValidUrl(false);
    }
  }, [websiteUrl]);

  useEffect(() => {
    if (appIcon) {
      const url = URL.createObjectURL(appIcon);
      setIconPreview(url);
      return () => URL.revokeObjectURL(url);
    } else {
      setIconPreview(null);
    }
  }, [appIcon]);

  const handleIframeLoad = () => {
    setIsLoading(false);
  };

  const handleIframeStart = () => {
    setIsLoading(true);
  };

  return (
    <div className="flex flex-col items-center gap-4">
      <PhoneMockup>
        <div className="relative w-full h-full bg-background">
          {/* Status bar */}
          <div
            className="h-7 flex items-center justify-between px-4 text-[8px] font-medium text-white"
            style={{ backgroundColor: themeColor }}
          >
            <span>9:41</span>
            <div className="flex items-center gap-1">
              <div className="w-3 h-2 border border-white/80 rounded-[1px] relative">
                <div className="absolute inset-[1px] bg-white/80 rounded-[0.5px]" style={{ width: '70%' }} />
              </div>
            </div>
          </div>

          {/* App header bar */}
          <div
            className="h-8 flex items-center gap-2 px-3"
            style={{ backgroundColor: themeColor }}
          >
            {iconPreview ? (
              <img src={iconPreview} alt="App icon" className="w-4 h-4 rounded" />
            ) : (
              <Globe className="w-4 h-4 text-white/80" />
            )}
            <span className="text-[9px] font-semibold text-white truncate">
              {appName || 'Your App'}
            </span>
          </div>

          {/* Content area */}
          <div className="relative" style={{ height: 'calc(100% - 35px - 32px)' }}>
            {isValidUrl ? (
              <>
                {isLoading && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center bg-background z-10 gap-2">
                    <Loader2 className="w-6 h-6 text-primary animate-spin" />
                    <span className="text-[9px] text-muted-foreground">Loading preview...</span>
                  </div>
                )}
                <iframe
                  ref={iframeRef}
                  src={websiteUrl}
                  className="w-full h-full border-0"
                  title="App Preview"
                  sandbox="allow-scripts allow-same-origin allow-popups allow-forms"
                  onLoad={handleIframeLoad}
                  onLoadStart={handleIframeStart}
                  style={{
                    pointerEvents: 'auto',
                  }}
                />
              </>
            ) : (
              <div className="flex flex-col items-center justify-center h-full gap-3 px-4">
                <div
                  className="w-12 h-12 rounded-2xl flex items-center justify-center"
                  style={{ backgroundColor: `${themeColor}20` }}
                >
                  <MonitorSmartphone className="w-6 h-6" style={{ color: themeColor }} />
                </div>
                <div className="text-center">
                  <p className="text-[10px] font-medium text-foreground mb-1">
                    Live Preview
                  </p>
                  <p className="text-[8px] text-muted-foreground leading-relaxed">
                    Enter your website URL to see how your app will look on a real device
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </PhoneMockup>

      {/* Caption */}
      <div className="text-center space-y-1">
        <div className="flex items-center justify-center gap-1.5">
          <div
            className="w-2 h-2 rounded-full animate-pulse"
            style={{ backgroundColor: isValidUrl ? themeColor : 'hsl(var(--muted-foreground))' }}
          />
          <span className="text-xs font-medium text-foreground">
            {isValidUrl ? 'Interactive Preview' : 'Awaiting URL'}
          </span>
        </div>
        {isValidUrl && (
          <p className="text-[10px] text-muted-foreground">
            Scroll & tap to explore your app
          </p>
        )}
      </div>
    </div>
  );
}
