import { Link } from 'react-router-dom';
import { CreditCard, Loader2, ExternalLink, LogIn, CheckCircle2, RefreshCw } from 'lucide-react';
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

  // User hasn't paid - show payment prompt
  return (
    <div className="bg-card border border-border rounded-2xl p-8">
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
          onClick={() => {
            const width = 500;
            const height = 700;
            const left = window.screenX + (window.outerWidth - width) / 2;
            const top = window.screenY + (window.outerHeight - height) / 2;
            window.open(
              `${PAYMENT_LINK}?user_id=${user.id}`,
              'PaymentWindow',
              `width=${width},height=${height},left=${left},top=${top},resizable=yes,scrollbars=yes`
            );
          }}
        >
          <CreditCard className="w-5 h-5" />
          Pay Now to Unlock
        </Button>
        
        <p className="text-xs text-muted-foreground">
          After payment, return here and your access will be activated automatically.
        </p>

        {/* Refresh button for manual check */}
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
