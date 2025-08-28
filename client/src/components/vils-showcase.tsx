import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Monitor, Smartphone, Package, Truck, Zap, ArrowRight, Brain, Network, Building2, Wrench, Clock, Users } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useLanguage } from "@/hooks/useLanguage";

export default function VILSShowcase() {
  const { user } = useAuth();
  const { t } = useLanguage();
  const [activeDemo, setActiveDemo] = useState<'mechanic' | 'inventory' | 'logistics'>('mechanic');

  const demoScenarios = {
    mechanic: {
      title: t('vils.mechanicExample'),
      description: t('vils.mechanicDescription'),
      steps: [
        { icon: Wrench, text: t('vils.step1Mechanic'), color: "bg-blue-500" },
        { icon: Brain, text: t('vils.step2Mechanic'), color: "bg-purple-500" },
        { icon: Network, text: t('vils.step3Mechanic'), color: "bg-green-500" },
        { icon: Users, text: t('vils.step4Mechanic'), color: "bg-orange-500" }
      ]
    },
    inventory: {
      title: t('vils.inventoryManagement'),
      description: t('vils.inventoryDescription'),
      steps: [
        { icon: Package, text: t('vils.step1Inventory'), color: "bg-blue-500" },
        { icon: Monitor, text: t('vils.step2Inventory'), color: "bg-red-500" },
        { icon: Truck, text: t('vils.step3Inventory'), color: "bg-green-500" },
        { icon: Building2, text: t('vils.step4Inventory'), color: "bg-purple-500" }
      ]
    },
    logistics: {
      title: t('vils.multiLocation'), 
      description: t('vils.multiLocationDescription'),
      steps: [
        { icon: Network, text: t('vils.step1Logistics'), color: "bg-blue-500" },
        { icon: Brain, text: t('vils.step2Logistics'), color: "bg-purple-500" },
        { icon: Truck, text: t('vils.step3Logistics'), color: "bg-green-500" },
        { icon: Clock, text: t('vils.step4Logistics'), color: "bg-orange-500" }
      ]
    }
  };

  const currentDemo = demoScenarios[activeDemo];

  return (
    <div className="mb-8 space-y-6">
      {/* VILS Header */}
      <div className="text-center space-y-4">
        <div className="flex items-center justify-center gap-2 mb-2">
          <div className="p-2 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg">
            <Monitor className="w-6 h-6 text-white" />
          </div>
          <h2 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            {t('vils.title')}
          </h2>
          <Badge className="bg-gradient-to-r from-orange-500 to-red-500 text-white border-0 ml-2">
            {t('vils.upcomingFeature')}
          </Badge>
        </div>
        <p className="text-app-medium text-center max-w-2xl mx-auto">
          {t('vils.description').split('Visual Intelligence & Logistics System').map((part, index, array) => 
            index === 0 ? (
              <span key={index}>
                {part}<strong>{t('vils.subtitle')}</strong>
                {array.length > 1 && array[1]}
              </span>
            ) : null
          )}
        </p>
      </div>

      {/* Demo Selector */}
      <div className="flex gap-2 justify-center flex-wrap">
        {Object.entries(demoScenarios).map(([key, scenario]) => (
          <Button
            key={key}
            variant={activeDemo === key ? "default" : "outline"}
            size="sm"
            onClick={() => setActiveDemo(key as keyof typeof demoScenarios)}
            className="transition-all duration-200"
          >
            {key === 'mechanic' ? t('vils.autoShopExample') : scenario.title}
          </Button>
        ))}
      </div>

      {/* Active Demo Display */}
      <Card className="border-2 border-gradient-to-r from-blue-200 to-purple-200 bg-gradient-to-br from-blue-50 to-purple-50">
        <CardHeader className="text-center">
          <CardTitle className="text-xl text-app-dark">{currentDemo.title}</CardTitle>
          <CardDescription className="text-app-medium">{currentDemo.description}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {currentDemo.steps.map((step, index) => (
              <div key={index} className="flex flex-col items-center text-center space-y-3 p-4 rounded-lg bg-white/50 border border-white/20">
                <div className={`p-3 rounded-full ${step.color} text-white`}>
                  <step.icon className="w-6 h-6" />
                </div>
                <p className="text-sm font-medium text-app-dark">{step.text}</p>
                {index < currentDemo.steps.length - 1 && (
                  <ArrowRight className="w-4 h-4 text-app-medium hidden md:block absolute translate-x-16" />
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Key Benefits */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
          <CardContent className="p-4 text-center">
            <Clock className="w-8 h-8 text-blue-600 mx-auto mb-2" />
            <h3 className="font-semibold text-blue-900 mb-1">{t('vils.secondsNotMinutes')}</h3>
            <p className="text-sm text-blue-700">{t('vils.secondsNotMinutesDesc')}</p>
          </CardContent>
        </Card>
        
        <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200">
          <CardContent className="p-4 text-center">
            <Brain className="w-8 h-8 text-purple-600 mx-auto mb-2" />
            <h3 className="font-semibold text-purple-900 mb-1">{t('vils.mobileEyesAiBrain')}</h3>
            <p className="text-sm text-purple-700">{t('vils.mobileEyesAiBrainDesc')}</p>
          </CardContent>
        </Card>
        
        <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200">
          <CardContent className="p-4 text-center">
            <Network className="w-8 h-8 text-green-600 mx-auto mb-2" />
            <h3 className="font-semibold text-green-900 mb-1">{t('vils.businessEfficiency')}</h3>
            <p className="text-sm text-green-700">{t('vils.businessEfficiencyDesc')}</p>
          </CardContent>
        </Card>
      </div>

      {/* Business Access CTA */}
      {user?.role && ['manufacturer', 'admin', 'super_admin'].includes(user.role) && (
        <div className="text-center">
          <Card className="bg-gradient-to-r from-blue-600 to-purple-600 text-white border-0">
            <CardContent className="p-6">
              <div className="flex items-center justify-center gap-2 mb-3">
                <Monitor className="w-6 h-6" />
                <h3 className="text-xl font-bold">{t('vils.earlyAccessPreview')}</h3>
                <Badge className="bg-orange-500 text-white border-0 ml-2">{t('vils.beta')}</Badge>
              </div>
              <p className="mb-4 opacity-90">{t('vils.earlyAccessDesc')}</p>
              <Button 
                onClick={() => window.location.href = '/vils'}
                className="bg-white text-blue-600 hover:bg-blue-50 font-semibold"
              >
                {t('vils.previewDashboard')} <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Future Vision */}
      <div className="text-center p-6 bg-gradient-to-r from-slate-50 to-slate-100 rounded-xl border border-slate-200">
        <h3 className="text-lg font-bold text-slate-800 mb-2">{t('vils.nextEvolution')}</h3>
        <p className="text-slate-600 text-sm max-w-3xl mx-auto">
          {t('vils.nextEvolutionDesc')}
        </p>

      </div>
    </div>
  );
}