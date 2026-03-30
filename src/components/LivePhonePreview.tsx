import { useState, useEffect, useRef } from 'react';
import { PhoneMockup } from '@/components/PhoneMockup';
import { Globe, Loader2, MonitorSmartphone, Home, Search, User, Settings, ShoppingCart, Heart, Bell, Menu } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { NavButton, NavPosition } from '@/components/NavBarConfig';

const ICON_MAP: Record<string, React.ComponentType<any>> = {
  Home, Search, User, Settings, Cart: ShoppingCart, Favorites: Heart, Notifications: Bell, Menu,
};

interface LivePhonePreviewProps {
  websiteUrl: string;
  appName: string;
  themeColor: string;
  appIcon?: File | null;
  navButtons?: NavButton[];
  navPosition?: NavPosition;
}

export function LivePhonePreview({ websiteUrl, appName, themeColor, appIcon, navButtons = [], navPosition = 'bottom' }: LivePhonePreviewProps) {
  const [isValidUrl, setIsValidUrl] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [iconPreview, setIconPreview] = useState<string | null>(null);
  const [activeNavId, setActiveNavId] = useState<string | null>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    if (websiteUrl) {
      try { new URL(websiteUrl); setIsValidUrl(true); } catch { setIsValidUrl(false); }
    } else { setIsValidUrl(false); }
  }, [websiteUrl]);

  useEffect(() => {
    if (appIcon) {
      const url = URL.createObjectURL(appIcon);
      setIconPreview(url);
      return () => URL.revokeObjectURL(url);
    } else { setIconPreview(null); }
  }, [appIcon]);

  useEffect(() => {
    if (navButtons.length > 0 && !activeNavId) setActiveNavId(navButtons[0].id);
  }, [navButtons, activeNavId]);

  const handleNavClick = (btn: NavButton) => {
    setActiveNavId(btn.id);
    if (btn.url && iframeRef.current) {
      try {
        const base = new URL(websiteUrl);
        const target = btn.url.startsWith('http') ? btn.url : `${base.origin}${btn.url.startsWith('/') ? '' : '/'}${btn.url}`;
        iframeRef.current.src = target;
        setIsLoading(true);
      } catch { /* ignore */ }
    }
  };

  const hasNav = navButtons.length > 0;
  const isSideNav = navPosition === 'side' && hasNav;
  const isBottomNav = navPosition === 'bottom' && hasNav;

  const contentHeight = `calc(100% - 35px - 32px${isBottomNav ? ' - 48px' : ''})`;

  const renderNavIcon = (iconName: string, isActive: boolean) => {
    const Icon = ICON_MAP[iconName] || Home;
    return <Icon className="w-4 h-4" style={{ color: isActive ? themeColor : undefined }} />;
  };

  return (
    <div className="flex flex-col items-center gap-4">
      <PhoneMockup className="w-[280px] sm:w-[320px] md:w-[375px]">
        <div className="relative w-full h-full bg-background">
          {/* Status bar */}
          <div className="h-7 flex items-center justify-between px-4 text-[8px] font-medium text-white" style={{ backgroundColor: themeColor }}>
            <span>9:41</span>
            <div className="flex items-center gap-1">
              <div className="w-3 h-2 border border-white/80 rounded-[1px] relative">
                <div className="absolute inset-[1px] bg-white/80 rounded-[0.5px]" style={{ width: '70%' }} />
              </div>
            </div>
          </div>

          {/* App header bar */}
          <div className="h-8 flex items-center gap-2 px-3" style={{ backgroundColor: themeColor }}>
            {iconPreview ? (
              <img src={iconPreview} alt="App icon" className="w-4 h-4 rounded" />
            ) : (
              <Globe className="w-4 h-4 text-white/80" />
            )}
            <span className="text-[9px] font-semibold text-white truncate">
              {appName || 'Your App'}
            </span>
          </div>

          {/* Main content area with optional side nav */}
          <div className="flex" style={{ height: contentHeight }}>
            {/* Side navigation */}
            {isSideNav && (
              <div className="w-12 border-r border-border bg-muted/30 flex flex-col items-center py-2 gap-3 overflow-y-auto">
                {navButtons.map(btn => {
                  const isActive = activeNavId === btn.id;
                  return (
                    <button
                      key={btn.id}
                      onClick={() => handleNavClick(btn)}
                      className={cn(
                        "flex flex-col items-center gap-0.5 p-1.5 rounded-lg transition-all w-10",
                        isActive ? "bg-primary/10" : "hover:bg-muted"
                      )}
                    >
                      {renderNavIcon(btn.icon, isActive)}
                      <span className={cn(
                        "text-[6px] truncate w-full text-center",
                        isActive ? "font-semibold" : "text-muted-foreground"
                      )} style={isActive ? { color: themeColor } : undefined}>
                        {btn.label || '—'}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            {/* Iframe / placeholder content */}
            <div className="relative flex-1">
              {isValidUrl ? (
                <>
                  {isLoading && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center z-10 gap-3" style={{ backgroundColor: themeColor }}>
                      {iconPreview ? (
                        <img src={iconPreview} alt="App icon" className="w-16 h-16 rounded-2xl shadow-lg" />
                      ) : (
                        <div className="w-16 h-16 rounded-2xl bg-white/20 flex items-center justify-center">
                          <Globe className="w-8 h-8 text-white/80" />
                        </div>
                      )}
                      <span className="text-xs font-semibold text-white">{appName || 'Your App'}</span>
                      <Loader2 className="w-5 h-5 text-white/80 animate-spin" />
                    </div>
                  )}
                  <iframe
                    ref={iframeRef}
                    src={websiteUrl}
                    className="w-full h-full border-0"
                    title="App Preview"
                    sandbox="allow-scripts allow-same-origin allow-popups allow-forms"
                    onLoad={() => setIsLoading(false)}
                    style={{ pointerEvents: 'auto' }}
                  />
                </>
              ) : (
                <div className="flex flex-col items-center justify-center h-full gap-3 px-4">
                  <div className="w-12 h-12 rounded-2xl flex items-center justify-center" style={{ backgroundColor: `${themeColor}20` }}>
                    <MonitorSmartphone className="w-6 h-6" style={{ color: themeColor }} />
                  </div>
                  <div className="text-center">
                    <p className="text-[10px] font-medium text-foreground mb-1">Live Preview</p>
                    <p className="text-[8px] text-muted-foreground leading-relaxed">
                      Enter your website URL to see how your app will look on a real device
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Bottom navigation */}
          {isBottomNav && (
            <div className="h-12 border-t border-border bg-background flex items-center justify-around px-1">
              {navButtons.map(btn => {
                const isActive = activeNavId === btn.id;
                return (
                  <button
                    key={btn.id}
                    onClick={() => handleNavClick(btn)}
                    className={cn(
                      "flex flex-col items-center gap-0.5 py-1 px-2 rounded-lg transition-all min-w-0 flex-1",
                      isActive ? "" : "opacity-60"
                    )}
                  >
                    {renderNavIcon(btn.icon, isActive)}
                    <span className={cn(
                      "text-[7px] truncate max-w-full",
                      isActive ? "font-semibold" : "text-muted-foreground"
                    )} style={isActive ? { color: themeColor } : undefined}>
                      {btn.label || '—'}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </PhoneMockup>

      {/* Caption */}
      <div className="text-center space-y-1">
        <div className="flex items-center justify-center gap-1.5">
          <div className="w-2 h-2 rounded-full animate-pulse" style={{ backgroundColor: isValidUrl ? themeColor : 'hsl(var(--muted-foreground))' }} />
          <span className="text-xs font-medium text-foreground">
            {isValidUrl ? 'Interactive Preview' : 'Awaiting URL'}
          </span>
        </div>
        {isValidUrl && (
          <p className="text-[10px] text-muted-foreground">
            {hasNav ? 'Tap nav buttons to navigate' : 'Scroll & tap to explore your app'}
          </p>
        )}
      </div>
    </div>
  );
}
