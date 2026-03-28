import { useState } from 'react';
import { CheckCircle, Download, ExternalLink, Shield, Smartphone, FileKey, Image, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { downloadBuildArtifact } from '@/lib/buildApi';
import type { AppFormData } from '@/lib/validation';

interface SuccessViewProps {
  formData: AppFormData;
  downloadUrl: string;
  buildId: string;
  onReset: () => void;
}

const CHECKLIST_ITEMS = [
  { icon: Shield, label: 'Privacy policy included', description: 'Link embedded in app settings' },
  { icon: FileKey, label: 'Minimal permissions', description: 'Only INTERNET and NETWORK_STATE' },
  { icon: Smartphone, label: 'Native UI elements', description: 'Splash screen, loading indicator, offline screen' },
  { icon: Image, label: 'Valid app icon', description: '512×512 PNG format' },
];

export function SuccessView({ formData, downloadUrl, buildId, onReset }: SuccessViewProps) {
  const { toast } = useToast();
  const [downloadingAab, setDownloadingAab] = useState(false);
  const [downloadingApk, setDownloadingApk] = useState(false);

  const handleDownload = async (type: 'aab' | 'apk') => {
    const setLoading = type === 'aab' ? setDownloadingAab : setDownloadingApk;
    setLoading(true);
    try {
      await downloadBuildArtifact(buildId, type);
    } catch (err: any) {
      toast({ title: 'Download failed', description: err.message, variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="animate-scale-in">
      {/* Success header */}
      <div className="bg-gradient-to-br from-primary/10 via-primary/5 to-transparent rounded-2xl p-8 text-center mb-6">
        <div className="w-20 h-20 mx-auto mb-6 rounded-2xl bg-primary shadow-glow flex items-center justify-center animate-pulse-glow">
          <CheckCircle className="w-10 h-10 text-primary-foreground" />
        </div>
        <h2 className="text-2xl font-bold text-foreground mb-2">
          App Build Ready!
        </h2>
        <p className="text-muted-foreground max-w-md mx-auto">
          Your Android App Bundle and APK have been generated successfully.
        </p>
      </div>

      {/* Download section */}
      <div className="bg-card rounded-xl border border-border p-6 mb-6">
        <h3 className="font-semibold text-foreground mb-4">Download Your App</h3>
        <div className="space-y-4">
          {/* AAB Download */}
          <div className="flex flex-col sm:flex-row items-center gap-4 p-4 bg-muted/50 rounded-lg">
            <div className="flex-1">
              <p className="font-medium text-foreground">Android App Bundle (.aab)</p>
              <p className="text-sm text-muted-foreground">
                For Google Play Store submission
              </p>
            </div>
            <Button variant="hero" size="lg" onClick={() => handleDownload('aab')} disabled={downloadingAab}>
              {downloadingAab ? <Loader2 className="w-5 h-5 animate-spin" /> : <Download className="w-5 h-5" />}
              {downloadingAab ? 'Downloading…' : 'Download .aab'}
            </Button>
          </div>
          
          {/* APK Download */}
          <div className="flex flex-col sm:flex-row items-center gap-4 p-4 bg-muted/50 rounded-lg">
            <div className="flex-1">
              <p className="font-medium text-foreground">APK File (.apk)</p>
              <p className="text-sm text-muted-foreground">
                For direct installation on devices
              </p>
            </div>
            <Button variant="outline" size="lg" onClick={() => handleDownload('apk')} disabled={downloadingApk}>
              {downloadingApk ? <Loader2 className="w-5 h-5 animate-spin" /> : <Download className="w-5 h-5" />}
              {downloadingApk ? 'Downloading…' : 'Download .apk'}
            </Button>
          </div>
        </div>
      </div>

      {/* Play Store readiness checklist */}
      <div className="bg-card rounded-xl border border-border p-6 mb-6">
        <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
          <Shield className="w-5 h-5 text-primary" />
          Play Store Readiness Checklist
        </h3>
        <div className="space-y-3">
          {CHECKLIST_ITEMS.map((item, index) => (
            <div key={index} className="checklist-item">
              <div className="w-8 h-8 rounded-lg bg-success/10 flex items-center justify-center flex-shrink-0">
                <CheckCircle className="w-4 h-4 text-success" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-foreground">{item.label}</p>
                <p className="text-xs text-muted-foreground">{item.description}</p>
              </div>
            </div>
          ))}
          <div className="checklist-item">
            <div className="w-8 h-8 rounded-lg bg-success/10 flex items-center justify-center flex-shrink-0">
              <CheckCircle className="w-4 h-4 text-success" />
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium text-foreground">Play Store-ready bundle</p>
              <p className="text-xs text-muted-foreground">Android App Bundle (.aab) format</p>
            </div>
          </div>
        </div>
      </div>

      {/* Next steps */}
      <div className="bg-muted/50 rounded-xl border border-border p-6 mb-6">
        <h3 className="font-semibold text-foreground mb-3">Next Steps</h3>
        <ol className="space-y-2 text-sm text-muted-foreground">
          <li className="flex items-start gap-2">
            <span className="w-5 h-5 rounded-full bg-primary/10 text-primary text-xs font-bold flex items-center justify-center flex-shrink-0 mt-0.5">1</span>
            <span>Sign in to Google Play Console</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="w-5 h-5 rounded-full bg-primary/10 text-primary text-xs font-bold flex items-center justify-center flex-shrink-0 mt-0.5">2</span>
            <span>Create a new app and fill in the store listing details</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="w-5 h-5 rounded-full bg-primary/10 text-primary text-xs font-bold flex items-center justify-center flex-shrink-0 mt-0.5">3</span>
            <span>Upload this .aab file in the Production release track</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="w-5 h-5 rounded-full bg-primary/10 text-primary text-xs font-bold flex items-center justify-center flex-shrink-0 mt-0.5">4</span>
            <span>Complete the content rating questionnaire</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="w-5 h-5 rounded-full bg-primary/10 text-primary text-xs font-bold flex items-center justify-center flex-shrink-0 mt-0.5">5</span>
            <span>Submit for review!</span>
          </li>
        </ol>
        <a
          href="https://play.google.com/console"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 mt-4 text-sm text-primary hover:underline"
        >
          Open Google Play Console
          <ExternalLink className="w-4 h-4" />
        </a>
      </div>

      {/* Build another */}
      <div className="text-center">
        <Button variant="outline" onClick={onReset}>
          Build Another App
        </Button>
      </div>
    </div>
  );
}
