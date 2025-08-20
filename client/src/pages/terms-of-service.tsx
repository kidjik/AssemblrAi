import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Link } from "wouter";
import { ArrowLeft } from "lucide-react";

export default function TermsOfService() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
      <div className="max-w-4xl mx-auto px-4">
        <div className="mb-6">
          <Link href="/" className="flex items-center text-blue-600 hover:text-blue-800 transition-colors">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Home
          </Link>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-3xl font-bold text-gray-900 dark:text-white">
              Terms of Service
            </CardTitle>
            <p className="text-gray-600 dark:text-gray-300">
              Last updated: {new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
            </p>
          </CardHeader>
          <CardContent className="prose prose-gray dark:prose-invert max-w-none">
            <div className="space-y-8">
              
              <section>
                <h2 className="text-2xl font-semibold mb-4">1. Service Model & Revenue Disclosure</h2>
                <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg border border-blue-200 dark:border-blue-800">
                  <h3 className="font-semibold text-blue-900 dark:text-blue-100 mb-2">Current Free Service & Future Premium Features</h3>
                  <p className="text-blue-800 dark:text-blue-200">
                    <strong>AssemblrAI core features are completely free to use.</strong> We currently generate revenue through:
                  </p>
                  <ul className="mt-2 text-blue-800 dark:text-blue-200 list-disc list-inside space-y-1">
                    <li><strong>Affiliate Commissions:</strong> When you purchase products through our AI scanner recommendations, we may earn a commission from retailers</li>
                    <li><strong>Sponsored Content:</strong> We feature sponsored assembly videos and product recommendations clearly marked as "Sponsored"</li>
                    <li><strong>Advertising Revenue:</strong> We may display relevant advertisements for home improvement products and services</li>
                  </ul>
                  <p className="text-blue-800 dark:text-blue-200 mt-2">
                    <strong>This does not affect your costs.</strong> Prices remain the same whether you use our links or shop directly. All affiliate relationships are disclosed transparently.
                  </p>
                </div>
                
                <div className="bg-purple-50 dark:bg-purple-900/20 p-4 rounded-lg border border-purple-200 dark:border-purple-800 mt-4">
                  <h3 className="font-semibold text-purple-900 dark:text-purple-100 mb-2">🚀 Premium Subscription Tiers</h3>
                  <p className="text-purple-800 dark:text-purple-200 mb-3">
                    AssemblrAI offers tiered subscriptions for enhanced features:
                  </p>
                  <div className="space-y-3">
                    <div className="text-purple-800 dark:text-purple-200">
                      <strong>Guest Access:</strong> Browse app content, create account required for core features
                    </div>
                    <div className="text-purple-800 dark:text-purple-200">
                      <strong>Free Users:</strong> 5 free AI scans, unlimited QR scanning, upload/share assembly videos
                    </div>
                    <div className="text-purple-800 dark:text-purple-200">
                      <strong>Tier 1 Subscription:</strong> Monthly scan allowance + scan add-on purchases + all app features
                    </div>
                    <div className="text-purple-800 dark:text-purple-200">
                      <strong>Tier 2 Subscription:</strong> Double Tier 1 scans + scan add-on purchases + all features
                    </div>
                    <div className="text-purple-800 dark:text-purple-200">
                      <strong>Tier 3 Subscription:</strong> Unlimited scans + exclusive premium features
                    </div>
                  </div>
                  <p className="text-purple-800 dark:text-purple-200 mt-3">
                    <strong>QR Code scanning remains free for all users.</strong> Subscription prices to be determined at app store launch and are subject to change.
                  </p>
                </div>
              </section>

              <section>
                <h2 className="text-2xl font-semibold mb-4">2. Acceptance of Terms</h2>
                <p>
                  By accessing and using AssemblrAI ("the Service"), you accept and agree to be bound by these Terms of Service. 
                  If you do not agree to these terms, please do not use our service.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-semibold mb-4">3. Service Description</h2>
                <p>
                  AssemblrAI provides AI-powered product identification, purchase links, assembly videos, and home improvement content. 
                  Our service helps users identify household items through camera scanning and provides relevant product information and purchase options.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-semibold mb-4">4. Premium Features & In-App Purchases</h2>
                <div className="bg-amber-50 dark:bg-amber-900/20 p-4 rounded-lg border border-amber-200 dark:border-amber-800">
                  <h3 className="font-semibold text-amber-900 dark:text-amber-100 mb-2">🚀 Future Premium Features</h3>
                  <p className="text-amber-800 dark:text-amber-200 mb-3">
                    We plan to introduce optional premium features available through in-app purchases. These may include:
                  </p>
                  <ul className="mt-2 text-amber-800 dark:text-amber-200 list-disc list-inside space-y-1">
                    <li><strong>Advanced AI Analysis:</strong> Enhanced product identification with detailed specifications</li>
                    <li><strong>Priority Support:</strong> Expedited customer service and technical assistance</li>
                    <li><strong>Exclusive Content:</strong> Premium assembly tutorials and expert guidance</li>
                    <li><strong>Enhanced Tools:</strong> Advanced scanning features and professional-grade insights</li>
                    <li><strong>Bulk Operations:</strong> Commercial-grade features for businesses and professionals</li>
                  </ul>
                </div>
                
                <div className="space-y-3 mt-4">
                  <h3 className="text-xl font-medium mb-2">4.1 Premium Purchase Terms</h3>
                  <ul className="list-disc list-inside space-y-2">
                    <li><strong>Optional Nature:</strong> All premium features are completely optional. Core functionality remains free.</li>
                    <li><strong>Clear Pricing:</strong> All costs will be clearly displayed before purchase with no hidden fees.</li>
                    <li><strong>Subscription Model:</strong> Premium features may be offered as monthly or yearly subscriptions.</li>
                    <li><strong>Refund Policy:</strong> Refunds will be handled according to platform policies (App Store, Google Play).</li>
                    <li><strong>Grandfathering:</strong> Current free features will never be moved behind a paywall.</li>
                  </ul>
                  
                  <h3 className="text-xl font-medium mb-2 mt-4">4.2 Payment Processing</h3>
                  <p>
                    In-app purchases will be processed through official platform stores (App Store, Google Play) or 
                    secure payment processors. We do not store payment information directly.
                  </p>
                  
                  <h3 className="text-xl font-medium mb-2 mt-4">4.3 Feature Availability</h3>
                  <p>
                    Premium features may vary by platform and region. We reserve the right to modify, add, or 
                    discontinue premium features with appropriate notice to subscribers.
                  </p>
                </div>
              </section>

              <section>
                <h2 className="text-2xl font-semibold mb-4">5. Revenue Model & Affiliate Relationships</h2>
                <h3 className="text-xl font-medium mb-2">4.1 Affiliate Marketing</h3>
                <p>
                  We may participate in affiliate marketing programs with various retailers including IKEA, Amazon, Wayfair, Home Depot, and others. 
                  When you purchase products through our recommendations, we may receive a commission at no additional cost to you.
                </p>
                
                <h3 className="text-xl font-medium mb-2 mt-4">4.2 Sponsored Content</h3>
                <p>
                  Some content on our platform is sponsored by manufacturers, retailers, or service providers. All sponsored content is 
                  clearly labeled as "Sponsored", "Ad", or "Promoted Content".
                </p>
                
                <h3 className="text-xl font-medium mb-2 mt-4">4.3 Advertising</h3>
                <p>
                  We may display advertisements relevant to home improvement, furniture, and related products. These ads help us keep 
                  the service free for all users.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-semibold mb-4">6. User Responsibilities</h2>
                <ul className="list-disc list-inside space-y-2">
                  <li>Provide accurate information when creating an account</li>
                  <li>Use the service for lawful purposes only</li>
                  <li>Respect intellectual property rights of content creators</li>
                  <li>Follow safety guidelines when performing DIY projects</li>
                  <li>Report inappropriate content or copyright violations</li>
                </ul>
              </section>

              <section>
                <h2 className="text-2xl font-semibold mb-4">7. Safety Disclaimer</h2>
                <div className="bg-red-50 dark:bg-red-900/20 p-4 rounded-lg border border-red-200 dark:border-red-800">
                  <h3 className="font-semibold text-red-900 dark:text-red-100 mb-2">Important Safety Notice</h3>
                  <p className="text-red-800 dark:text-red-200">
                    <strong>Professional Installation Required:</strong> For electrical, plumbing, HVAC, or structural work, always consult licensed professionals. 
                    DIY assembly videos are for informational purposes only and do not replace professional expertise for complex installations.
                  </p>
                </div>
              </section>

              <section>
                <h2 className="text-2xl font-semibold mb-4">8. Intellectual Property</h2>
                <p>
                  All content on AssemblrAI, including but not limited to text, graphics, logos, and software, is owned by us or our licensors. 
                  User-generated content remains the property of the user but grants us a license to use it within the platform.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-semibold mb-4">9. Privacy and Data Collection</h2>
                <p>
                  Your privacy is important to us. Please review our <Link href="/privacy-policy" className="text-blue-600 hover:underline">Privacy Policy</Link> to 
                  understand how we collect, use, and protect your information, including data related to affiliate tracking and advertising.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-semibold mb-4">10. Limitation of Liability</h2>
                <p>
                  AssemblrAI provides information and recommendations "as is" without warranties. We are not liable for:
                </p>
                <ul className="list-disc list-inside space-y-1 mt-2">
                  <li>Product quality, availability, or pricing from third-party retailers</li>
                  <li>Injuries or damages resulting from DIY projects</li>
                  <li>Technical issues or service interruptions</li>
                  <li>Accuracy of product identification or assembly instructions</li>
                </ul>
              </section>

              <section>
                <h2 className="text-2xl font-semibold mb-4">11. Termination</h2>
                <p>
                  We reserve the right to terminate or suspend accounts for violations of these terms, including but not limited to 
                  copyright infringement, spam, or misuse of the platform.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-semibold mb-4">12. Changes to Terms</h2>
                <p>
                  We may update these Terms of Service periodically. Significant changes will be communicated through the platform. 
                  Continued use of the service constitutes acceptance of updated terms.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-semibold mb-4">13. Contact Information</h2>
                <p>
                  For questions about these Terms of Service, please contact us at:
                </p>
                <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg mt-2">
                  <p><strong>Email:</strong> legal@assemblrai.com</p>
                  <p><strong>Business Address:</strong> AssemblrAI Legal Department</p>
                </div>
              </section>

            </div>
          </CardContent>
        </Card>

        <div className="text-center mt-8 text-sm text-gray-500">
          <p>
            <Link href="/privacy-policy" className="hover:underline">Privacy Policy</Link> | 
            <Link href="/copyright-policy" className="hover:underline ml-1">Copyright Policy</Link>
          </p>
        </div>
      </div>
    </div>
  );
}