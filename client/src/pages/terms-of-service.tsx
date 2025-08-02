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
                <h2 className="text-2xl font-semibold mb-4">1. Free Service with Revenue Disclosure</h2>
                <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg border border-blue-200 dark:border-blue-800">
                  <h3 className="font-semibold text-blue-900 dark:text-blue-100 mb-2">Important Revenue Disclosure</h3>
                  <p className="text-blue-800 dark:text-blue-200">
                    <strong>Home Vision AI is completely free to use.</strong> We generate revenue through:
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
              </section>

              <section>
                <h2 className="text-2xl font-semibold mb-4">2. Acceptance of Terms</h2>
                <p>
                  By accessing and using Home Vision AI ("the Service"), you accept and agree to be bound by these Terms of Service. 
                  If you do not agree to these terms, please do not use our service.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-semibold mb-4">3. Service Description</h2>
                <p>
                  Home Vision AI provides AI-powered product identification, purchase links, assembly videos, and home improvement content. 
                  Our service helps users identify household items through camera scanning and provides relevant product information and purchase options.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-semibold mb-4">4. Revenue Model & Affiliate Relationships</h2>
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
                <h2 className="text-2xl font-semibold mb-4">5. User Responsibilities</h2>
                <ul className="list-disc list-inside space-y-2">
                  <li>Provide accurate information when creating an account</li>
                  <li>Use the service for lawful purposes only</li>
                  <li>Respect intellectual property rights of content creators</li>
                  <li>Follow safety guidelines when performing DIY projects</li>
                  <li>Report inappropriate content or copyright violations</li>
                </ul>
              </section>

              <section>
                <h2 className="text-2xl font-semibold mb-4">6. Safety Disclaimer</h2>
                <div className="bg-red-50 dark:bg-red-900/20 p-4 rounded-lg border border-red-200 dark:border-red-800">
                  <h3 className="font-semibold text-red-900 dark:text-red-100 mb-2">Important Safety Notice</h3>
                  <p className="text-red-800 dark:text-red-200">
                    <strong>Professional Installation Required:</strong> For electrical, plumbing, HVAC, or structural work, always consult licensed professionals. 
                    DIY assembly videos are for informational purposes only and do not replace professional expertise for complex installations.
                  </p>
                </div>
              </section>

              <section>
                <h2 className="text-2xl font-semibold mb-4">7. Intellectual Property</h2>
                <p>
                  All content on Home Vision AI, including but not limited to text, graphics, logos, and software, is owned by us or our licensors. 
                  User-generated content remains the property of the user but grants us a license to use it within the platform.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-semibold mb-4">8. Privacy and Data Collection</h2>
                <p>
                  Your privacy is important to us. Please review our <Link href="/privacy-policy" className="text-blue-600 hover:underline">Privacy Policy</Link> to 
                  understand how we collect, use, and protect your information, including data related to affiliate tracking and advertising.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-semibold mb-4">9. Limitation of Liability</h2>
                <p>
                  Home Vision AI provides information and recommendations "as is" without warranties. We are not liable for:
                </p>
                <ul className="list-disc list-inside space-y-1 mt-2">
                  <li>Product quality, availability, or pricing from third-party retailers</li>
                  <li>Injuries or damages resulting from DIY projects</li>
                  <li>Technical issues or service interruptions</li>
                  <li>Accuracy of product identification or assembly instructions</li>
                </ul>
              </section>

              <section>
                <h2 className="text-2xl font-semibold mb-4">10. Termination</h2>
                <p>
                  We reserve the right to terminate or suspend accounts for violations of these terms, including but not limited to 
                  copyright infringement, spam, or misuse of the platform.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-semibold mb-4">11. Changes to Terms</h2>
                <p>
                  We may update these Terms of Service periodically. Significant changes will be communicated through the platform. 
                  Continued use of the service constitutes acceptance of updated terms.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-semibold mb-4">12. Contact Information</h2>
                <p>
                  For questions about these Terms of Service, please contact us at:
                </p>
                <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg mt-2">
                  <p><strong>Email:</strong> legal@homevisionai.com</p>
                  <p><strong>Business Address:</strong> Home Vision AI Legal Department</p>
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