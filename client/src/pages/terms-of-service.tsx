import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { ChevronLeft } from "lucide-react";

export default function TermsOfService() {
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
          <h1 className="text-3xl font-bold text-app-dark">Terms of Service</h1>
        </div>

        {/* Terms Content */}
        <div className="bg-white rounded-lg shadow-lg p-8 space-y-8">
          <div className="border-b pb-4">
            <h2 className="text-2xl font-semibold text-app-dark mb-2">Terms of Service for AssemblrAI</h2>
            <p className="text-gray-600">Last Updated: September 4, 2025</p>
            <p className="text-sm text-gray-500 mt-2 italic">
              The parties have expressly requested that these Terms of Service and all related documents be drawn up in English. 
              Les parties ont expressément exigé que les présentes conditions d'utilisation et tous les documents connexes soient rédigés en anglais.
            </p>
          </div>

          <div className="prose prose-gray max-w-none">
            <p className="text-gray-700 leading-relaxed">
              Welcome to AssemblrAI! These Terms of Service ("Terms") are a binding legal agreement between you and ASSEMBLRAI ("AssemblrAI," "we," "us," or "our"), 
              a company based in the province of Quebec, Canada. These Terms govern your access to and use of the AssemblrAI website, applications, and services (collectively, the "Service").
            </p>

            <p className="text-gray-700 leading-relaxed">
              Our Privacy Policy, which describes how we collect and use your personal information, is a part of these Terms and can be viewed 
              <Link href="/privacy-policy" className="text-app-primary hover:underline ml-1">here</Link>.
            </p>

            <p className="text-gray-700 leading-relaxed font-medium">
              By creating an account, subscribing, or using our Service, you agree to be bound by these Terms and our Privacy Policy.
            </p>

            <section className="mt-8">
              <h3 className="text-xl font-semibold text-app-dark mb-4">1. The AssemblrAI Service</h3>
              <p className="text-gray-700 leading-relaxed">
                AssemblrAI is a platform designed to make the physical world more actionable. Our Service uses AI-powered scanning technology to help users identify physical objects. 
                Based on this identification, the Service provides access to our proprietary library of guides ("AssemblrAI Content") and may also provide links to third-party retailers 
                and content ("Third-Party Links"). The Service is also a community platform, allowing users to contribute their own content and help improve our AI.
              </p>
            </section>

            <section className="mt-8">
              <h3 className="text-xl font-semibold text-app-dark mb-4">2. Eligibility and User Accounts</h3>
              <p className="text-gray-700 leading-relaxed">
                You must be at least 18 years of age or the age of legal majority in your jurisdiction to create an account and use the Service. 
                You agree to provide accurate information and to keep your account password secure. You are responsible for all activities that occur under your account.
              </p>
            </section>

            <section className="mt-8">
              <h3 className="text-xl font-semibold text-app-dark mb-4">3. Subscriptions, Fees, and Payment</h3>
              <div className="space-y-4">
                <div>
                  <h4 className="font-medium text-app-dark mb-2">3.1. Service Tiers</h4>
                  <p className="text-gray-700 leading-relaxed">
                    We may offer a free tier with limited access and several paid subscription tiers ("Subscription") with enhanced features. Current subscription plans include:
                  </p>
                  <ul className="list-disc list-inside text-gray-700 space-y-1 ml-4 mt-2">
                    <li><strong>Tier 1:</strong> $3.99/month for 50 AI scans + all app features</li>
                    <li><strong>Tier 2:</strong> $7.99/month for 100 AI scans + enhanced features</li>
                    <li><strong>Tier 3:</strong> $15.99/month for unlimited scans + exclusive features</li>
                    <li><strong>Business Plans:</strong> Unlimited scanning for business users and employees</li>
                    <li><strong>Scan Add-ons:</strong> $1.75 for 25 additional scans</li>
                  </ul>
                  <p className="text-gray-700 leading-relaxed mt-2 font-medium">
                    <strong>PRICING NOTICE:</strong> All subscription prices and plan features are subject to change at any time. 
                    We will provide at least 30 days' advance notice of any price increases for existing subscribers.
                  </p>
                </div>
                <div>
                  <h4 className="font-medium text-app-dark mb-2">3.2. Billing and Automatic Renewal</h4>
                  <p className="text-gray-700 leading-relaxed">
                    Subscriptions are billed on a recurring basis (monthly or yearly). Your Subscription will automatically renew at the end of each billing cycle 
                    unless you cancel it through your account settings before the end of the current period. By subscribing, you authorize us to charge your payment method 
                    for the renewal term. All fees are quoted in Canadian Dollars (CAD) unless otherwise specified. Annual subscriptions receive a 20% discount.
                  </p>
                </div>
                <div>
                  <h4 className="font-medium text-app-dark mb-2">3.3. Cancellations and Refunds</h4>
                  <p className="text-gray-700 leading-relaxed">
                    You may cancel your Subscription at any time through your account settings. The cancellation will take effect at the end of the current billing cycle. 
                    Subscription fees are generally non-refundable, except where required by applicable law in your jurisdiction or Quebec consumer protection laws.
                  </p>
                </div>
              </div>
            </section>

            <section className="mt-8">
              <h3 className="text-xl font-semibold text-app-dark mb-4">4. Quebec Consumer Protection & Law 25 Compliance</h3>
              <div className="space-y-4">
                <div>
                  <h4 className="font-medium text-app-dark mb-2">4.1. Quebec Consumer Protection</h4>
                  <p className="text-gray-700 leading-relaxed">
                    If you are a consumer residing in Quebec and using the Service, please be aware that certain provisions of these Terms may be modified or rendered 
                    inapplicable by the Quebec Consumer Protection Act. For example, the Act may affect provisions related to the disclaimer of warranties and limitation of liability. 
                    Any such provisions will be applied to you only to the fullest extent permitted by the Act.
                  </p>
                </div>
                <div>
                  <h4 className="font-medium text-app-dark mb-2">4.2. Personal Information Protection (Law 25)</h4>
                  <p className="text-gray-700 leading-relaxed">
                    AssemblrAI is fully compliant with Quebec's <strong>An Act to modernize legislative provisions as regards the protection of personal information (Law 25)</strong>. 
                    We implement appropriate technical and organizational measures to protect your personal information and respect your privacy rights under Quebec law. 
                    This includes data minimization, purpose limitation, consent management, and breach notification requirements.
                  </p>
                </div>
                <div>
                  <h4 className="font-medium text-app-dark mb-2">4.3. Data Commercialization Policy</h4>
                  <p className="text-gray-700 leading-relaxed font-medium">
                    <strong>WE DO NOT SELL YOUR PERSONAL DATA.</strong> AssemblrAI will never sell, rent, or otherwise monetize your personal information to third parties. 
                    Your data remains yours, and we use it solely to provide and improve our services as outlined in our Privacy Policy.
                  </p>
                </div>
              </div>
            </section>

            <section className="mt-8">
              <h3 className="text-xl font-semibold text-app-dark mb-4">5. Content and Intellectual Property</h3>
              <div className="space-y-4">
                <div>
                  <h4 className="font-medium text-app-dark mb-2">5.1. AssemblrAI Content</h4>
                  <p className="text-gray-700 leading-relaxed">
                    The Service contains content created by AssemblrAI, including videos, text, and graphics ("AssemblrAI Content"). We own all intellectual property rights 
                    to the AssemblrAI Content and the Service itself. We grant you a limited, non-exclusive, non-transferable license to access the AssemblrAI Content 
                    for your personal, non-commercial use.
                  </p>
                </div>
                <div>
                  <h4 className="font-medium text-app-dark mb-2">5.2. Third-Party Links</h4>
                  <p className="text-gray-700 leading-relaxed">
                    For your convenience, our Service may provide links to third-party websites and content ("Third-Party Links"). Our system is designed to first search 
                    for available AssemblrAI Content and may provide Third-Party Links as a fallback. We are not responsible for and do not endorse any Third-Party Links 
                    or content (see Disclaimer in Section 9).
                  </p>
                </div>
                <div>
                  <h4 className="font-medium text-app-dark mb-2">5.3. User-Generated Content (UGC)</h4>
                  <p className="text-gray-700 leading-relaxed">
                    You may be able to submit your own content, including videos, comments, and reviews ("UGC"). You retain ownership of your UGC, but you are solely responsible for it. 
                    By submitting UGC, you grant AssemblrAI a worldwide, non-exclusive, royalty-free, perpetual, sublicensable, and transferable license to use, reproduce, distribute, 
                    modify, display, and perform the UGC in connection with the Service.
                  </p>
                </div>
                <div>
                  <h4 className="font-medium text-app-dark mb-2">5.4. AI Training Submissions</h4>
                  <p className="text-gray-700 leading-relaxed">
                    When you provide feedback or corrections to our AI scanner, these submissions are considered UGC. You grant us the right to use this data to improve 
                    our proprietary AI models and the overall Service.
                  </p>
                </div>
              </div>
            </section>

            <section className="mt-8">
              <h3 className="text-xl font-semibold text-app-dark mb-4">6. Copyright Infringement and DMCA Policy</h3>
              <p className="text-gray-700 leading-relaxed mb-4">
                AssemblrAI respects the intellectual property rights of others. We respond to notices of alleged copyright infringement that comply with applicable law. 
                If you believe that your work has been copied in a way that constitutes copyright infringement, please provide our Copyright Agent with the information 
                required by the U.S. Digital Millennium Copyright Act (DMCA), which includes:
              </p>
              <ul className="list-disc list-inside text-gray-700 space-y-1 ml-4">
                <li>A signature of the copyright owner or authorized person.</li>
                <li>A description of the copyrighted work.</li>
                <li>A description of the infringing material's location.</li>
                <li>Your contact information.</li>
                <li>A statement of good faith belief that the use is unauthorized.</li>
                <li>A statement, under penalty of perjury, that the information is accurate and that you are authorized to act.</li>
              </ul>
              <p className="text-gray-700 leading-relaxed mt-4">
                Our designated Copyright Agent can be reached at: 
                <a href="mailto:hello@assemblrai.ca" className="text-app-primary hover:underline ml-1">hello@assemblrai.ca</a>
              </p>
            </section>

            <section className="mt-8">
              <h3 className="text-xl font-semibold text-app-dark mb-4">7. Privacy</h3>
              <p className="text-gray-700 leading-relaxed">
                Your privacy is important to us. Our Privacy Policy explains how we collect, use, and share your personal information. 
                By using the Service, you agree to the collection and use of information in accordance with our 
                <Link href="/privacy-policy" className="text-app-primary hover:underline ml-1">Privacy Policy</Link>.
              </p>
            </section>

            <section className="mt-8">
              <h3 className="text-xl font-semibold text-app-dark mb-4">8. Prohibited Conduct</h3>
              <p className="text-gray-700 leading-relaxed">
                You agree not to engage in any activity that violates any law, infringes on any third-party right, is harmful, fraudulent, or deceptive.
              </p>
            </section>

            <section className="mt-8">
              <h3 className="text-xl font-semibold text-app-dark mb-4">9. Disclaimers and Assumption of Risk</h3>
              <div className="space-y-4">
                <div>
                  <h4 className="font-medium text-app-dark mb-2">9.1. General Disclaimer</h4>
                  <p className="text-gray-700 leading-relaxed font-medium uppercase text-sm">
                    Except as may be expressly provided for Quebec consumers under the law, the Service is provided "as-is" and "as-available" without warranties of any kind.
                  </p>
                </div>
                <div>
                  <h4 className="font-medium text-app-dark mb-2">9.2. Assumption of Risk for Physical Activity</h4>
                  <p className="text-gray-700 leading-relaxed">
                    Our Service provides information related to furniture assembly and installation, which are physical activities with inherent risks. 
                    <span className="font-medium uppercase">YOU ARE SOLELY RESPONSIBLE FOR YOUR ACTIONS.</span> AssemblrAI is not liable for any property damage, personal injury, 
                    or other harm that may result from your use of information obtained through the Service. Always use proper tools and safety precautions.
                  </p>
                </div>
              </div>
            </section>

            <section className="mt-8">
              <h3 className="text-xl font-semibold text-app-dark mb-4">10. Limitation of Liability</h3>
              <p className="text-gray-700 leading-relaxed font-medium uppercase text-sm">
                To the fullest extent permitted by law (and subject to the Quebec Consumer Protection Act for Quebec residents), AssemblrAI shall not be liable 
                for any indirect, incidental, special, consequential, or punitive damages. Our aggregate liability shall not exceed the greater of one hundred 
                Canadian dollars ($100.00 CAD) or the amount you paid us, if any, in the past three months.
              </p>
            </section>

            <section className="mt-8">
              <h3 className="text-xl font-semibold text-app-dark mb-4">11. Indemnification</h3>
              <p className="text-gray-700 leading-relaxed">
                You agree to indemnify and hold harmless AssemblrAI from any claims, liabilities, and expenses, including legal fees, 
                that arise from your use of the Service or your violation of these Terms.
              </p>
            </section>

            <section className="mt-8">
              <h3 className="text-xl font-semibold text-app-dark mb-4">12. Governing Law and Jurisdiction</h3>
              <p className="text-gray-700 leading-relaxed mb-4">
                These Terms shall be governed by and construed in accordance with the laws of the Province of Quebec and the federal laws of Canada applicable therein.
              </p>
              <p className="text-gray-700 leading-relaxed">
                This choice of law does not deprive you of the protection afforded to you by provisions that cannot be derogated from by agreement by virtue of the law 
                of your usual place of residence. To the extent permitted by law, you agree that any legal proceeding shall be brought exclusively in the competent courts 
                located in the judicial district of Montreal, Quebec.
              </p>
            </section>

            <section className="mt-8">
              <h3 className="text-xl font-semibold text-app-dark mb-4">13. General Provisions</h3>
              <p className="text-gray-700 leading-relaxed">
                These Terms, along with the Privacy Policy, constitute the entire agreement between you and AssemblrAI. If any provision is found to be unenforceable, 
                the remaining provisions will remain in full force and effect.
              </p>
            </section>

            <section className="mt-8">
              <h3 className="text-xl font-semibold text-app-dark mb-4">14. Contact Us</h3>
              <p className="text-gray-700 leading-relaxed">
                If you have any questions about these Terms, please contact us at: 
                <a href="mailto:hello@assemblrai.ca" className="text-app-primary hover:underline ml-1">hello@assemblrai.ca</a>
              </p>
            </section>
          </div>

          {/* Footer */}
          <div className="border-t pt-8 text-center">
            <p className="text-gray-500 text-sm mb-4">
              By continuing to use AssemblrAI, you acknowledge that you have read, understood, and agree to be bound by these Terms of Service.
            </p>
            <div className="flex justify-center gap-4">
              <Link href="/privacy-policy">
                <Button variant="outline" size="sm">
                  Privacy Policy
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