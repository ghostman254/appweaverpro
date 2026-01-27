import { Link } from 'react-router-dom';
import { UserMenu } from './UserMenu';
import { ThemeToggle } from './ThemeToggle';
import logo from '@/assets/logo.png';

export function Header() {
  return (
    <header className="border-b border-border bg-card/80 backdrop-blur-sm sticky top-0 z-50">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-3">
          <img src={logo} alt="App Weaver Pro" className="h-12 w-auto" />
          <div>
            <h1 className="font-bold text-lg text-foreground">App Weaver <span className="text-accent">Pro</span></h1>
            <p className="text-xs text-muted-foreground">Android App Builder</p>
          </div>
        </Link>
        <div className="flex items-center gap-4">
          <nav className="hidden md:flex items-center gap-6">
            <a href="/#features" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
              Features
            </a>
            <Link to="/how-it-works" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
              How it Works
            </Link>
          </nav>
          <ThemeToggle />
          <UserMenu />
        </div>
      </div>
    </header>
  );
}
