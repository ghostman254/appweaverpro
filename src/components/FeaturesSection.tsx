import { Shield, Zap, Smartphone, Globe, Lock, FileCheck } from 'lucide-react';
import { FeatureCard } from '@/components/FeatureCard';
import { VideoBackground } from './ui/VideoBackground';
import featuresWaveBg from '@/assets/videos/features-wave-bg.mp4';

const FEATURES = [
  {
    icon: Zap,
    title: 'One-Click Build',
    description: 'Generate a complete Android App Bundle in minutes, no Android Studio required.',
  },
  {
    icon: Shield,
    title: 'Play Store Compliant',
    description: 'Built-in safeguards to minimize rejection: native UI, minimal permissions, privacy policy.',
  },
  {
    icon: Smartphone,
    title: 'Native Experience',
    description: 'Includes splash screen, loading indicator, offline screen, and proper back button handling.',
  },
  {
    icon: Lock,
    title: 'Minimal Permissions',
    description: 'Only requests INTERNET and NETWORK_STATE. No access to camera, storage, or contacts.',
  },
  {
    icon: Globe,
    title: 'WebView Wrapper',
    description: 'Your website runs in a modern WebView with JavaScript and DOM storage enabled.',
  },
  {
    icon: FileCheck,
    title: 'Privacy Included',
    description: 'Privacy policy link automatically embedded in app settings and menu.',
  },
];

export function FeaturesSection() {
  return (
    <section id="features" className="relative py-16 md:py-24 overflow-hidden">
      <VideoBackground src={featuresWaveBg} overlayOpacity={0.55} />
      <div className="container mx-auto px-4 relative z-10">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-foreground mb-4">
            Everything You Need for Play Store Success
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Our Android App Builder handles the technical complexity so you can focus on your content.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {FEATURES.map((feature, index) => (
            <FeatureCard
              key={index}
              icon={feature.icon}
              title={feature.title}
              description={feature.description}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
