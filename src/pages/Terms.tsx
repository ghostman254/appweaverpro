import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';

const Terms = () => {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      
      <main className="flex-1 py-12 md:py-16">
        <div className="container mx-auto px-4 max-w-3xl">
          <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-8">Terms of Service</h1>
          
          <div className="prose prose-neutral dark:prose-invert max-w-none space-y-6">
            <p className="text-muted-foreground">
              Last updated: January 2026
            </p>

            <section className="space-y-4">
              <h2 className="text-xl font-semibold text-foreground">1. Acceptance of Terms</h2>
              <p className="text-muted-foreground">
                By using App Weaver Pro, you agree to these Terms of Service. If you do not agree 
                to these terms, please do not use our service.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-xl font-semibold text-foreground">2. Service Description</h2>
              <p className="text-muted-foreground">
                App Weaver Pro provides a service to convert websites into Android App Bundles (.aab) 
                suitable for submission to the Google Play Store. We generate WebView-based Android 
                applications from the URLs you provide.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-xl font-semibold text-foreground">3. User Responsibilities</h2>
              <p className="text-muted-foreground">You agree to:</p>
              <ul className="list-disc pl-6 text-muted-foreground space-y-2">
                <li>Only convert websites you own or have permission to convert</li>
                <li>Provide accurate information for your app builds</li>
                <li>Include a valid privacy policy URL for your app</li>
                <li>Comply with Google Play Store policies and guidelines</li>
                <li>Not use our service for illegal or malicious purposes</li>
              </ul>
            </section>

            <section className="space-y-4">
              <h2 className="text-xl font-semibold text-foreground">4. Intellectual Property</h2>
              <p className="text-muted-foreground">
                You retain all rights to your website content and app assets. The Android apps 
                generated are yours to use and distribute. App Weaver Pro retains rights to our 
                service, branding, and underlying technology.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-xl font-semibold text-foreground">5. Prohibited Content</h2>
              <p className="text-muted-foreground">You may not use our service to create apps that:</p>
              <ul className="list-disc pl-6 text-muted-foreground space-y-2">
                <li>Contain malware, viruses, or harmful code</li>
                <li>Infringe on intellectual property rights</li>
                <li>Contain illegal, hateful, or explicit content</li>
                <li>Impersonate other apps or services</li>
                <li>Violate Google Play Store policies</li>
              </ul>
            </section>

            <section className="space-y-4">
              <h2 className="text-xl font-semibold text-foreground">6. Limitation of Liability</h2>
              <p className="text-muted-foreground">
                App Weaver Pro is provided "as is" without warranties. We are not responsible for 
                app rejections by the Play Store, website downtime, or any damages arising from 
                the use of our service.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-xl font-semibold text-foreground">7. Build File Retention</h2>
              <p className="text-muted-foreground">
                Generated app bundles are available for download for 7 days. After this period, 
                files are automatically deleted. You are responsible for downloading and storing 
                your builds.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-xl font-semibold text-foreground">8. Changes to Terms</h2>
              <p className="text-muted-foreground">
                We may update these terms at any time. Continued use of the service after changes 
                constitutes acceptance of the new terms.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-xl font-semibold text-foreground">9. Contact</h2>
              <p className="text-muted-foreground">
                For questions about these Terms, contact us at legal@appweaverpro.com.
              </p>
            </section>
          </div>
        </div>
      </main>
      
      <Footer />
    </div>
  );
};

export default Terms;
