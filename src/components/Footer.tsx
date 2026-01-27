import { Link } from 'react-router-dom';
import logo from '@/assets/logo.png';

export function Footer() {
  return (
    <footer className="border-t border-border bg-card py-8">
      <div className="container mx-auto px-4">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-3">
            <img src={logo} alt="App Weaver Pro" className="h-10 w-auto" />
            <span className="font-semibold text-foreground">App Weaver <span className="text-accent">Pro</span></span>
          </Link>
          
          <p className="text-sm text-muted-foreground text-center">
            Weave your website into a Play Store-ready Android app. No coding required.
          </p>
          
          <div className="flex items-center gap-6">
            <Link to="/privacy" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
              Privacy
            </Link>
            <Link to="/terms" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
              Terms
            </Link>
            <Link to="/how-it-works" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
              How it Works
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
