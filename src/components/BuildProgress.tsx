import { useEffect, useState } from 'react';
import { Loader2, CheckCircle, Package, Settings, Shield, Smartphone } from 'lucide-react';

interface BuildProgressProps {
  onComplete: () => void;
}

const BUILD_STEPS = [
  { icon: Settings, label: 'Validating configuration...', duration: 1500 },
  { icon: Shield, label: 'Checking Play Store compliance...', duration: 2000 },
  { icon: Smartphone, label: 'Generating Android project...', duration: 2500 },
  { icon: Package, label: 'Building App Bundle (.aab)...', duration: 3000 },
];

export function BuildProgress({ onComplete }: BuildProgressProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const totalDuration = BUILD_STEPS.reduce((sum, step) => sum + step.duration, 0);
    let elapsed = 0;
    let stepIndex = 0;
    let stepElapsed = 0;

    const interval = setInterval(() => {
      elapsed += 50;
      stepElapsed += 50;
      
      // Calculate overall progress
      const overallProgress = Math.min((elapsed / totalDuration) * 100, 100);
      setProgress(overallProgress);

      // Move to next step if current step is complete
      if (stepElapsed >= BUILD_STEPS[stepIndex].duration) {
        if (stepIndex < BUILD_STEPS.length - 1) {
          stepIndex++;
          setCurrentStep(stepIndex);
          stepElapsed = 0;
        }
      }

      // Complete the build
      if (elapsed >= totalDuration) {
        clearInterval(interval);
        setTimeout(onComplete, 500);
      }
    }, 50);

    return () => clearInterval(interval);
  }, [onComplete]);

  return (
    <div className="bg-card rounded-2xl border border-border p-8 shadow-lg animate-scale-in">
      <div className="text-center mb-8">
        <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-primary/10 flex items-center justify-center">
          <Loader2 className="w-8 h-8 text-primary animate-spin" />
        </div>
        <h3 className="text-xl font-bold text-foreground mb-2">Building Your App</h3>
        <p className="text-muted-foreground">
          Please wait while we generate your Android App Bundle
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
    </div>
  );
}
