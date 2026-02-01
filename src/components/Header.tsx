import { Link, useLocation, useNavigate } from 'react-router-dom';
import { UserMenu } from './UserMenu';
import logo from '@/assets/logo.png';

export function Header() {
  const location = useLocation();
  const navigate = useNavigate();

  const scrollToSection = (sectionId: string) => {
    // If not on home page, navigate there first
    if (location.pathname !== '/') {
      navigate('/');
      // Wait for navigation, then scroll
      setTimeout(() => {
        const element = document.getElementById(sectionId);
        element?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 100);
    } else {
      const element = document.getElementById(sectionId);
      element?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <header className="fixed top-4 left-1/2 -translate-x-1/2 z-50 w-[95%] max-w-5xl">
      <div className="glass-strong rounded-2xl px-4 md:px-6 h-14 flex items-center justify-between shadow-lg">
        {/* Logo */}
        <button
          onClick={() => {
            if (location.pathname !== '/') {
              navigate('/');
            }
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="flex items-center gap-2 cursor-pointer"
        >
          <img src={logo} alt="App Weaver Pro" className="h-9 w-auto" />
          <span className="font-bold text-foreground hidden sm:inline">
            App Weaver <span className="text-accent">Pro</span>
          </span>
        </button>
        
        {/* Centered Navigation */}
        <nav className="hidden md:flex items-center gap-1 absolute left-1/2 -translate-x-1/2">
          <button
            onClick={() => scrollToSection('features')}
            className="px-4 py-2 text-sm text-muted-foreground hover:text-foreground hover:bg-foreground/5 rounded-lg transition-all duration-200"
          >
            Features
          </button>
          <button
            onClick={() => scrollToSection('how-it-works')}
            className="px-4 py-2 text-sm text-muted-foreground hover:text-foreground hover:bg-foreground/5 rounded-lg transition-all duration-200"
          >
            How it Works
          </button>
          <button
            onClick={() => scrollToSection('faq')}
            className="px-4 py-2 text-sm text-muted-foreground hover:text-foreground hover:bg-foreground/5 rounded-lg transition-all duration-200"
          >
            FAQ
          </button>
        </nav>
        
        {/* Right side */}
        <div className="flex items-center gap-2">
          <UserMenu />
        </div>
      </div>
    </header>
  );
}
