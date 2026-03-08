import { useState, useEffect } from 'react';
import { PhoneMockup } from '@/components/PhoneMockup';
import { Globe, Loader2, MonitorSmartphone, ArrowLeftRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { cn } from '@/lib/utils';
import type { NavButton, NavPosition } from '@/components/NavBarConfig';

interface ComparisonViewProps {
  currentUrl: string;
  currentAppName: string;
  currentThemeColor: string;
  currentIcon: File | null;
  currentNavButtons: NavButton[];
  currentNavPosition: NavPosition;
}

interface PreviousBuild {
  website_url: string;
  app_name: string;
  theme_color: string;
  icon_url: string | null;
}

function MiniPhonePreview({
  websiteUrl,
  appName,
  themeColor,
  iconUrl,
  label,
}: {
  websiteUrl: string;
  appName: string;
  themeColor: string;
  iconUrl?: string | null;
  label: string;
}) {
  const [isLoading, setIsLoading] = useState(false);
  let isValidUrl = false;
  try {
    if (websiteUrl) { new URL(websiteUrl); isValidUrl = true; }
  } catch { /* ignore */ }

  return (
    <div className="flex flex-col items-center gap-2">
      <span className={cn(
        "text-xs font-semibold px-3 py-1 rounded-full",
        label === 'Before'
          ? "bg-muted text-muted-foreground"
          : "bg-primary/10 text-primary"
      )}>
        {label}
      </span>
      <PhoneMockup className="w-[180px] sm:w-[200px] md:w-[220px]">
        <div className="relative w-full h-full bg-background">
          {/* Status bar */}
          <div
            className="h-5 flex items-center justify-between px-3 text-[6px] font-medium text-white"
            style={{ backgroundColor: themeColor }}
          >
            <span>9:41</span>
            <div className="w-2.5 h-1.5 border border-white/80 rounded-[1px] relative">
              <div className="absolute inset-[0.5px] bg-white/80 rounded-[0.5px]" style={{ width: '70%' }} />
            </div>
          </div>

          {/* App header */}
          <div className="h-6 flex items-center gap-1.5 px-2" style={{ backgroundColor: themeColor }}>
            {iconUrl ? (
              <img src={iconUrl} alt="App icon" className="w-3 h-3 rounded" />
            ) : (
              <Globe className="w-3 h-3 text-white/80" />
            )}
            <span className="text-[7px] font-semibold text-white truncate">
              {appName || 'Your App'}
            </span>
          </div>

          {/* Content */}
          <div className="relative" style={{ height: 'calc(100% - 44px)' }}>
            {isValidUrl ? (
              <>
                {isLoading && (
                  <div className="absolute inset-0 flex items-center justify-center bg-background z-10">
                    <Loader2 className="w-4 h-4 text-primary animate-spin" />
                  </div>
                )}
                <iframe
                  src={websiteUrl}
                  className="w-full h-full border-0 pointer-events-none"
                  title={`${label} Preview`}
                  sandbox="allow-scripts allow-same-origin"
                  onLoad={() => setIsLoading(false)}
                  onLoadStart={() => setIsLoading(true)}
                />
              </>
            ) : (
              <div className="flex flex-col items-center justify-center h-full gap-2 px-3">
                <MonitorSmartphone className="w-5 h-5 text-muted-foreground" />
                <p className="text-[7px] text-muted-foreground text-center">No URL configured</p>
              </div>
            )}
          </div>
        </div>
      </PhoneMockup>
      <p className="text-[10px] text-muted-foreground text-center max-w-[180px] truncate">
        {appName || 'Untitled App'}
      </p>
    </div>
  );
}

export function ComparisonView({
  currentUrl,
  currentAppName,
  currentThemeColor,
  currentIcon,
  currentNavButtons,
  currentNavPosition,
}: ComparisonViewProps) {
  const { user } = useAuth();
  const [previousBuild, setPreviousBuild] = useState<PreviousBuild | null>(null);
  const [loading, setLoading] = useState(true);
  const [isOpen, setIsOpen] = useState(false);
  const [currentIconUrl, setCurrentIconUrl] = useState<string | null>(null);

  // Generate object URL for current icon
  useEffect(() => {
    if (currentIcon) {
      const url = URL.createObjectURL(currentIcon);
      setCurrentIconUrl(url);
      return () => URL.revokeObjectURL(url);
    }
    setCurrentIconUrl(null);
  }, [currentIcon]);

  // Fetch previous build
  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }

    const fetchLastBuild = async () => {
      const { data } = await supabase
        .from('app_builds')
        .select('website_url, app_name, theme_color, icon_url')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(1)
        .single();

      setPreviousBuild(data);
      setLoading(false);
    };

    fetchLastBuild();
  }, [user]);

  if (!user || loading) return null;
  if (!previousBuild && !isOpen) return null;

  return (
    <div className="w-full">
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => setIsOpen(!isOpen)}
        className="mb-4 gap-2"
      >
        <ArrowLeftRight className="w-4 h-4" />
        {isOpen ? 'Hide Comparison' : 'Compare with Previous Build'}
      </Button>

      {isOpen && (
        <div className="border border-border rounded-xl p-4 md:p-6 bg-muted/30 animate-in fade-in slide-in-from-top-2 duration-300">
          <h4 className="text-sm font-semibold text-foreground text-center mb-4">
            Configuration Comparison
          </h4>

          {previousBuild ? (
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-6 md:gap-10">
              <MiniPhonePreview
                websiteUrl={previousBuild.website_url}
                appName={previousBuild.app_name}
                themeColor={previousBuild.theme_color}
                iconUrl={previousBuild.icon_url}
                label="Before"
              />

              <div className="flex items-center">
                <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                  <ArrowLeftRight className="w-4 h-4 text-primary" />
                </div>
              </div>

              <MiniPhonePreview
                websiteUrl={currentUrl}
                appName={currentAppName}
                themeColor={currentThemeColor}
                iconUrl={currentIconUrl}
                label="After"
              />
            </div>
          ) : (
            <div className="text-center py-6">
              <p className="text-sm text-muted-foreground">
                No previous builds found. Your first build will appear here for future comparisons.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
