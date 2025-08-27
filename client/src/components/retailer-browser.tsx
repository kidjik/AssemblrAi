import { useQuery } from "@tanstack/react-query";
import { ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { useLanguage } from "@/hooks/useLanguage";

interface Retailer {
  id: string;
  name: string;
  logo: string;
}

interface RetailerBrowserProps {}

export default function RetailerBrowser({}: RetailerBrowserProps) {
  const { toast } = useToast();
  const { t } = useLanguage();

  // Fetch available retailers
  const { data: retailers = [] } = useQuery({
    queryKey: ["/api/retailers"],
    queryFn: async () => {
      const response = await fetch("/api/retailers");
      if (!response.ok) throw new Error("Failed to fetch retailers");
      return response.json() as Promise<Retailer[]>;
    },
  });



  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center">
        <h2 className="text-2xl font-bold text-app-dark mb-2">{t('retailer.browseRetailers')}</h2>
        <p className="text-app-medium">{t('retailer.searchExplore')}</p>
        <div className="text-xs text-amber-600 bg-amber-50 rounded-lg p-2 mt-2 border border-amber-200">
          {t('retailer.independentNote')}
        </div>
      </div>

      {/* Retailer Information */}
      <div className="grid gap-4">
        {retailers.map((retailer) => (
          <Card key={retailer.id}>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="text-2xl">{retailer.logo}</div>
                <div>
                  <h3 className="font-semibold text-app-dark">{retailer.name}</h3>
                  <p className="text-sm text-app-medium">{t('retailer.searchCatalog')} {retailer.name} {t('retailer.forProducts')}</p>
                  <p className="text-xs text-amber-600">{t('retailer.independentRetailer')}</p>
                </div>
                <div className="ml-auto">
                  <Button
                    onClick={() => window.open(`https://www.${retailer.id}.com`, '_blank')}
                    variant="outline"
                    size="sm"
                    className="text-xs"
                  >
                    <ExternalLink className="w-3 h-3 mr-1" />
{t('retailer.visitStore')}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>


    </div>
  );
}