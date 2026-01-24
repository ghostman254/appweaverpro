import { useEffect, useState } from 'react';
import { Loader2, CheckCircle, Package, Settings, Shield, Smartphone, XCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface BuildProgressProps {
  onComplete: (downloadUrl: string) => void;
  onError: (error: string) => void;
  buildPromise?: Promise<{ success: boolean; downloadUrl?: string; errors?: string[] }>;
}

const BUILD_STEPS = [
  { icon: Settings, label: 'Validating configuration...', duration: 1500 },
  { icon: Shield, label: 'Checking Play Store compliance...', duration: 2000 },
  { icon: Smartphone, label: 'Generating Android project...', duration: 2500 },
  { icon: Package, label: 'Building App Bundle (.aab)...', duration: 3000 },
];

export function BuildProgress({ onComplete, onError, buildPromise }: BuildProgressProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [progress, setProgress] = useState(0);
  const [buildResult, setBuildResult] = useState<{ success: boolean; downloadUrl?: string; errors?: string[] } | null>(null);
  const [waiting, setWaiting] = useState(false);

  useEffect(() => {
    if (!buildPromise) return;

    // Start tracking the real build
    buildPromise.then((result) => {
      setBuildResult(result);
      if (result.success && result.downloadUrl) {
        setProgress(100);
        setCurrentStep(BUILD_STEPS.length);
        setTimeout(() => onComplete(result.downloadUrl!), 500);
      } else {
        onError(result.errors?.join(', ') || 'Build failed');
      }
    }).catch((error) => {
      onError(error.message || 'Build failed');
    });
  }, [buildPromise, onComplete, onError]);

  useEffect(() => {
    const totalDuration = BUILD_STEPS.reduce((sum, step) => sum + step.duration, 0);
    let elapsed = 0;
    let stepIndex = 0;
    let stepElapsed = 0;

    const interval = setInterval(() => {
      // If build completed, stop the animation
      if (buildResult?.success) {
        clearInterval(interval);
        return;
      }

      elapsed += 50;
      stepElapsed += 50;
      
      // Calculate overall progress (cap at 95% until build completes)
      const overallProgress = Math.min((elapsed / totalDuration) * 95, 95);
      setProgress(overallProgress);

      // Move to next step if current step is complete
      if (stepElapsed >= BUILD_STEPS[stepIndex].duration) {
        if (stepIndex < BUILD_STEPS.length - 1) {
          stepIndex++;
          setCurrentStep(stepIndex);
          stepElapsed = 0;
        } else {
          // At last step, wait for build to complete
          setWaiting(true);
        }
      }
    }, 50);

    return () => clearInterval(interval);
  }, [buildResult]);

  return (
    <div className="bg-card rounded-2xl border border-border p-8 shadow-lg animate-scale-in">
      <div className="text-center mb-8">
        <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-primary/10 flex items-center justify-center">
          <Loader2 className="w-8 h-8 text-primary animate-spin" />
        </div>
        <h3 className="text-xl font-bold text-foreground mb-2">Building Your App</h3>
        <p className="text-muted-foreground">
          {waiting ? 'Finalizing your Android App Bundle...' : 'Please wait while we generate your Android App Bundle'}
        </p>
      </div>

      {/* Progress bar */}
      <div className="mb-8">
        <div className="h-2 bg-muted rounded-full overflow-hidden">
          <div
            className="h-full bg-primary transition-all duration-200 ease-out rounded-full"
            style={{ width: `${progress}%` }}
          />
        </div>
        <div className="flex justify-between mt-2">
          <span className="text-sm text-muted-foreground">Progress</span>
          <span className="text-sm font-medium text-foreground">{Math.round(progress)}%</span>
        </div>
      </div>

      {/* Build steps */}
      <div className="space-y-3">
        {BUILD_STEPS.map((step, index) => {
          const Icon = step.icon;
          const isComplete = index < currentStep || buildResult?.success;
          const isCurrent = index === currentStep && !buildResult?.success;
          const isPending = index > currentStep && !buildResult?.success;

          return (
            <div
              key={index}
              className={`flex items-center gap-3 p-3 rounded-lg transition-all duration-300 ${
                isCurrent ? 'bg-primary/10' : isComplete ? 'bg-success/5' : 'bg-muted/50'
              }`}
            >
              <div
                className={`w-8 h-8 rounded-lg flex items-center justify-center transition-all duration-300 ${
                  isComplete
                    ? 'bg-success text-success-foreground'
                    : isCurrent
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-muted text-muted-foreground'
                }`}
              >
                {isComplete ? (
                  <CheckCircle className="w-4 h-4" />
                ) : isCurrent ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Icon className="w-4 h-4" />
                )}
              </div>
              <span
                className={`text-sm font-medium transition-colors ${
                  isPending ? 'text-muted-foreground' : 'text-foreground'
                }`}
              >
                {step.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

interface BuildErrorProps {
  error: string;
  onRetry: () => void;
}

export function BuildError({ error, onRetry }: BuildErrorProps) {
  return (
    <div className="bg-card rounded-2xl border border-destructive/50 p-8 shadow-lg animate-scale-in">
      <div className="text-center mb-6">
        <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-destructive/10 flex items-center justify-center">
          <XCircle className="w-8 h-8 text-destructive" />
        </div>
        <h3 className="text-xl font-bold text-foreground mb-2">Build Failed</h3>
        <p className="text-muted-foreground mb-4">
          There was an error building your app:
        </p>
        <p className="text-destructive text-sm bg-destructive/10 rounded-lg p-3">
          {error}
        </p>
      </div>

      <Button variant="outline" className="w-full" onClick={onRetry}>
        Try Again
      </Button>
    </div>
  );
}
