import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { HelpCircle } from 'lucide-react';
import { ParallaxOrb } from './ParallaxOrb';

const FAQ_ITEMS = [
  {
    question: 'What is an Android App Bundle (AAB)?',
    answer: 'An Android App Bundle (.aab) is the publishing format required by Google Play Store. Unlike APK files, AAB files allow Google Play to generate optimized APKs for each device configuration, resulting in smaller download sizes for your users.',
  },
  {
    question: 'Do I need any coding experience?',
    answer: 'No coding experience is required! Simply enter your website URL, app name, package name, and upload an icon. Our system handles all the technical complexity of creating a native Android wrapper for your website.',
  },
  {
    question: 'Will my app be accepted on the Google Play Store?',
    answer: 'We build apps with Play Store compliance in mind, including native UI elements, minimal permissions, splash screens, and proper back button handling. However, final acceptance depends on Google\'s review of your content and adherence to their policies.',
  },
  {
    question: 'What permissions does the generated app request?',
    answer: 'Our apps only request INTERNET and ACCESS_NETWORK_STATE permissions - the minimum required to load your website. We don\'t request access to camera, storage, contacts, or any other sensitive permissions.',
  },
  {
    question: 'Can I customize the app\'s appearance?',
    answer: 'Yes! You can customize the app name, icon, theme color (used for splash screen and status bar), and include your privacy policy URL. The app will display your website content exactly as it appears on mobile browsers.',
  },
  {
    question: 'How long does the build process take?',
    answer: 'Most builds complete within 2-5 minutes. You\'ll receive a download link for your AAB file as soon as the build is ready. The download link remains valid for 24 hours.',
  },
  {
    question: 'What happens when I update my website?',
    answer: 'Since the app loads your website in a WebView, any changes you make to your website will automatically appear in the app. You only need to rebuild the app if you want to change the app name, icon, or other native settings.',
  },
  {
    question: 'Do I need a privacy policy?',
    answer: 'Yes, Google Play requires all apps to have a privacy policy. You\'ll need to provide a URL to your privacy policy during the build process. This link will be embedded in the app and displayed in your Play Store listing.',
  },
  {
    question: 'Can I use this for any website?',
    answer: 'You can use App Weaver Pro for websites you own or have permission to wrap. The website should be mobile-responsive for the best user experience. Some websites with strict security headers may have limited functionality.',
  },
  {
    question: 'How do I publish the app to the Play Store?',
    answer: 'After downloading your AAB file, you\'ll need a Google Play Developer account ($25 one-time fee). Upload the AAB file through the Google Play Console, fill in your store listing details, and submit for review.',
  },
];

export function FAQSection() {
  return (
    <section id="faq" className="relative py-16 md:py-24 bg-muted/30 overflow-hidden">
      {/* Decorative parallax orbs */}
      <ParallaxOrb className="top-1/3 left-0 w-96 h-96 bg-primary/20 animate-orb-1" speed={0.1} direction="up" />
      <ParallaxOrb className="bottom-10 right-1/4 w-80 h-80 bg-accent/18 animate-orb-3" speed={0.15} direction="down" />
      
      <div className="container mx-auto px-4 relative z-10">
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-4">
            <HelpCircle className="w-4 h-4" />
            Got Questions?
          </div>
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
            Frequently Asked Questions
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Everything you need to know about converting your website into an Android app
          </p>
        </div>

        <div className="max-w-3xl mx-auto">
          <Accordion type="single" collapsible className="space-y-4">
            {FAQ_ITEMS.map((item, index) => (
              <AccordionItem
                key={index}
                value={`item-${index}`}
                className="glass-strong rounded-xl px-6 data-[state=open]:shadow-lg data-[state=open]:border-primary/30 transition-all duration-200"
              >
                <AccordionTrigger className="text-left font-semibold text-foreground hover:text-primary py-5 hover:no-underline glass-text">
                  {item.question}
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground pb-5 leading-relaxed">
                  {item.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>

        {/* Contact CTA */}
        <div className="mt-12 text-center">
          <p className="text-muted-foreground mb-4">
            Still have questions? We're here to help!
          </p>
          <a
            href="mailto:support@appweaverpro.com"
            className="inline-flex items-center gap-2 text-primary hover:text-primary/80 font-medium transition-colors"
          >
            Contact Support
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
            </svg>
          </a>
        </div>
      </div>
    </section>
  );
}
