import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CreditCard, Loader2, LogIn, CheckCircle2, RefreshCw, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import { usePaymentStatus } from '@/hooks/usePaymentStatus';

const PAYMENT_LINK = 'https://lipia-online.vercel.app/link/appweaverpro';

interface PaymentGateProps {
  children: React.ReactNode;
}

export function PaymentGate({ children }: PaymentGateProps) {
  const { user } = useAuth();
  const { isPaid, isLoading } = usePaymentStatus();
  const [showPaymentFrame, setShowPaymentFrame] = useState(false);
  const [isIframeLoading, setIsIframeLoading] = useState(true);

  // If user is not logged in, show login prompt
  if (!user) {
    return (
      <div className="bg-card border border-border rounded-2xl p-8 text-center">
        <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-6">
          <LogIn className="w-8 h-8 text-primary" />
        </div>
        <h3 className="text-xl font-bold text-foreground mb-3">
          Sign In Required
        </h3>
        <p className="text-muted-foreground mb-6 max-w-md mx-auto">
          Please sign in or create an account to access the Android app builder. 
          This helps us track your builds and ensure secure delivery.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link to="/login">
            <Button variant="outline" size="lg">
              Sign In
            </Button>
          </Link>
          <Link to="/signup">
            <Button variant="hero" size="lg">
              Create Account
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  // Show loading state while checking payment
  if (isLoading) {
    return (
      <div className="bg-card border border-border rounded-2xl p-8 text-center">
        <Loader2 className="w-8 h-8 text-primary animate-spin mx-auto mb-4" />
        <p className="text-muted-foreground">Checking payment status...</p>
      </div>
    );
  }

  // User has paid - show the builder form
  if (isPaid) {
    return <>{children}</>;
  }

  // Show embedded payment iframe
  if (showPaymentFrame) {
    return (
      <div className="bg-card border border-border rounded-2xl p-4 sm:p-6 animate-in fade-in duration-300">
        {/* Header with back button */}
        <div className="flex items-center gap-3 mb-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setShowPaymentFrame(false);
              setIsIframeLoading(true);
            }}
            className="gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Back
          </Button>
          <span className="text-sm text-muted-foreground">
            Complete your payment below
          </span>
        </div>

        {/* Iframe container - full height to avoid scrolling */}
        <div className="relative w-full h-[75vh] min-h-[700px] max-h-[900px] rounded-xl overflow-hidden border border-border bg-background">
          {/* Loading overlay */}
          {isIframeLoading && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-background z-10">
              <Loader2 className="w-8 h-8 text-primary animate-spin mb-4" />
              <p className="text-muted-foreground text-sm">Loading payment form...</p>
            </div>
          )}

          {/* Payment iframe */}
          <iframe
            src={`${PAYMENT_LINK}?user_id=${user.id}`}
            className="w-full h-full border-0"
            onLoad={() => setIsIframeLoading(false)}
            sandbox="allow-forms allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox"
            title="Payment Form"
          />
        </div>

        {/* Help text */}
        <div className="mt-4 text-center space-y-2">
          <p className="text-xs text-muted-foreground">
            Your access will be activated automatically once payment is confirmed.
          </p>
          <button
            onClick={() => window.location.reload()}
            className="inline-flex items-center gap-2 text-sm text-primary hover:underline"
          >
            <RefreshCw className="w-4 h-4" />
            Already paid? Click to refresh
          </button>
        </div>
      </div>
    );
  }

  // User hasn't paid - show payment prompt with "Pay Now" button
  return (
    <div className="bg-card border border-border rounded-2xl p-8 animate-in fade-in duration-300">
      <div className="text-center mb-8">
        <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-6">
          <CreditCard className="w-8 h-8 text-primary" />
        </div>
        <h3 className="text-xl font-bold text-foreground mb-3">
          One-Time Payment Required
        </h3>
        <p className="text-muted-foreground max-w-md mx-auto">
          Unlock unlimited Android app builds with a single payment. 
          Generate Play Store-ready App Bundles anytime, forever.
        </p>
      </div>

      {/* Features included */}
      <div className="bg-muted/50 rounded-xl p-6 mb-8">
        <h4 className="font-semibold text-foreground mb-4 text-center">
          What you get:
        </h4>
        <ul className="space-y-3 max-w-sm mx-auto">
          <li className="flex items-center gap-3">
            <CheckCircle2 className="w-5 h-5 text-primary flex-shrink-0" />
            <span className="text-sm text-foreground">Unlimited Android App Builds</span>
          </li>
          <li className="flex items-center gap-3">
            <CheckCircle2 className="w-5 h-5 text-primary flex-shrink-0" />
            <span className="text-sm text-foreground">Play Store Ready .aab Files</span>
          </li>
          <li className="flex items-center gap-3">
            <CheckCircle2 className="w-5 h-5 text-primary flex-shrink-0" />
            <span className="text-sm text-foreground">Custom Branding & Icons</span>
          </li>
          <li className="flex items-center gap-3">
            <CheckCircle2 className="w-5 h-5 text-primary flex-shrink-0" />
            <span className="text-sm text-foreground">Build History & Downloads</span>
          </li>
          <li className="flex items-center gap-3">
            <CheckCircle2 className="w-5 h-5 text-primary flex-shrink-0" />
            <span className="text-sm text-foreground">Lifetime Access</span>
          </li>
        </ul>
      </div>

      {/* Payment button */}
      <div className="text-center space-y-4">
        <Button 
          variant="hero" 
          size="xl" 
          className="gap-2"
          onClick={() => setShowPaymentFrame(true)}
        >
          <CreditCard className="w-5 h-5" />
          Pay Now to Unlock
        </Button>
        
        <p className="text-xs text-muted-foreground">
          Secure payment powered by Lipia. Your access will be activated instantly.
        </p>
      </div>
    </div>
  );
}
