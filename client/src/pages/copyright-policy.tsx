import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, Shield, AlertTriangle, Mail } from "lucide-react";
import { Link } from "wouter";

export default function CopyrightPolicy() {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-40">
        <div className="max-w-md mx-auto px-4 py-3">
          <div className="flex items-center space-x-3">
            <Link href="/">
              <Button variant="ghost" size="sm">
                <ArrowLeft className="w-5 h-5" />
              </Button>
            </Link>
            <h1 className="text-xl font-bold text-app-dark">Copyright Policy</h1>
          </div>
        </div>
      </header>

      <main className="max-w-md mx-auto px-4 py-6 space-y-6">
        {/* Overview */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="w-5 h-5 text-app-primary" />
              Copyright Protection Framework
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-sm">
            <p>
              AssemblrAI maintains strict copyright compliance and protects intellectual property rights. 
              Our platform facilitates educational content sharing for furniture and home product assembly instruction.
            </p>
            
            <div className="bg-blue-50 p-3 rounded-lg border border-blue-200">
              <h4 className="font-semibold text-blue-900 mb-2">Enhanced DMCA Safe Harbor</h4>
              <p className="text-blue-800 text-xs">
                Full compliance with 17 U.S.C. § 512 Safe Harbor provisions. We maintain a registered DMCA agent 
                and implement expedited takedown procedures with automated content flagging systems.
              </p>
            </div>

            <div className="bg-green-50 p-3 rounded-lg border border-green-200">
              <h4 className="font-semibold text-green-900 mb-2">AI-Powered Content Verification</h4>
              <p className="text-green-800 text-xs">
                Advanced AI systems analyze uploaded content for potential copyright violations before publication, 
                including reverse image search and video fingerprinting technologies.
              </p>
            </div>
          </CardContent>
        </Card>

        {/* User Responsibilities */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Content Licensing & User Obligations</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="space-y-2">
              <h4 className="font-medium text-green-700">✓ Permitted Content Types</h4>
              <ul className="text-xs text-gray-600 ml-4 space-y-1">
                <li>• Original videos created by you with full ownership rights</li>
                <li>• Content with explicit written licensing agreements</li>
                <li>• Public domain materials (CC0, expired copyright)</li>
                <li>• Creative Commons licensed content (with proper attribution)</li>
                <li>• YouTube videos with confirmed embedding permissions</li>
                <li>• Manufacturer-provided assembly guides with authorization</li>
                <li>• Fair use educational content (limited excerpts for instruction)</li>
              </ul>
            </div>
            
            <div className="space-y-2">
              <h4 className="font-medium text-red-600">✗ Strictly Prohibited Content</h4>
              <ul className="text-xs text-red-500 ml-4 space-y-1">
                <li>• Copyrighted videos without explicit authorization</li>
                <li>• Premium streaming service content (Netflix, Disney+, etc.)</li>
                <li>• Pirated or illegally distributed material</li>
                <li>• Content from paid online courses or tutorials</li>
                <li>• Modified copyrighted works (derivative content)</li>
                <li>• Videos with embedding explicitly disabled by creators</li>
                <li>• Content violating platform terms of other services</li>
              </ul>
            </div>

            <div className="bg-amber-50 p-3 rounded-lg border border-amber-200 mt-3">
              <h4 className="font-semibold text-amber-900 mb-2">Legal Accountability</h4>
              <p className="text-amber-800 text-xs">
                Users bear full legal responsibility for content compliance. Copyright violations may result in 
                immediate account termination, legal action by rights holders, and potential criminal prosecution 
                under the Digital Millennium Copyright Act and related international treaties.
              </p>
            </div>
          </CardContent>
        </Card>

        {/* YouTube Specific */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">YouTube Content Guidelines</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <p>
              When sharing YouTube videos, we rely on YouTube's Terms of Service which 
              grant sublicenses for embedding publicly available content.
            </p>
            
            <div className="bg-green-50 p-3 rounded-lg border border-green-200">
              <h4 className="font-semibold text-green-900 mb-2">Automatic Validation</h4>
              <p className="text-green-800 text-xs">
                Our system validates YouTube videos to ensure they're publicly accessible and embeddable.
              </p>
            </div>
            
            <div className="text-xs text-gray-600">
              <strong>Note:</strong> If a YouTube video creator disables embedding, the video may not work on our platform.
            </div>
          </CardContent>
        </Card>

        {/* DMCA Process */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-orange-500" />
              <span className="text-base">Enhanced DMCA Takedown & Counter-Notice System</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <p>
              Our expedited takedown system processes copyright infringement claims within 6 hours. 
              We maintain detailed logs for all DMCA procedures and provide transparent dispute resolution.
            </p>
            
            <div className="space-y-2">
              <h4 className="font-medium">Complete DMCA Notice Requirements (17 U.S.C. § 512(c)(3)):</h4>
              <ul className="text-xs text-gray-600 ml-4 space-y-1">
                <li>• Physical or electronic signature of copyright owner or authorized agent</li>
                <li>• Specific identification of copyrighted work claimed to be infringed</li>
                <li>• Detailed location of infringing material on our platform (URL/ID)</li>
                <li>• Your complete contact information (name, address, phone, email)</li>
                <li>• Good faith statement that use is not authorized by copyright owner</li>
                <li>• Statement under penalty of perjury that information is accurate</li>
                <li>• Statement that you are authorized to act on behalf of copyright owner</li>
              </ul>
            </div>

            <div className="space-y-2">
              <h4 className="font-medium">Counter-Notice Procedure (For False Claims):</h4>
              <ul className="text-xs text-gray-600 ml-4 space-y-1">
                <li>• Submit counter-notice within 10 business days</li>
                <li>• Include identification of removed material and its prior location</li>
                <li>• Statement under penalty of perjury that removal was due to mistake</li>
                <li>• Consent to jurisdiction of federal court in your district</li>
                <li>• Agreement to accept service of process from complaining party</li>
              </ul>
            </div>
            
            <div className="bg-gray-50 p-3 rounded-lg">
              <div className="flex items-center gap-2 text-sm font-medium mb-1">
                <Mail className="w-4 h-4" />
                Registered DMCA Agent
              </div>
              <p className="text-xs text-gray-600">
                <strong>Primary:</strong> dmca@assemblrai.com<br />
                <strong>Legal Department:</strong> legal@assemblrai.com<br />
                <strong>Emergency Response:</strong> Available 24/7<br />
                <strong>Guaranteed Response:</strong> 6 hours maximum<br />
                <strong>Status Updates:</strong> Real-time via automated notifications
              </p>
            </div>

            <div className="bg-red-50 p-3 rounded-lg border border-red-200">
              <h4 className="font-semibold text-red-900 mb-2">False Claims Warning</h4>
              <p className="text-red-800 text-xs">
                Submitting false DMCA claims is perjury under federal law (17 U.S.C. § 512(f)). 
                Bad faith claims may result in liability for damages, attorney fees, and criminal prosecution.
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Educational Use & Fair Use */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Educational Fair Use & Platform Disclaimers</CardTitle>
          </CardHeader>
          <CardContent className="text-sm space-y-3">
            <p>
              AssemblrAI operates as an educational platform dedicated to home improvement instruction. 
              We support legitimate fair use under 17 U.S.C. § 107 for educational, instructional, 
              and transformative purposes within our specialized domain.
            </p>

            <div className="bg-blue-50 p-3 rounded-lg border border-blue-200">
              <h4 className="font-semibold text-blue-900 mb-2">Fair Use Guidelines</h4>
              <p className="text-blue-800 text-xs mb-2">
                Educational content may qualify for fair use protection when it meets these criteria:
              </p>
              <ul className="text-xs text-blue-700 ml-4 space-y-1">
                <li>• Purpose: Non-commercial educational instruction</li>
                <li>• Nature: Factual, instructional content (not entertainment)</li>
                <li>• Amount: Limited excerpts, not substantial portions</li>
                <li>• Effect: Does not harm the market for original work</li>
              </ul>
            </div>

            <div className="bg-purple-50 p-3 rounded-lg border border-purple-200">
              <h4 className="font-semibold text-purple-900 mb-2">AI-Enhanced Content Moderation</h4>
              <p className="text-purple-800 text-xs">
                Our platform employs advanced AI systems for copyright compliance including automated 
                video fingerprinting, real-time content analysis, and integration with major copyright 
                databases to prevent infringement before publication.
              </p>
            </div>
            
            <div className="text-xs text-gray-500 bg-gray-50 p-3 rounded-lg border border-gray-200">
              <strong>Legal Disclaimer:</strong> AssemblrAI operates as a technology platform under 
              Safe Harbor provisions. Users retain full legal responsibility for content compliance. 
              The platform maintains comprehensive audit trails, implements proactive content screening, 
              and cooperates fully with law enforcement and rights holders. This platform does not provide 
              legal advice regarding fair use determinations.
            </div>

            <div className="bg-yellow-50 p-3 rounded-lg border border-yellow-200">
              <h4 className="font-semibold text-yellow-900 mb-2">International Copyright Compliance</h4>
              <p className="text-yellow-800 text-xs">
                We comply with international copyright treaties including the Berne Convention, 
                WIPO Copyright Treaty, and regional regulations (GDPR Article 17, EU Copyright Directive). 
                Content accessibility may vary by jurisdiction based on local copyright laws.
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Repeat Infringer Policy */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base text-red-700">Repeat Infringer Policy</CardTitle>
          </CardHeader>
          <CardContent className="text-sm space-y-3">
            <p>
              AssemblrAI maintains a strict three-strike policy for copyright violations, 
              with permanent account termination for repeat offenders as required by 17 U.S.C. § 512(i).
            </p>
            
            <div className="space-y-2">
              <h4 className="font-medium">Enforcement Actions:</h4>
              <ul className="text-xs text-gray-600 ml-4 space-y-1">
                <li>• <strong>First Violation:</strong> Content removal + warning notification</li>
                <li>• <strong>Second Violation:</strong> 30-day account suspension + mandatory training</li>
                <li>• <strong>Third Violation:</strong> Permanent account termination + IP blocking</li>
                <li>• <strong>Severe Violations:</strong> Immediate termination for willful infringement</li>
              </ul>
            </div>

            <div className="bg-red-50 p-3 rounded-lg border border-red-200">
              <p className="text-red-800 text-xs">
                <strong>No Appeal for Commercial Piracy:</strong> Accounts involved in systematic 
                commercial copyright infringement face immediate permanent termination with 
                full cooperation with law enforcement agencies.
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Footer */}
        <div className="text-center text-xs text-gray-500 pt-4 border-t">
          <p><strong>Copyright Policy Version 3.1</strong></p>
          <p>Last Updated: January 30, 2025 | Next Review: July 2025</p>
          <p className="mt-2">
            <Link href="/terms" className="hover:underline">Terms of Service</Link> | 
            <Link href="/privacy" className="hover:underline ml-1">Privacy Policy</Link> | 
            <Link href="/transparency" className="hover:underline ml-1">Transparency Report</Link>
          </p>
          <p className="text-xs text-gray-400 mt-2">
            This policy is updated regularly to reflect changes in copyright law and platform capabilities. Premium features coming soon.
          </p>
        </div>
      </main>
    </div>
  );
}