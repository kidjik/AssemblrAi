import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Monitor, Smartphone, Package, Truck, Zap, ArrowRight, Brain, Network, Building2, Wrench, Clock, Users, Sofa, Settings, CarIcon } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useLanguage } from "@/hooks/useLanguage";

export default function VILSShowcase() {
  const { user } = useAuth();
  const { t } = useLanguage();
  const [activeDemo, setActiveDemo] = useState<'furniture' | 'appliance' | 'mechanic'>('furniture');

  const demoScenarios = {
    furniture: {
      title: "Small Furniture Store",
      description: "AI-powered inventory management from receiving to sales with smart analytics",
      steps: [
        { icon: Smartphone, text: "Manager scans furniture to add to inventory", color: "bg-blue-500" },
        { icon: Brain, text: "AI analyzes sales patterns & demand trends", color: "bg-purple-500" },
        { icon: Package, text: "Employee scans sold item - auto removes from inventory", color: "bg-green-500" },
        { icon: Network, text: "Smart analytics show reorder alerts for hot items", color: "bg-orange-500" }
      ]
    },
    appliance: {
      title: "Appliance Repair Shop",
      description: "Track parts inventory, sales history, and get AI-powered business insights",
      steps: [
        { icon: Settings, text: "Scan parts to add to shop inventory", color: "bg-blue-500" },
        { icon: Brain, text: "AI tracks which parts sell fastest", color: "bg-red-500" },
        { icon: Package, text: "Employee scans sold part - records sale automatically", color: "bg-green-500" },
        { icon: Network, text: "Analytics show inventory needs & profit margins", color: "bg-purple-500" }
      ]
    },
    mechanic: {
      title: "Mobile Mechanic",
      description: "Van inventory management with real-time sales tracking and supply analytics",
      steps: [
        { icon: CarIcon, text: "Scan parts to stock van inventory", color: "bg-blue-500" },
        { icon: Package, text: "Check current van stock levels instantly", color: "bg-purple-500" },
        { icon: Clock, text: "Scan sold parts - auto-records sale & location", color: "bg-green-500" },
        { icon: Brain, text: "AI suggests which parts to restock for current demand", color: "bg-orange-500" }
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
            VILS - Visual Intelligence & Logistics System
          </h2>
          <Badge className="bg-gradient-to-r from-orange-500 to-red-500 text-white border-0 ml-2">
            Coming Soon
          </Badge>
        </div>
        <p className="text-app-medium text-center max-w-3xl mx-auto">
          Revolutionary inventory management powered by AI scanning. Transform any mobile device into a powerful business intelligence system. 
          <strong className="text-purple-600"> Perfect for small businesses</strong> ready to scale with enterprise-grade tools.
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
            {scenario.title}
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

      {/* Key Benefits for Small Businesses */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
          <CardContent className="p-4 text-center">
            <Smartphone className="w-8 h-8 text-blue-600 mx-auto mb-2" />
            <h3 className="font-semibold text-blue-900 mb-1">Mobile-First Operations</h3>
            <p className="text-sm text-blue-700">Turn any smartphone into a powerful inventory management system. No expensive hardware needed.</p>
          </CardContent>
        </Card>
        
        <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200">
          <CardContent className="p-4 text-center">
            <Brain className="w-8 h-8 text-purple-600 mx-auto mb-2" />
            <h3 className="font-semibold text-purple-900 mb-1">AI-Powered Intelligence</h3>
            <p className="text-sm text-purple-700">Enterprise-grade AI identifies any product instantly. Smart recommendations boost your bottom line.</p>
          </CardContent>
        </Card>
        
        <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200">
          <CardContent className="p-4 text-center">
            <Clock className="w-8 h-8 text-green-600 mx-auto mb-2" />
            <h3 className="font-semibold text-green-900 mb-1">Instant ROI</h3>
            <p className="text-sm text-green-700">Start seeing results immediately. Reduce manual work, prevent stockouts, increase customer satisfaction.</p>
          </CardContent>
        </Card>
      </div>

      {/* Business Access CTA */}
      {user?.role && ['business', 'admin', 'super_admin'].includes(user.role) && (
        <div className="text-center">
          <Card className="bg-gradient-to-r from-blue-600 to-purple-600 text-white border-0">
            <CardContent className="p-6">
              <div className="flex items-center justify-center gap-2 mb-3">
                <Monitor className="w-6 h-6" />
                <h3 className="text-xl font-bold">Early Access Preview Available</h3>
                <Badge className="bg-orange-500 text-white border-0 ml-2">Beta</Badge>
              </div>
              <p className="mb-4 opacity-90">Business users can preview the VILS dashboard and start testing core functionality today.</p>
              <Button 
                onClick={() => window.location.href = '/vils'}
                className="bg-white text-blue-600 hover:bg-blue-50 font-semibold"
              >
                Preview VILS Dashboard <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Small Business Focus */}
      <div className="text-center p-6 bg-gradient-to-r from-emerald-50 to-blue-50 rounded-xl border border-emerald-200">
        <h3 className="text-lg font-bold text-emerald-800 mb-2">Designed for Small Business Success</h3>
        <p className="text-emerald-700 text-sm max-w-3xl mx-auto">
          Whether you run a furniture store, repair shop, or mobile service business, VILS scales from single-person operations 
          to enterprise deployments. Start small, grow smart, and compete with the big players using enterprise-grade AI tools.
        </p>
        <div className="flex items-center justify-center gap-4 mt-4 text-sm text-emerald-600">
          <div className="flex items-center gap-1">
            <Clock className="w-4 h-4" />
            <span>Minutes to deploy</span>
          </div>
          <div className="flex items-center gap-1">
            <Smartphone className="w-4 h-4" />
            <span>Phone-based setup</span>
          </div>
          <div className="flex items-center gap-1">
            <Zap className="w-4 h-4" />
            <span>Immediate results</span>
          </div>
        </div>
      </div>
    </div>
  );
}