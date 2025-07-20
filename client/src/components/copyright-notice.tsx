import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Shield, AlertTriangle } from "lucide-react";

interface CopyrightNoticeProps {
  context: "upload" | "disclaimer" | "footer";
}

export default function CopyrightNotice({ context }: CopyrightNoticeProps) {
  if (context === "upload") {
    return (
      <Alert className="border-orange-200 bg-orange-50 mb-4">
        <Shield className="h-4 w-4 text-orange-600" />
        <AlertTitle className="text-orange-800">Copyright Responsibility</AlertTitle>
        <AlertDescription className="text-orange-700 text-sm">
          <strong>Important:</strong> You are responsible for ensuring you have the right to share this content.
          <ul className="mt-2 ml-4 list-disc space-y-1 text-xs">
            <li>Only upload videos you created or have permission to share</li>
            <li>YouTube videos must be publicly available and not copyright restricted</li>
            <li>Assembly instructions should be for educational purposes</li>
            <li>Violations may result in account suspension and legal action</li>
          </ul>
        </AlertDescription>
      </Alert>
    );
  }

  if (context === "disclaimer") {
    return (
      <Alert className="border-blue-200 bg-blue-50 mb-6">
        <AlertTriangle className="h-4 w-4 text-blue-600" />
        <AlertTitle className="text-blue-800">Platform Disclaimer</AlertTitle>
        <AlertDescription className="text-blue-700 text-sm">
          This platform provides assembly instruction videos for educational purposes. All content is user-generated. 
          We comply with DMCA guidelines and respond to valid takedown requests. 
          <a href="/copyright-policy" className="underline hover:no-underline ml-1">
            View our Copyright Policy
          </a>
        </AlertDescription>
      </Alert>
    );
  }

  // Footer context
  return (
    <div className="text-xs text-gray-500 mt-4 border-t pt-4">
      <p>© 2025 Assembly Tutorial Platform. All user content remains property of respective owners.</p>
      <p className="mt-1">
        <a href="/copyright-policy" className="hover:underline">Copyright Policy</a> | 
        <a href="/dmca" className="hover:underline ml-1">DMCA Compliance</a> | 
        <a href="/terms" className="hover:underline ml-1">Terms of Service</a>
      </p>
    </div>
  );
}