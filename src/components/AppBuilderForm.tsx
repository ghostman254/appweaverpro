import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Globe, Package, Type, Shield, AlertCircle, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { IconUpload } from '@/components/IconUpload';
import { ColorPicker } from '@/components/ColorPicker';
import { BuildProgress, BuildError } from '@/components/BuildProgress';
import { SuccessView } from '@/components/SuccessView';
import { appFormSchema, generatePackageName, type AppFormData } from '@/lib/validation';
import { startBuild, fileToBase64, type BuildResponse } from '@/lib/buildApi';
import { toast } from 'sonner';

type BuildState = 'form' | 'building' | 'success' | 'error';

export function AppBuilderForm() {
  const [buildState, setBuildState] = useState<BuildState>('form');
  const [submittedData, setSubmittedData] = useState<AppFormData | null>(null);
  const [appIcon, setAppIcon] = useState<File | null>(null);
  const [downloadUrl, setDownloadUrl] = useState<string>('');
  const [buildError, setBuildError] = useState<string>('');
  const [buildPromise, setBuildPromise] = useState<Promise<BuildResponse> | undefined>();

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isValid },
  } = useForm<AppFormData>({
    resolver: zodResolver(appFormSchema),
    mode: 'onChange',
    defaultValues: {
      websiteUrl: '',
      appName: '',
      packageName: '',
      privacyPolicyUrl: '',
      themeColor: '#22C55E',
    },
  });

  const websiteUrl = watch('websiteUrl');
  const appName = watch('appName');
  const packageName = watch('packageName');
  const themeColor = watch('themeColor');

  const onSubmit = async (data: AppFormData) => {
    setSubmittedData({ ...data, appIcon });
    setBuildState('building');

    try {
      // Convert icon to base64 if present
      let iconBase64: string | undefined;
      if (appIcon) {
        iconBase64 = await fileToBase64(appIcon);
      }

      // Start the build
      const promise = startBuild({
        websiteUrl: data.websiteUrl,
        appName: data.appName,
        packageName: data.packageName,
        privacyPolicyUrl: data.privacyPolicyUrl,
        themeColor: data.themeColor,
        iconBase64,
      });

      setBuildPromise(promise);
    } catch (error) {
      console.error('Build submission error:', error);
      setBuildError('Failed to start build. Please try again.');
      setBuildState('error');
    }
  };

  const handleBuildComplete = (url: string) => {
    setDownloadUrl(url);
    setBuildState('success');
    toast.success('Your Android App Bundle is ready!');
  };

  const handleBuildError = (error: string) => {
    setBuildError(error);
    setBuildState('error');
    toast.error('Build failed: ' + error);
  };

  const handleReset = () => {
    setBuildState('form');
    setSubmittedData(null);
    setAppIcon(null);
    setDownloadUrl('');
    setBuildError('');
    setBuildPromise(undefined);
  };

  if (buildState === 'building') {
    return (
      <BuildProgress
        onComplete={handleBuildComplete}
        onError={handleBuildError}
        buildPromise={buildPromise}
      />
    );
  }

  if (buildState === 'error') {
    return <BuildError error={buildError} onRetry={handleReset} />;
  }

  if (buildState === 'success' && submittedData) {
    return (
      <SuccessView
        formData={submittedData}
        downloadUrl={downloadUrl}
        onReset={handleReset}
      />
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* Website URL */}
      <div className="form-section">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
            <Globe className="w-4 h-4 text-primary" />
          </div>
          <h3 className="font-semibold text-foreground">Website Details</h3>
        </div>

        <div className="space-y-4">
          <div>
            <label htmlFor="websiteUrl" className="input-label">
              Website URL <span className="text-destructive">*</span>
            </label>
            <Input
              id="websiteUrl"
              type="url"
              placeholder="https://yourwebsite.com"
              {...register('websiteUrl')}
              className={errors.websiteUrl ? 'border-destructive' : ''}
            />
            {errors.websiteUrl && (
              <div className="flex items-center gap-2 text-destructive text-sm mt-2">
                <AlertCircle className="w-4 h-4" />
                <span>{errors.websiteUrl.message}</span>
              </div>
            )}
            <p className="input-hint">
              The website that will be displayed inside your Android app.
            </p>
          </div>

          <div>
            <label htmlFor="privacyPolicyUrl" className="input-label">
              Privacy Policy URL <span className="text-destructive">*</span>
            </label>
            <Input
              id="privacyPolicyUrl"
              type="url"
              placeholder="https://yourwebsite.com/privacy"
              {...register('privacyPolicyUrl')}
              className={errors.privacyPolicyUrl ? 'border-destructive' : ''}
            />
            {errors.privacyPolicyUrl && (
              <div className="flex items-center gap-2 text-destructive text-sm mt-2">
                <AlertCircle className="w-4 h-4" />
                <span>{errors.privacyPolicyUrl.message}</span>
              </div>
            )}
            <p className="input-hint">
              Required by Google Play. Must be accessible and describe how you handle user data.
            </p>
          </div>
        </div>
      </div>

      {/* App Identity */}
      <div className="form-section">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
            <Type className="w-4 h-4 text-primary" />
          </div>
          <h3 className="font-semibold text-foreground">App Identity</h3>
        </div>

        <div className="space-y-4">
          <div>
            <label htmlFor="appName" className="input-label">
              App Name <span className="text-destructive">*</span>
            </label>
            <Input
              id="appName"
              type="text"
              placeholder="My Awesome App"
              maxLength={30}
              {...register('appName')}
              className={errors.appName ? 'border-destructive' : ''}
            />
            {errors.appName && (
              <div className="flex items-center gap-2 text-destructive text-sm mt-2">
                <AlertCircle className="w-4 h-4" />
                <span>{errors.appName.message}</span>
              </div>
            )}
            <p className="input-hint">
              {appName.length}/30 characters. Avoid trademarks and restricted words.
            </p>
          </div>

          <div>
            <label htmlFor="packageName" className="input-label">
              Package Name <span className="text-destructive">*</span>
            </label>
            <div className="relative">
              <Input
                id="packageName"
                type="text"
                placeholder="com.example.app"
                {...register('packageName')}
                className={errors.packageName ? 'border-destructive' : ''}
              />
              {websiteUrl && appName && !packageName && (
                <button
                  type="button"
                  onClick={() => {
                    const suggested = generatePackageName(websiteUrl, appName);
                    setValue('packageName', suggested, { shouldValidate: true });
                  }}
                  className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1 px-2 py-1 rounded bg-primary/10 text-primary text-xs hover:bg-primary/20 transition-colors"
                >
                  <Sparkles className="w-3 h-3" />
                  Auto-generate
                </button>
              )}
            </div>
            {errors.packageName && (
              <div className="flex items-center gap-2 text-destructive text-sm mt-2">
                <AlertCircle className="w-4 h-4" />
                <span>{errors.packageName.message}</span>
              </div>
            )}
            <p className="input-hint">
              Unique identifier in reverse-domain format. Cannot be changed after publishing.
            </p>
          </div>
        </div>
      </div>

      {/* App Appearance */}
      <div className="form-section">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
            <Package className="w-4 h-4 text-primary" />
          </div>
          <h3 className="font-semibold text-foreground">App Appearance</h3>
        </div>

        <div className="space-y-6">
          <IconUpload
            value={appIcon}
            onChange={setAppIcon}
          />

          <ColorPicker
            value={themeColor}
            onChange={(color) => setValue('themeColor', color, { shouldValidate: true })}
          />
        </div>
      </div>

      {/* Compliance notice */}
      <div className="bg-primary/5 border border-primary/20 rounded-xl p-4">
        <div className="flex items-start gap-3">
          <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
            <Shield className="w-4 h-4 text-primary" />
          </div>
          <div>
            <h4 className="font-medium text-foreground text-sm mb-1">
              Play Store Compliance Built-In
            </h4>
            <p className="text-xs text-muted-foreground">
              Your app will include native UI elements (splash screen, loading indicator, offline screen), 
              minimal permissions (INTERNET and NETWORK_STATE only), and embedded privacy policy links 
              to maximize approval chances.
            </p>
          </div>
        </div>
      </div>

      {/* Submit button */}
      <Button
        type="submit"
        variant="hero"
        size="xl"
        className="w-full"
        disabled={!isValid}
      >
        <Sparkles className="w-5 h-5" />
        Generate Android App
      </Button>

      <p className="text-center text-xs text-muted-foreground">
        By generating an app, you confirm you have the rights to the website content 
        and agree to comply with Google Play Developer policies.
      </p>
    </form>
  );
}
