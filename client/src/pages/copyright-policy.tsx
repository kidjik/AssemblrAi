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
              Copyright Protection
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-sm">
            <p>
              We respect intellectual property rights and comply with copyright laws. 
              This platform is designed for sharing assembly instruction videos for educational purposes.
            </p>
            
            <div className="bg-blue-50 p-3 rounded-lg border border-blue-200">
              <h4 className="font-semibold text-blue-900 mb-2">Safe Harbor Compliance</h4>
              <p className="text-blue-800 text-xs">
                We operate under DMCA Safe Harbor provisions and respond promptly to valid takedown requests.
              </p>
            </div>
          </CardContent>
        </Card>

        {/* User Responsibilities */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Your Responsibilities</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="space-y-2">
              <h4 className="font-medium">✓ Allowed Content</h4>
              <ul className="text-xs text-gray-600 ml-4 space-y-1">
                <li>• Videos you created yourself</li>
                <li>• Content you have explicit permission to share</li>
                <li>• Public domain or Creative Commons licensed content</li>
                <li>• YouTube videos that allow embedding (for URL sharing)</li>
              </ul>
            </div>
            
            <div className="space-y-2">
              <h4 className="font-medium text-red-600">✗ Prohibited Content</h4>
              <ul className="text-xs text-red-500 ml-4 space-y-1">
                <li>• Copyrighted videos without permission</li>
                <li>• Content from paid streaming services</li>
                <li>• Modified copyrighted material</li>
                <li>• Videos with disabled embedding rights</li>
              </ul>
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
              <span className="text-base">DMCA Takedown Process</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <p>
              If you believe your copyrighted work has been uploaded without permission, 
              you can submit a DMCA takedown request.
            </p>
            
            <div className="space-y-2">
              <h4 className="font-medium">Required Information:</h4>
              <ul className="text-xs text-gray-600 ml-4 space-y-1">
                <li>• Identification of copyrighted work</li>
                <li>• Location of infringing content on our platform</li>
                <li>• Your contact information</li>
                <li>• Good faith statement</li>
                <li>• Electronic signature</li>
              </ul>
            </div>
            
            <div className="bg-gray-50 p-3 rounded-lg">
              <div className="flex items-center gap-2 text-sm font-medium mb-1">
                <Mail className="w-4 h-4" />
                DMCA Agent Contact
              </div>
              <p className="text-xs text-gray-600">
                Email: dmca@assemblyplatform.com<br />
                Response Time: 24-48 hours
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Educational Use */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Educational Use Disclaimer</CardTitle>
          </CardHeader>
          <CardContent className="text-sm">
            <p className="mb-3">
              This platform is designed for educational purposes - specifically to help users 
              learn furniture assembly techniques. We encourage fair use of content for 
              instructional purposes.
            </p>
            
            <div className="text-xs text-gray-500 bg-gray-50 p-3 rounded-lg">
              <strong>Disclaimer:</strong> Users are solely responsible for ensuring they have 
              the right to share content. The platform acts as a conduit for user-generated 
              educational content and responds to valid copyright claims promptly.
            </div>
          </CardContent>
        </Card>

        {/* Footer */}
        <div className="text-center text-xs text-gray-500 pt-4">
          <p>Last updated: January 2025</p>
          <p className="mt-2">
            <Link href="/terms" className="hover:underline">Terms of Service</Link> | 
            <Link href="/privacy" className="hover:underline ml-1">Privacy Policy</Link>
          </p>
        </div>
      </main>
    </div>
  );
}