import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { Globe, Settings, Package, Upload, CheckCircle, Smartphone } from 'lucide-react';
import { ParallaxOrb } from '@/components/ParallaxOrb';

const steps = [
  {
    icon: Globe,
    title: '1. Enter Your Website URL',
    description: 'Provide the URL of the website you want to convert into an Android app. We support any publicly accessible website, including PWAs and responsive sites.',
    details: [
      'Works with any website that loads in a mobile browser',
      'HTTPS websites recommended for best security',
      'Responsive websites work best for the mobile experience'
    ]
  },
  {
    icon: Settings,
    title: '2. Configure Your App',
    description: 'Customize your app\'s appearance and identity with a unique name, package name, theme color, and app icon.',
    details: [
      'App name appears on the device home screen',
      'Package name (e.g., com.yourcompany.app) uniquely identifies your app',
      'Theme color is used for the splash screen and status bar',
      'Upload a 512x512 PNG icon for best results'
    ]
  },
  {
    icon: Package,
    title: '3. Build Your App Bundle',
    description: 'Click "Generate App Bundle" and we\'ll compile your website into a native Android App Bundle (.aab) ready for the Play Store.',
    details: [
      'Build process takes approximately 2-5 minutes',
      'We use Android\'s official build tools for compatibility',
      'The generated .aab is optimized for Play Store distribution'
    ]
  },
  {
    icon: Upload,
    title: '4. Download & Submit',
    description: 'Once your build is complete, download your .aab file and submit it to the Google Play Console.',
    details: [
      'Download link is available for 7 days',
      'No signing required - ready for Play Store upload',
      'Track all your builds in Build History'
    ]
  }
];

const requirements = [
  {
    title: 'Privacy Policy',
    description: 'A valid privacy policy URL is required. This is mandatory for Play Store submission and helps protect your users\' data.'
  },
  {
    title: 'Accessible Website',
    description: 'Your website must be publicly accessible. We verify the URL is reachable before starting the build.'
  },
  {
    title: 'Unique Package Name',
    description: 'Use a reverse domain format (com.yourcompany.appname). This must be unique on the Play Store.'
  },
  {
    title: 'App Icon',
    description: 'Upload a 512x512 pixel PNG image. Transparent backgrounds work, but solid colors often look better.'
  }
];

const HowItWorks = () => {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      
      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative py-12 md:py-20 bg-gradient-to-b from-primary/5 to-transparent overflow-hidden">
          {/* Decorative parallax orbs */}
          <ParallaxOrb className="top-10 right-1/4 w-80 h-80 bg-primary/25 animate-orb-2" speed={0.1} direction="up" />
          <ParallaxOrb className="bottom-0 left-10 w-64 h-64 bg-accent/20 animate-orb-3" speed={0.15} direction="down" />
          
          <div className="container mx-auto px-4 text-center relative z-10">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6">
              <Smartphone className="w-4 h-4" />
              Simple 4-Step Process
            </div>
            <h1 className="text-3xl md:text-5xl font-bold text-foreground mb-4">
              How App Weaver Pro Works
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Transform your website into a Play Store-ready Android app in minutes. 
              No coding required, no Android Studio needed.
            </p>
          </div>
        </section>

        {/* Steps Section */}
        <section className="py-12 md:py-16">
          <div className="container mx-auto px-4 max-w-4xl">
            <div className="space-y-12">
              {steps.map((step, index) => (
                <div key={index} className="flex gap-6 md:gap-8">
                  <div className="flex-shrink-0">
                    <div className="w-14 h-14 rounded-2xl glass flex items-center justify-center">
                      <step.icon className="w-7 h-7 text-primary" />
                    </div>
                  </div>
                  <div className="flex-1">
                    <h3 className="text-xl font-semibold text-foreground mb-2">{step.title}</h3>
                    <p className="text-muted-foreground mb-4">{step.description}</p>
                    <ul className="space-y-2">
                      {step.details.map((detail, i) => (
                        <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                          <CheckCircle className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                          {detail}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Requirements Section */}
        <section className="py-12 md:py-16 bg-muted/50">
          <div className="container mx-auto px-4 max-w-4xl">
            <h2 className="text-2xl md:text-3xl font-bold text-foreground text-center mb-8">
              What You'll Need
            </h2>
            <div className="grid md:grid-cols-2 gap-6">
              {requirements.map((req, index) => (
                <div key={index} className="glass rounded-xl p-6">
                  <h3 className="font-semibold text-foreground mb-2">{req.title}</h3>
                  <p className="text-sm text-muted-foreground">{req.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-12 md:py-16">
          <div className="container mx-auto px-4 text-center">
            <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-4">
              Ready to Build Your App?
            </h2>
            <p className="text-muted-foreground mb-8 max-w-xl mx-auto">
              Start now and have your Android app ready in minutes.
            </p>
            <a 
              href="/#builder" 
              className="inline-flex items-center gap-2 px-8 py-3 bg-primary text-primary-foreground rounded-lg font-semibold hover:bg-primary/90 transition-colors"
            >
              Get Started
            </a>
          </div>
        </section>
      </main>
      
      <Footer />
    </div>
  );
};

export default HowItWorks;
