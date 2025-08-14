import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Link } from "wouter";
import { ArrowLeft } from "lucide-react";

export default function PrivacyPolicy() {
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
              Privacy Policy
            </CardTitle>
            <p className="text-gray-600 dark:text-gray-300">
              Last updated: {new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
            </p>
          </CardHeader>
          <CardContent className="prose prose-gray dark:prose-invert max-w-none">
            <div className="space-y-8">
              
              <section>
                <h2 className="text-2xl font-semibold mb-4">1. Service Model & Data Collection</h2>
                <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-lg border border-green-200 dark:border-green-800">
                  <h3 className="font-semibold text-green-900 dark:text-green-100 mb-2">How We Keep Core Features Free</h3>
                  <p className="text-green-800 dark:text-green-200">
                    <strong>AssemblrAI core features are free because we earn revenue through:</strong>
                  </p>
                  <ul className="mt-2 text-green-800 dark:text-green-200 list-disc list-inside space-y-1">
                    <li><strong>Affiliate Tracking:</strong> We track clicks and purchases through affiliate links to earn commissions</li>
                    <li><strong>Sponsored Content Analytics:</strong> We collect performance data on sponsored content to improve targeting</li>
                    <li><strong>Advertising Insights:</strong> We may collect anonymized usage data to optimize ad placement and relevance</li>
                  </ul>
                  <p className="text-green-800 dark:text-green-200 mt-2">
                    <strong>Your Privacy Matters:</strong> We collect only the minimum data necessary for these purposes and never sell personal information.
                  </p>
                </div>
                
                <div className="bg-purple-50 dark:bg-purple-900/20 p-4 rounded-lg border border-purple-200 dark:border-purple-800 mt-4">
                  <h3 className="font-semibold text-purple-900 dark:text-purple-100 mb-2">🚀 Future Premium Features Data Handling</h3>
                  <p className="text-purple-800 dark:text-purple-200">
                    When we introduce optional premium features through in-app purchases:
                  </p>
                  <ul className="mt-2 text-purple-800 dark:text-purple-200 list-disc list-inside space-y-1">
                    <li><strong>Payment Data:</strong> Processed securely through platform stores (App Store, Google Play) - we don't store payment info</li>
                    <li><strong>Premium Usage Analytics:</strong> Enhanced analytics for premium subscribers to improve features</li>
                    <li><strong>Enhanced AI Processing:</strong> Premium scans may include additional data processing for advanced features</li>
                    <li><strong>Priority Support Data:</strong> Premium users' support interactions for improved service quality</li>
                  </ul>
                  <p className="text-purple-800 dark:text-purple-200 mt-2">
                    <strong>Same Privacy Standards:</strong> Premium features will follow the same strict privacy principles as our free service.
                  </p>
                </div>
              </section>

              <section>
                <h2 className="text-2xl font-semibold mb-4">2. Information We Collect</h2>
                
                <h3 className="text-xl font-medium mb-2">2.1 Account Information</h3>
                <ul className="list-disc list-inside space-y-1">
                  <li>Email address and password (for password-based accounts)</li>
                  <li>Google account information (for Google OAuth login)</li>
                  <li>Replit account information (for Replit Auth login)</li>
                  <li>Profile preferences and settings</li>
                </ul>

                <h3 className="text-xl font-medium mb-2 mt-4">2.2 Usage Data</h3>
                <ul className="list-disc list-inside space-y-1">
                  <li>AI scanning requests and product identifications</li>
                  <li>Pages visited and features used</li>
                  <li>Search queries and product interests</li>
                  <li>Review and rating submissions</li>
                  <li>Video viewing history for assembly instructions</li>
                </ul>

                <h3 className="text-xl font-medium mb-2 mt-4">2.3 Affiliate and Revenue Tracking</h3>
                <ul className="list-disc list-inside space-y-1">
                  <li>Clicks on affiliate links and product recommendations</li>
                  <li>Purchase completions through our affiliate partners</li>
                  <li>Referral sources and campaign performance</li>
                  <li>Geographic location (country/region) for relevant retailer matching</li>
                </ul>

                <h3 className="text-xl font-medium mb-2 mt-4">2.4 Technical Information</h3>
                <ul className="list-disc list-inside space-y-1">
                  <li>Device type, browser, and operating system</li>
                  <li>IP address and general location</li>
                  <li>Camera access for AI product scanning (processed locally, not stored)</li>
                  <li>Cookies and local storage for session management</li>
                </ul>
              </section>

              <section>
                <h2 className="text-2xl font-semibold mb-4">3. How We Use Your Information</h2>
                
                <h3 className="text-xl font-medium mb-2">3.1 Core Service Operations</h3>
                <ul className="list-disc list-inside space-y-1">
                  <li>Provide AI-powered product identification and recommendations</li>
                  <li>Maintain user accounts and preferences</li>
                  <li>Deliver personalized content and assembly videos</li>
                  <li>Process reviews and user-generated content</li>
                </ul>

                <h3 className="text-xl font-medium mb-2 mt-4">3.2 Affiliate Revenue Generation</h3>
                <ul className="list-disc list-inside space-y-1">
                  <li>Track affiliate link performance and commission eligibility</li>
                  <li>Match users with relevant retailers based on location</li>
                  <li>Optimize product recommendations for higher conversion rates</li>
                  <li>Generate revenue reports for affiliate partner relationships</li>
                </ul>

                <h3 className="text-xl font-medium mb-2 mt-4">3.3 Sponsored Content and Advertising</h3>
                <ul className="list-disc list-inside space-y-1">
                  <li>Display relevant sponsored content and advertisements</li>
                  <li>Measure sponsored content performance and engagement</li>
                  <li>Provide anonymized analytics to advertising partners</li>
                  <li>Improve ad targeting based on user interests</li>
                </ul>
              </section>

              <section>
                <h2 className="text-2xl font-semibold mb-4">4. Information Sharing</h2>
                
                <h3 className="text-xl font-medium mb-2">4.1 Affiliate Partners</h3>
                <p>
                  We share minimal, necessary information with affiliate partners (IKEA, Amazon, Wayfair, Home Depot, etc.) to:
                </p>
                <ul className="list-disc list-inside space-y-1">
                  <li>Track purchases and calculate commissions</li>
                  <li>Validate affiliate referrals</li>
                  <li>Provide aggregated performance data</li>
                </ul>

                <h3 className="text-xl font-medium mb-2 mt-4">4.2 Sponsored Content Partners</h3>
                <p>
                  We may share anonymized, aggregated data with sponsors including:
                </p>
                <ul className="list-disc list-inside space-y-1">
                  <li>Content view counts and engagement metrics</li>
                  <li>General audience demographics (not personal identifiers)</li>
                  <li>Campaign performance statistics</li>
                </ul>

                <h3 className="text-xl font-medium mb-2 mt-4">4.3 We Never Share</h3>
                <div className="bg-red-50 dark:bg-red-900/20 p-4 rounded-lg border border-red-200 dark:border-red-800">
                  <ul className="list-disc list-inside space-y-1 text-red-800 dark:text-red-200">
                    <li>Personal email addresses or contact information</li>
                    <li>Individual browsing history or personal preferences</li>
                    <li>User account credentials or authentication data</li>
                    <li>Personally identifiable information with advertisers</li>
                  </ul>
                </div>
              </section>

              <section>
                <h2 className="text-2xl font-semibold mb-4">5. Cookies and Tracking</h2>
                
                <h3 className="text-xl font-medium mb-2">5.1 Essential Cookies</h3>
                <p>Required for basic functionality including user authentication and session management.</p>

                <h3 className="text-xl font-medium mb-2 mt-4">5.2 Affiliate Tracking Cookies</h3>
                <p>
                  We use cookies to track affiliate referrals and ensure proper commission attribution when you make purchases 
                  through our recommendations.
                </p>

                <h3 className="text-xl font-medium mb-2 mt-4">5.3 Analytics Cookies</h3>
                <p>
                  Help us understand user behavior to improve our service and optimize revenue generation through better 
                  product recommendations and content placement.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-semibold mb-4">6. Data Security</h2>
                <ul className="list-disc list-inside space-y-1">
                  <li>Encrypted data transmission (HTTPS)</li>
                  <li>Secure password hashing with bcrypt</li>
                  <li>Regular security audits and updates</li>
                  <li>Limited access to personal data on a need-to-know basis</li>
                  <li>Secure database storage with access controls</li>
                </ul>
              </section>

              <section>
                <h2 className="text-2xl font-semibold mb-4">7. Your Rights and Choices</h2>
                
                <h3 className="text-xl font-medium mb-2">7.1 Account Control</h3>
                <ul className="list-disc list-inside space-y-1">
                  <li>Update or delete your account information</li>
                  <li>Control email preferences and notifications</li>
                  <li>Request data export or account deletion</li>
                </ul>

                <h3 className="text-xl font-medium mb-2 mt-4">7.2 Affiliate Opt-Out</h3>
                <p>
                  While we rely on affiliate revenue to keep the service free, you can:
                </p>
                <ul className="list-disc list-inside space-y-1">
                  <li>Shop directly with retailers instead of using our links</li>
                  <li>Disable affiliate tracking cookies in your browser</li>
                  <li>Contact us to understand how affiliate tracking affects your experience</li>
                </ul>
              </section>

              <section>
                <h2 className="text-2xl font-semibold mb-4">8. Data Retention</h2>
                <ul className="list-disc list-inside space-y-1">
                  <li>Account data: Retained while account is active</li>
                  <li>Usage analytics: Aggregated data retained for business insights</li>
                  <li>Affiliate tracking: Retained per partner requirements for commission processing</li>
                  <li>Reviews and content: Retained to maintain service quality</li>
                </ul>
              </section>

              <section>
                <h2 className="text-2xl font-semibold mb-4">9. Children's Privacy</h2>
                <p>
                  AssemblrAI is not intended for users under 13 years of age. We do not knowingly collect personal 
                  information from children under 13. If you believe a child has provided personal information, please contact us immediately.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-semibold mb-4">10. International Users</h2>
                <p>
                  Our service is available in Canada and the United States. We comply with applicable privacy laws in these jurisdictions. 
                  Data may be processed and stored in secure facilities in North America.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-semibold mb-4">11. Changes to Privacy Policy</h2>
                <p>
                  We will notify users of significant changes to this Privacy Policy through email or prominent notices on our platform. 
                  Continued use of the service constitutes acceptance of updated privacy practices.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-semibold mb-4">12. Contact Us</h2>
                <p>
                  For privacy-related questions or requests, contact us at:
                </p>
                <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg mt-2">
                  <p><strong>Privacy Email:</strong> privacy@assemblrai.com</p>
                  <p><strong>Data Protection Officer:</strong> Available for data subject requests</p>
                  <p><strong>Mailing Address:</strong> AssemblrAI Privacy Team</p>
                </div>
              </section>

            </div>
          </CardContent>
        </Card>

        <div className="text-center mt-8 text-sm text-gray-500">
          <p>
            <Link href="/terms-of-service" className="hover:underline">Terms of Service</Link> | 
            <Link href="/copyright-policy" className="hover:underline ml-1">Copyright Policy</Link>
          </p>
        </div>
      </div>
    </div>
  );
}