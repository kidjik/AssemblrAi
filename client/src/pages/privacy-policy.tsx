import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { ChevronLeft } from "lucide-react";

export default function PrivacyPolicy() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-app-bg to-app-bg/80 p-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <Link href="/">
            <Button variant="ghost" size="sm" className="gap-2">
              <ChevronLeft className="w-4 h-4" />
              Back to Home
            </Button>
          </Link>
          <h1 className="text-3xl font-bold text-app-dark">Privacy Policy</h1>
        </div>

        {/* Privacy Policy Content */}
        <div className="bg-white rounded-lg shadow-lg p-8 space-y-8">
          <div className="border-b pb-4">
            <h2 className="text-2xl font-semibold text-app-dark mb-2">Privacy Policy for AssemblrAI</h2>
            <p className="text-gray-600">Last Updated: August 26, 2025</p>
          </div>

          <div className="prose prose-gray max-w-none">
            <p className="text-gray-700 leading-relaxed">
              At AssemblrAI, we take your privacy seriously. This Privacy Policy describes how we collect, use, and share your personal information 
              when you use our AI-powered assembly video tutorial platform.
            </p>

            <section className="mt-8">
              <h3 className="text-xl font-semibold text-app-dark mb-4">1. Information We Collect</h3>
              <div className="space-y-4">
                <div>
                  <h4 className="font-medium text-app-dark mb-2">Account Information</h4>
                  <ul className="list-disc list-inside text-gray-700 space-y-1 ml-4">
                    <li>Name, email address, and username</li>
                    <li>Authentication credentials</li>
                    <li>Account preferences and settings</li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-medium text-app-dark mb-2">Usage Data</h4>
                  <ul className="list-disc list-inside text-gray-700 space-y-1 ml-4">
                    <li>Product scans and AI identification results</li>
                    <li>Videos watched and content interactions</li>
                    <li>Reviews, ratings, and user-generated content</li>
                    <li>Search queries and browsing patterns</li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-medium text-app-dark mb-2">Technical Information</h4>
                  <ul className="list-disc list-inside text-gray-700 space-y-1 ml-4">
                    <li>Device type, operating system, and browser information</li>
                    <li>IP address and general location data</li>
                    <li>Camera and photo data (for AI scanning functionality)</li>
                  </ul>
                </div>
              </div>
            </section>

            <section className="mt-8">
              <h3 className="text-xl font-semibold text-app-dark mb-4">2. How We Use Your Information</h3>
              <ul className="list-disc list-inside text-gray-700 space-y-2 ml-4">
                <li>Provide AI-powered product identification and assembly guidance</li>
                <li>Personalize content recommendations and improve user experience</li>
                <li>Process subscription payments and manage user accounts</li>
                <li>Train and improve our AI models with user feedback</li>
                <li>Communicate service updates and respond to support requests</li>
                <li>Detect and prevent fraud, abuse, and security threats</li>
              </ul>
            </section>

            <section className="mt-8">
              <h3 className="text-xl font-semibold text-app-dark mb-4">3. Information Sharing</h3>
              <p className="text-gray-700 leading-relaxed mb-4">
                We may share your information with:
              </p>
              <ul className="list-disc list-inside text-gray-700 space-y-2 ml-4">
                <li><strong>Service Providers:</strong> Third-party companies that help us operate our platform (payment processing, cloud hosting, analytics)</li>
                <li><strong>Business Partners:</strong> Retailers and manufacturers for affiliate commerce features (anonymized data only)</li>
                <li><strong>Legal Requirements:</strong> When required by law or to protect our rights and users' safety</li>
                <li><strong>Business Transfers:</strong> In connection with mergers, acquisitions, or asset sales</li>
              </ul>
            </section>

            <section className="mt-8">
              <h3 className="text-xl font-semibold text-app-dark mb-4">4. Data Storage and Security</h3>
              <p className="text-gray-700 leading-relaxed mb-4">
                We implement appropriate security measures to protect your personal information:
              </p>
              <ul className="list-disc list-inside text-gray-700 space-y-2 ml-4">
                <li>Encrypted data transmission and storage</li>
                <li>Regular security audits and monitoring</li>
                <li>Limited access controls and authentication</li>
                <li>Secure cloud infrastructure with reputable providers</li>
              </ul>
            </section>

            <section className="mt-8">
              <h3 className="text-xl font-semibold text-app-dark mb-4">5. Your Rights and Choices</h3>
              <p className="text-gray-700 leading-relaxed mb-4">
                You have the following rights regarding your personal information:
              </p>
              <ul className="list-disc list-inside text-gray-700 space-y-2 ml-4">
                <li><strong>Access:</strong> Request a copy of your personal data</li>
                <li><strong>Correction:</strong> Update or correct inaccurate information</li>
                <li><strong>Deletion:</strong> Request deletion of your account and data</li>
                <li><strong>Portability:</strong> Export your data in a machine-readable format</li>
                <li><strong>Marketing Opt-out:</strong> Unsubscribe from promotional communications</li>
              </ul>
            </section>

            <section className="mt-8">
              <h3 className="text-xl font-semibold text-app-dark mb-4">6. Cookies and Tracking</h3>
              <p className="text-gray-700 leading-relaxed">
                We use cookies and similar technologies to enhance user experience, analyze usage patterns, and remember your preferences. 
                You can control cookie settings through your browser, though some features may not function properly without them.
              </p>
            </section>

            <section className="mt-8">
              <h3 className="text-xl font-semibold text-app-dark mb-4">7. Third-Party Services</h3>
              <p className="text-gray-700 leading-relaxed">
                Our platform integrates with third-party services including payment processors, analytics providers, and cloud storage. 
                These services have their own privacy policies and we encourage you to review them.
              </p>
            </section>

            <section className="mt-8">
              <h3 className="text-xl font-semibold text-app-dark mb-4">8. Children's Privacy</h3>
              <p className="text-gray-700 leading-relaxed">
                AssemblrAI is designed for users 18 years and older. We do not knowingly collect personal information from children under 18. 
                If we discover we have collected information from a child, we will delete it immediately.
              </p>
            </section>

            <section className="mt-8">
              <h3 className="text-xl font-semibold text-app-dark mb-4">9. International Data Transfers</h3>
              <p className="text-gray-700 leading-relaxed">
                As a Canadian company, your data may be stored and processed in Canada and other countries where our service providers operate. 
                We ensure appropriate safeguards are in place for international data transfers.
              </p>
            </section>

            <section className="mt-8">
              <h3 className="text-xl font-semibold text-app-dark mb-4">10. Changes to This Policy</h3>
              <p className="text-gray-700 leading-relaxed">
                We may update this Privacy Policy from time to time. We will notify you of significant changes by email or through our platform. 
                Your continued use of AssemblrAI after changes indicates your acceptance of the updated policy.
              </p>
            </section>

            <section className="mt-8">
              <h3 className="text-xl font-semibold text-app-dark mb-4">11. Contact Us</h3>
              <p className="text-gray-700 leading-relaxed">
                If you have questions about this Privacy Policy or want to exercise your data rights, please contact us at:
              </p>
              <div className="mt-4 p-4 bg-gray-50 rounded-lg">
                <p className="text-gray-700">
                  <strong>Email:</strong> <a href="mailto:hello@assemblrai.ca" className="text-app-primary hover:underline">hello@assemblrai.ca</a><br />
                  <strong>Subject:</strong> Privacy Policy Inquiry<br />
                  <strong>Address:</strong> AssemblrAI, Quebec, Canada
                </p>
              </div>
            </section>
          </div>

          {/* Footer */}
          <div className="border-t pt-8 text-center">
            <p className="text-gray-500 text-sm mb-4">
              By using AssemblrAI, you acknowledge that you have read and understood this Privacy Policy.
            </p>
            <div className="flex justify-center gap-4">
              <Link href="/terms-of-service">
                <Button variant="outline" size="sm">
                  Terms of Service
                </Button>
              </Link>
              <Link href="/">
                <Button>
                  Return to AssemblrAI
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}