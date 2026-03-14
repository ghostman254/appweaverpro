import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CreditCard, Loader2, LogIn, CheckCircle2, RefreshCw, ArrowLeft, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import { usePaymentStatus } from '@/hooks/usePaymentStatus';

const LIPIA_PAYMENT_LINK = 'https://lipia-online.vercel.app/link/appweaverpro';
const PAYPAL_PAYMENT_LINK = 'https://www.paypal.com/ncp/payment/R2HYWGJG43R6L';

type PaymentMethod = 'lipia' | 'paypal';

interface PaymentGateProps {
  children: React.ReactNode;
}

export function PaymentGate({ children }: PaymentGateProps) {
  const { user } = useAuth();
  const { isPaid, isLoading } = usePaymentStatus();
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('lipia');
  const [showPaymentFrame, setShowPaymentFrame] = useState(false);
  const [isIframeLoading, setIsIframeLoading] = useState(true);
  const [paypalOpened, setPaypalOpened] = useState(false);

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

  // Show Lipia embedded payment iframe
  if (showPaymentFrame && paymentMethod === 'lipia') {
    return (
      <div className="bg-card border border-border rounded-2xl p-4 sm:p-6 animate-in fade-in duration-300">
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

        <div className="relative w-full h-[75vh] min-h-[700px] max-h-[900px] rounded-xl overflow-hidden border border-border bg-background">
          {isIframeLoading && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-background z-10">
              <Loader2 className="w-8 h-8 text-primary animate-spin mb-4" />
              <p className="text-muted-foreground text-sm">Loading payment form...</p>
            </div>
          )}

          <iframe
            src={`${LIPIA_PAYMENT_LINK}?user_id=${user.id}`}
            className="w-full h-full border-0"
            onLoad={() => setIsIframeLoading(false)}
            sandbox="allow-forms allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox"
            title="Payment Form"
          />
        </div>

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

  // Show PayPal "opened in new tab" view
  if (paypalOpened) {
    return (
      <div className="bg-card border border-border rounded-2xl p-8 text-center animate-in fade-in duration-300">
        <div className="w-16 h-16 rounded-full bg-[hsl(var(--accent))]/20 flex items-center justify-center mx-auto mb-6">
          <ExternalLink className="w-8 h-8 text-primary" />
        </div>
        <h3 className="text-xl font-bold text-foreground mb-3">
          Complete Payment on PayPal
        </h3>
        <p className="text-muted-foreground mb-2 max-w-md mx-auto">
          A PayPal checkout tab has been opened. Please complete your payment there.
        </p>
        <p className="text-sm text-muted-foreground mb-6 max-w-md mx-auto">
          <strong>Important:</strong> Use the same email address as your account ({user.email}) so we can automatically verify your payment.
        </p>

        <div className="flex flex-col gap-3 items-center">
          <Button
            variant="hero"
            size="lg"
            className="gap-2"
            onClick={() => window.location.reload()}
          >
            <RefreshCw className="w-5 h-5" />
            I've Completed Payment — Refresh
          </Button>

          <a
            href={PAYPAL_PAYMENT_LINK}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-sm text-primary hover:underline"
          >
            <ExternalLink className="w-4 h-4" />
            Reopen PayPal checkout
          </a>

          <Button
            variant="ghost"
            size="sm"
            onClick={() => setPaypalOpened(false)}
            className="gap-2 mt-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to payment options
          </Button>
        </div>
      </div>
    );
  }

  // User hasn't paid - show payment prompt with method selection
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

      {/* Payment method selector */}
      <div className="mb-6">
        <p className="text-sm font-medium text-foreground text-center mb-3">Choose payment method:</p>
        <div className="flex gap-3 max-w-md mx-auto">
          <button
            onClick={() => setPaymentMethod('lipia')}
            className={`flex-1 flex items-center justify-center gap-2 rounded-xl border-2 p-4 transition-all duration-200 ${
              paymentMethod === 'lipia'
                ? 'border-primary bg-primary/5 shadow-md'
                : 'border-border bg-background hover:border-muted-foreground/30'
            }`}
          >
            <CreditCard className={`w-5 h-5 ${paymentMethod === 'lipia' ? 'text-primary' : 'text-muted-foreground'}`} />
            <span className={`text-sm font-semibold ${paymentMethod === 'lipia' ? 'text-primary' : 'text-muted-foreground'}`}>
              M-Pesa / Card
            </span>
          </button>

          <button
            onClick={() => setPaymentMethod('paypal')}
            className={`flex-1 flex items-center justify-center gap-2 rounded-xl border-2 p-4 transition-all duration-200 ${
              paymentMethod === 'paypal'
                ? 'border-primary bg-primary/5 shadow-md'
                : 'border-border bg-background hover:border-muted-foreground/30'
            }`}
          >
            <svg className={`w-5 h-5 ${paymentMethod === 'paypal' ? 'text-primary' : 'text-muted-foreground'}`} viewBox="0 0 24 24" fill="currentColor">
              <path d="M7.076 21.337H2.47a.641.641 0 0 1-.633-.74L4.944.901C5.026.382 5.474 0 5.998 0h7.46c2.57 0 4.578.543 5.69 1.81 1.01 1.15 1.304 2.42 1.012 4.287-.023.143-.047.288-.077.437-.983 5.05-4.349 6.797-8.647 6.797H9.603c-.564 0-1.04.408-1.13.964L7.076 21.337z"/>
              <path d="M18.429 7.534c-.004.03-.01.06-.013.09-1.16 5.96-5.13 8.012-10.21 8.012H6.163a1.268 1.268 0 0 0-1.252 1.07l-1.253 7.94a.643.643 0 0 0 .635.748h4.465a1.107 1.107 0 0 0 1.094-.916l.042-.22.864-5.478.056-.3a1.107 1.107 0 0 1 1.094-.917h.689c4.462 0 7.956-1.813 8.977-7.06.427-2.19.206-4.02-. 924-5.304a4.372 4.372 0 0 0-1.22-.665z" opacity=".7"/>
            </svg>
            <span className={`text-sm font-semibold ${paymentMethod === 'paypal' ? 'text-primary' : 'text-muted-foreground'}`}>
              PayPal
            </span>
          </button>
        </div>
      </div>

      {/* Payment button */}
      <div className="text-center space-y-4">
        {paymentMethod === 'lipia' ? (
          <>
            <Button 
              variant="hero" 
              size="xl" 
              className="gap-2"
              onClick={() => setShowPaymentFrame(true)}
            >
              <CreditCard className="w-5 h-5" />
              Pay Now with M-Pesa / Card
            </Button>
            <p className="text-xs text-muted-foreground">
              Secure payment powered by Lipia. Your access will be activated instantly.
            </p>
          </>
        ) : (
          <>
            <Button 
              variant="hero" 
              size="xl" 
              className="gap-2"
              onClick={() => {
                window.open(PAYPAL_PAYMENT_LINK, '_blank', 'noopener,noreferrer');
                setPaypalOpened(true);
              }}
            >
              <ExternalLink className="w-5 h-5" />
              Pay Now with PayPal
            </Button>
            <p className="text-xs text-muted-foreground">
              You'll be redirected to PayPal in a new tab. Use the same email as your account for automatic verification.
            </p>
          </>
        )}
      </div>
    </div>
  );
}
