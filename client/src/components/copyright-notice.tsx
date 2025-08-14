import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Shield, AlertTriangle, Eye, Zap } from "lucide-react";

interface CopyrightNoticeProps {
  context: "upload" | "disclaimer" | "footer";
}

export default function CopyrightNotice({ context }: CopyrightNoticeProps) {
  if (context === "upload") {
    return (
      <div className="space-y-3 mb-4">
        <Alert className="border-red-200 bg-red-50">
          <Shield className="h-4 w-4 text-red-600" />
          <AlertTitle className="text-red-800">Enhanced Copyright Compliance Required</AlertTitle>
          <AlertDescription className="text-red-700 text-sm">
            <strong>Legal Responsibility:</strong> You bear full legal liability for copyright compliance under 17 U.S.C. § 512.
            <ul className="mt-2 ml-4 list-disc space-y-1 text-xs">
              <li>Only upload content you own, have explicit licensing for, or falls under fair use</li>
              <li>YouTube videos must have confirmed embedding permissions</li>
              <li>Manufacturer content requires written authorization</li>
              <li>Educational use must meet strict fair use criteria</li>
              <li><strong>Three-strike policy:</strong> Violations result in progressive enforcement up to permanent termination</li>
            </ul>
          </AlertDescription>
        </Alert>
        
        <Alert className="border-blue-200 bg-blue-50">
          <Eye className="h-4 w-4 text-blue-600" />
          <AlertTitle className="text-blue-800">AI Content Screening Active</AlertTitle>
          <AlertDescription className="text-blue-700 text-sm">
            <div className="flex items-center gap-2 mb-2">
              <Zap className="h-3 w-3" />
              <span className="text-xs font-medium">Your content will be automatically analyzed for copyright compliance</span>
            </div>
            <ul className="ml-4 list-disc space-y-1 text-xs">
              <li>Video fingerprinting and reverse image search</li>
              <li>Integration with major copyright databases</li>
              <li>Real-time infringement detection before publication</li>
              <li>Comprehensive audit trail maintained for all uploads</li>
            </ul>
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  if (context === "disclaimer") {
    return (
      <Alert className="border-purple-200 bg-purple-50 mb-6">
        <Shield className="h-4 w-4 text-purple-600" />
        <AlertTitle className="text-purple-800">Enhanced Copyright Protection Framework</AlertTitle>
        <AlertDescription className="text-purple-700 text-sm">
          Home Vision AI operates under comprehensive copyright compliance with advanced AI-powered content moderation. 
          We maintain strict DMCA Safe Harbor compliance with 6-hour response times and implement automated copyright 
          screening before publication. All content undergoes real-time analysis for infringement prevention.
          <br />
          <a href="/copyright-policy" className="underline hover:no-underline ml-1 font-medium">
            View Enhanced Copyright Policy v3.1
          </a>
        </AlertDescription>
      </Alert>
    );
  }

  // Footer context
  return (
    <div className="text-xs text-gray-500 mt-4 border-t pt-4">
      <div className="flex items-center gap-2 mb-2">
        <Shield className="h-3 w-3 text-green-600" />
        <span className="text-green-600 font-medium">AI-Enhanced Copyright Protection Active</span>
      </div>
      <p>© 2025 AssemblrAI. All user content remains property of respective owners.</p>
      <p className="text-xs text-gray-400 mt-1">
        Enhanced DMCA Safe Harbor compliance • Real-time content screening • Three-strike enforcement policy • Premium features coming soon
      </p>
      <p className="mt-2">
        <a href="/copyright-policy" className="hover:underline font-medium">Copyright Policy v3.1</a> | 
        <a href="/dmca" className="hover:underline ml-1">DMCA Agent</a> | 
        <a href="/terms" className="hover:underline ml-1">Terms of Service</a> |
        <a href="/transparency" className="hover:underline ml-1">Transparency Report</a>
      </p>
    </div>
  );
}