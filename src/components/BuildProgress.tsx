import { useEffect, useState, useRef } from 'react';
import { Loader2, CheckCircle, Package, Settings, Shield, Smartphone, XCircle, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { pollBuildStatus, type BuildStatus, type BuildResponse } from '@/lib/buildApi';

interface BuildProgressProps {
  buildId?: string;
  onComplete: (downloadUrl: string, buildId?: string) => void;
  onError: (error: string) => void;
  buildPromise?: Promise<BuildResponse>;
}

const BUILD_STEPS = [
  { icon: Settings, label: 'Validating configuration...', duration: 2000 },
  { icon: Shield, label: 'Checking Play Store compliance...', duration: 3000 },
  { icon: Smartphone, label: 'Generating Android project...', duration: 60000 },
  { icon: Package, label: 'Building App Bundle (.aab)...', duration: 180000 },
];

export function BuildProgress({ buildId, onComplete, onError, buildPromise }: BuildProgressProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [progress, setProgress] = useState(0);
  const [buildStatus, setBuildStatus] = useState<BuildStatus | null>(null);
  const [activeBuildId, setActiveBuildId] = useState<string | undefined>(buildId);
  const [estimatedTime, setEstimatedTime] = useState('5-10 minutes');
  const pollingStarted = useRef(false);

  // Handle initial build promise
  useEffect(() => {
    if (!buildPromise) return;

    buildPromise.then((result) => {
      if (result.success) {
        // If build completed immediately (simulated mode)
        if (result.status === 'completed' && result.downloadUrl) {
          setProgress(100);
          setCurrentStep(BUILD_STEPS.length);
          setTimeout(() => onComplete(result.downloadUrl!, result.buildId), 500);
        } else if (result.buildId) {
          // GitHub mode - need to poll
          setActiveBuildId(result.buildId);
          setProgress(15);
          setCurrentStep(1);
        }
      } else {
        onError(result.errors?.join(', ') || 'Build failed to start');
      }
    }).catch((error) => {
      onError(error.message || 'Build failed to start');
    });
  }, [buildPromise, onComplete, onError]);

  // Poll for build status once we have a build ID
  useEffect(() => {
    if (!activeBuildId || pollingStarted.current) return;
    pollingStarted.current = true;

    pollBuildStatus(
      activeBuildId,
      (status) => {
        setBuildStatus(status);
        
        // Update progress based on status
        if (status.status === 'building') {
          setCurrentStep(2);
          // Gradually increase progress while building
          setProgress((prev) => Math.min(prev + 1, 90));
        } else if (status.status === 'completed') {
          setProgress(100);
          setCurrentStep(BUILD_STEPS.length);
          if (status.download_url) {
            setTimeout(() => onComplete(status.download_url!, status.id), 500);
          } else {
            onError('Build completed but download URL is missing');
          }
        } else if (status.status === 'failed') {
          onError(status.error_message || 'Build failed');
        }
      },
      5000, // Poll every 5 seconds
      120 // Max 10 minutes
    ).then((finalStatus) => {
      if (!finalStatus) {
        onError('Build timed out. Please try again.');
      }
    });
  }, [activeBuildId, onComplete, onError]);

  // Animate progress while waiting
  useEffect(() => {
    if (buildStatus?.status === 'completed' || buildStatus?.status === 'failed') return;

    const interval = setInterval(() => {
      setProgress((prev) => {
        // Slowly progress to give feedback, but cap at 85% until actually complete
        if (prev < 85) {
          return prev + 0.5;
        }
        return prev;
      });
    }, 2000);

    return () => clearInterval(interval);
  }, [buildStatus]);

  // Update estimated time based on progress
  useEffect(() => {
    if (progress < 20) {
      setEstimatedTime('5-10 minutes');
    } else if (progress < 50) {
      setEstimatedTime('3-7 minutes');
    } else if (progress < 80) {
      setEstimatedTime('1-3 minutes');
    } else {
      setEstimatedTime('Less than 1 minute');
    }
  }, [progress]);

  return (
    <div className="bg-card rounded-2xl border border-border p-8 shadow-lg animate-scale-in">
      <div className="text-center mb-8">
        <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-primary/10 flex items-center justify-center">
          <Loader2 className="w-8 h-8 text-primary animate-spin" />
        </div>
        <h3 className="text-xl font-bold text-foreground mb-2">Building Your App</h3>
        <p className="text-muted-foreground mb-2">
          Your Android App Bundle is being generated using GitHub Actions
        </p>
        <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
          <Clock className="w-4 h-4" />
          <span>Estimated time: {estimatedTime}</span>
        </div>
      </div>

      {/* Progress bar */}
      <div className="mb-8">
        <div className="h-2 bg-muted rounded-full overflow-hidden">
          <div
            className="h-full bg-primary transition-all duration-1000 ease-out rounded-full"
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
          const isComplete = index < currentStep;
          const isCurrent = index === currentStep;
          const isPending = index > currentStep;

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

      {/* Build ID for reference */}
      {activeBuildId && (
        <div className="mt-6 pt-4 border-t border-border">
          <p className="text-xs text-muted-foreground text-center">
            Build ID: <code className="bg-muted px-1 py-0.5 rounded">{activeBuildId}</code>
          </p>
        </div>
      )}
    </div>
  );
}

interface BuildErrorProps {
  error: string;
  onRetry: () => void;
}

function parseErrorMessage(error: string): { step: string | null; details: string } {
  // Check if error contains step information
  const stepMatch = error.match(/Build failed at step:\s*(.+?)(?:\n|$)/i);
  const step = stepMatch ? stepMatch[1].trim() : null;
  
  // Extract details if present
  const detailsMatch = error.match(/Details:\s*([\s\S]+)/i);
  const details = detailsMatch ? detailsMatch[1].trim() : error;
  
  return { step, details };
}

export function BuildError({ error, onRetry }: BuildErrorProps) {
  const { step, details } = parseErrorMessage(error);
  
  return (
    <div className="bg-card rounded-2xl border border-destructive/50 p-8 shadow-lg animate-scale-in">
      <div className="text-center mb-6">
        <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-destructive/10 flex items-center justify-center">
          <XCircle className="w-8 h-8 text-destructive" />
        </div>
        <h3 className="text-xl font-bold text-foreground mb-2">Build Failed</h3>
        
        {step && (
          <div className="mb-3">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-destructive/10 text-destructive text-sm font-medium">
              <Settings className="w-3.5 h-3.5" />
              Failed at: {step}
            </span>
          </div>
        )}
        
        <p className="text-muted-foreground mb-4">
          {step ? 'Error details:' : 'There was an error building your app:'}
        </p>
        
        <div className="bg-destructive/10 rounded-lg p-4 text-left max-h-48 overflow-y-auto">
          <pre className="text-destructive text-xs whitespace-pre-wrap break-words font-mono">
            {details}
          </pre>
        </div>
        
        <p className="text-muted-foreground text-xs mt-3">
          Check the GitHub Actions logs for complete build details
        </p>
      </div>

      <Button variant="outline" className="w-full" onClick={onRetry}>
        Try Again
      </Button>
    </div>
  );
}
