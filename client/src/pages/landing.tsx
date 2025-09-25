import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { QrCode, Camera, Zap, Star, Users, Play, Smartphone, Brain, Mail, ArrowRight, CheckCircle, Heart, Home, ShoppingBag, Scan, Upload, MessageCircle } from "lucide-react";
import { RegisterForm } from "@/components/auth/register-form";
import { LoginForm } from "@/components/auth/login-form";
import { ForgotPasswordForm } from "@/components/auth/forgot-password-form";
import { TierSelectionModal } from "@/components/tier-selection-modal";
import { useLocation } from "wouter";
import assemblrLogoPath from "@assets/generated_images/Purple_blue_gradient_AI_logo_8d7862ff.png";
import Bill96Banner from "@/components/bill96-banner";
import LanguageSelector from "@/components/language-selector";
import { useLanguage } from "@/hooks/useLanguage";

export default function Landing() {
  const { t } = useLanguage();
  const [authMode, setAuthMode] = useState<"login" | "register" | "forgot-password">("register");
  const [authDialogOpen, setAuthDialogOpen] = useState(false);
  const [tierSelectionOpen, setTierSelectionOpen] = useState(false);
  const [selectedTier, setSelectedTier] = useState<'free' | 'tier1' | 'tier2' | 'tier3' | null>(null);
  const [, setLocation] = useLocation();

  const handleAuthSuccess = (data: { user: any; token: string }) => {
    // Store token in localStorage
    localStorage.setItem("authToken", data.token);
    localStorage.setItem("user", JSON.stringify(data.user));
    
    // Close dialogs and redirect
    setAuthDialogOpen(false);
    setTierSelectionOpen(false);
    
    // Force a page reload to ensure auth state is properly updated
    setTimeout(() => {
      window.location.reload();
    }, 100);
  };

  const handleTierSelect = (tier: 'free' | 'tier1' | 'tier2' | 'tier3') => {
    setSelectedTier(tier);
    setTierSelectionOpen(false);
    setAuthMode("register");
    setAuthDialogOpen(true);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-indigo-100 overflow-x-hidden">
      <Bill96Banner />
      
      {/* Slim Navigation Bar */}
      <nav className="bg-white shadow-sm border-b border-gray-100">
        <div className="container mx-auto px-4 py-3 flex items-center justify-between max-w-7xl">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 flex items-center justify-center">
              <img src={assemblrLogoPath} alt="AssemblrAI Logo" className="w-full h-full object-contain" />
            </div>
            <h1 className="text-xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
              AssemblrAI
            </h1>
            <p className="text-sm font-medium text-gray-600 hidden sm:block">
              <span className="text-purple-600">Scan.</span>
              <span className="text-blue-600 mx-1">Shop.</span>
              <span className="text-green-600">Build.</span>
            </p>
          </div>
          <div className="flex items-center space-x-2">
            <Button 
              variant="outline"
              size="sm"
              onClick={() => {
                setAuthMode("login");
                setAuthDialogOpen(true);
              }}
              data-testid="button-nav-login"
              className="text-sm px-3 py-2"
            >
              Login
            </Button>
            <Button 
              size="sm"
              onClick={() => {
                setTierSelectionOpen(true);
              }}
              className="bg-purple-600 hover:bg-purple-700 text-sm px-3 py-2"
              data-testid="button-nav-signup"
            >
              Sign Up
            </Button>
            <LanguageSelector variant="compact" />
          </div>
        </div>
      </nav>
      
      {/* Main Hero Headline - Outside Container */}
      <div className="text-center pt-12 pb-8 px-4">
        <h2 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold mb-6 leading-tight">
          <span className="text-gray-900">Spotted That Perfect Lamp</span><br />
          <span className="text-gray-900">at the Coffee Shop?</span><br />
          <span className="bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
            Scan It, Buy It, Done.
          </span>
        </h2>
        <p className="text-xl sm:text-2xl md:text-3xl text-gray-600 mb-8 max-w-4xl mx-auto">
          Diana saw this unique floor lamp at her favorite Toronto café, scanned it with AssemblrAI, and ordered it to her condo in under 30 seconds.
        </p>
        <Button 
          onClick={() => {
            setTierSelectionOpen(true);
          }}
          size="lg"
          className="bg-yellow-400 hover:bg-yellow-500 text-gray-900 font-bold px-4 sm:px-6 py-3 sm:py-4 text-sm sm:text-base md:text-lg shadow-lg hover:shadow-xl transition-all duration-200 max-w-sm sm:max-w-none mx-auto"
          data-testid="button-start-scanning-hero"
        >
          <Camera className="w-5 h-5 sm:w-6 sm:h-6 mr-2" />
          <span className="block sm:hidden">START SCANNING</span>
          <span className="hidden sm:block">START SCANNING NOW - IMMEDIATE ACCESS</span>
        </Button>
      </div>

      <div className="container mx-auto px-3 sm:px-4 py-4 sm:py-6 max-w-sm sm:max-w-4xl">

        {/* Diana's Quote Section */}
        <Card className="mb-6 sm:mb-8 border-0 shadow-xl bg-white rounded-2xl">
          <CardContent className="p-6 sm:p-8 text-center">
            <div className="bg-gradient-to-r from-purple-50 to-blue-50 rounded-xl p-6">
              <p className="text-lg sm:text-xl italic text-gray-800 mb-4">
                "I see beautiful things everywhere. I just wish I knew where to get them without spending hours trying to find it online."
              </p>
              <p className="text-sm text-gray-600">- Diana, Marketing Manager, Toronto</p>
            </div>
          </CardContent>
        </Card>

        {/* Pain Agitation - Before vs After */}
        <div className="grid md:grid-cols-2 gap-4 sm:gap-6 mb-6 sm:mb-8">
          {/* Before AssemblrAI */}
          <Card className="border-2 border-red-200 bg-red-50 rounded-2xl shadow-lg">
            <CardHeader className="text-center">
              <CardTitle className="text-red-800 text-xl">😤 Before AssemblrAI</CardTitle>
              <CardDescription className="text-red-600 font-medium">Diana Was Stuck in Shopping Limbo</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="bg-red-100 rounded-lg p-4">
                <h4 className="font-bold text-red-800 mb-2">☕ The Café Frustration</h4>
                <p className="text-red-700 text-sm">Diana loved that pendant light at Cluny Bistro but spent her entire Sunday googling 'brass pendant light restaurant style Toronto' with zero success.</p>
              </div>
              <div className="bg-red-100 rounded-lg p-4">
                <h4 className="font-bold text-red-800 mb-2">📱 The Screenshot Trap</h4>
                <p className="text-red-700 text-sm">Her camera roll: 127 photos of beautiful furniture she'd never actually buy. Her friends joked it was her 'wishful thinking gallery.'</p>
              </div>
              <div className="bg-red-100 rounded-lg p-4">
                <h4 className="font-bold text-red-800 mb-2">⏰ The Time Sink</h4>
                <p className="text-red-700 text-sm">Three hours researching one lamp. Forty-seven browser tabs open. Still no purchase button in sight.</p>
              </div>
            </CardContent>
          </Card>

          {/* After AssemblrAI */}
          <Card className="border-2 border-green-200 bg-green-50 rounded-2xl shadow-lg">
            <CardHeader className="text-center">
              <CardTitle className="text-green-800 text-xl">⚡ With AssemblrAI</CardTitle>
              <CardDescription className="text-green-600 font-medium">Diana Shops the World Around Her</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="bg-green-100 rounded-lg p-4">
                <h4 className="font-bold text-green-800 mb-2">🎯 The 30-Second Success</h4>
                <p className="text-green-700 text-sm">Same café. Same lamp. But this time: Scan. Tap. Buy. Diana owned it before her latte got cold.</p>
              </div>
              <div className="bg-green-100 rounded-lg p-4">
                <h4 className="font-bold text-green-800 mb-2">💡 Instagram to Reality</h4>
                <p className="text-green-700 text-sm">Screenshot from @torontodesigner? Upload to AssemblrAI. Article Sven Sofa identified and in cart within 20 seconds.</p>
              </div>
              <div className="bg-green-100 rounded-lg p-4">
                <h4 className="font-bold text-green-800 mb-2">🏠 Confidence & Joy</h4>
                <p className="text-green-700 text-sm">No more buyer's remorse. Every purchase is exactly what Diana wanted because she saw it in real life first.</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* The Instant Workflow */}
        <Card className="mb-6 sm:mb-8 border-0 shadow-xl bg-white rounded-2xl">
          <CardHeader className="text-center">
            <CardTitle className="text-xl sm:text-2xl md:text-3xl text-gray-900">Diana's Secret Shopping Weapon</CardTitle>
            <CardDescription className="text-base sm:text-lg text-gray-600">The 30-Second Workflow That Changed Everything</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-3 sm:gap-4 grid-cols-1 sm:grid-cols-2 md:grid-cols-5">
              <div className="text-center p-3 sm:p-4 bg-purple-50 rounded-xl">
                <div className="w-10 h-10 sm:w-12 sm:h-12 bg-purple-600 rounded-full flex items-center justify-center mx-auto mb-2 sm:mb-3">
                  <span className="text-white font-bold">1</span>
                </div>
                <h4 className="font-bold text-purple-800 mb-1 sm:mb-2 text-sm sm:text-base">SPOT IT</h4>
                <p className="text-xs sm:text-sm text-purple-700">Notice something beautiful anywhere</p>
                <p className="text-xs text-purple-600 mt-1">(2 seconds)</p>
              </div>
              
              <div className="text-center p-3 sm:p-4 bg-blue-50 rounded-xl">
                <div className="w-10 h-10 sm:w-12 sm:h-12 bg-blue-600 rounded-full flex items-center justify-center mx-auto mb-2 sm:mb-3">
                  <Camera className="w-6 h-6 text-white" />
                </div>
                <h4 className="font-bold text-blue-800 mb-1 sm:mb-2 text-sm sm:text-base">SCAN IT</h4>
                <p className="text-xs sm:text-sm text-blue-700">Point camera, AI analyzes instantly</p>
                <p className="text-xs text-blue-600 mt-1">(2 seconds)</p>
              </div>
              
              <div className="text-center p-3 sm:p-4 bg-green-50 rounded-xl">
                <div className="w-10 h-10 sm:w-12 sm:h-12 bg-green-600 rounded-full flex items-center justify-center mx-auto mb-2 sm:mb-3">
                  <Smartphone className="w-6 h-6 text-white" />
                </div>
                <h4 className="font-bold text-green-800 mb-1 sm:mb-2 text-sm sm:text-base">SHOP IT</h4>
                <p className="text-xs sm:text-sm text-green-700">Get exact match + alternatives + prices</p>
                <p className="text-xs text-green-600 mt-1">(10 seconds)</p>
              </div>
              
              <div className="text-center p-3 sm:p-4 bg-orange-50 rounded-xl">
                <div className="w-10 h-10 sm:w-12 sm:h-12 bg-orange-600 rounded-full flex items-center justify-center mx-auto mb-2 sm:mb-3">
                  <ShoppingBag className="w-6 h-6 text-white" />
                </div>
                <h4 className="font-bold text-orange-800 mb-1 sm:mb-2 text-sm sm:text-base">BUY IT</h4>
                <p className="text-xs sm:text-sm text-orange-700">Tap 'Buy Now', checkout complete</p>
                <p className="text-xs text-orange-600 mt-1">(15 seconds)</p>
              </div>
              
              <div className="text-center p-3 sm:p-4 bg-indigo-50 rounded-xl">
                <div className="w-10 h-10 sm:w-12 sm:h-12 bg-indigo-600 rounded-full flex items-center justify-center mx-auto mb-2 sm:mb-3">
                  <Play className="w-6 h-6 text-white" />
                </div>
                <h4 className="font-bold text-indigo-800 mb-1 sm:mb-2 text-sm sm:text-base">BUILD IT</h4>
                <p className="text-xs sm:text-sm text-indigo-700">Assembly videos when it arrives</p>
                <p className="text-xs text-indigo-600 mt-1">(when delivered)</p>
              </div>
            </div>
            <div className="text-center mt-4 sm:mt-6">
              <p className="text-lg sm:text-xl font-bold text-gray-800">Total time: Under 30 seconds from discovery to purchase</p>
            </div>
          </CardContent>
        </Card>

        {/* Dual Scanning Capabilities */}
        <Card className="mb-8 border-0 shadow-lg bg-gradient-to-r from-cyan-50 to-blue-50">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl text-gray-900">Two Powerful Ways Diana Identifies Products</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-6">
              <div className="text-center p-6 bg-white rounded-lg shadow-md">
                <Camera className="w-16 h-16 text-blue-600 mx-auto mb-4" />
                <h3 className="text-xl font-bold text-gray-900 mb-3">🏪 Real-Time Discovery</h3>
                <p className="text-gray-700 mb-4">"Diana spotted the perfect chair during her morning latte..."</p>
                <div className="bg-blue-50 rounded-lg p-4">
                  <p className="text-sm text-blue-800">Diana opened AssemblrAI, tapped camera, and took a quick photo. Within 2 seconds: West Elm Parker Mid-Century Dining Chair - Charcoal Gray with purchase options.</p>
                </div>
              </div>
              
              <div className="text-center p-6 bg-white rounded-lg shadow-md">
                <Upload className="w-16 h-16 text-purple-600 mx-auto mb-4" />
                <h3 className="text-xl font-bold text-gray-900 mb-3">📸 The Screenshot Solution</h3>
                <p className="text-gray-700 mb-4">"Diana remembered her 'furniture inspiration' photo album..."</p>
                <div className="bg-purple-50 rounded-lg p-4">
                  <p className="text-sm text-purple-800">Diana uploaded a 6-month-old Instagram screenshot. The AI analyzed it and identified: CB2 Acrylic Table Lamp with current availability and purchase options.</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Diana's Success Stories */}
        <Card className="mb-8 border-0 shadow-lg bg-white">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl text-gray-900">Diana's Greatest Hits</CardTitle>
            <CardDescription className="text-gray-600">Real Wins, Real Fast</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4">
              <div className="bg-gradient-to-r from-purple-50 to-blue-50 rounded-lg p-6">
                <h4 className="font-bold text-purple-800 mb-2">🏠 THE RESTAURANT DISCOVERY</h4>
                <p className="text-gray-700">"Spotted at Alo Restaurant: $800 dining chairs. Scanned them during appetizers. Found identical ones at Structube for $299 each. Ordered a set of 4 before dessert arrived."</p>
              </div>
              
              <div className="bg-gradient-to-r from-green-50 to-teal-50 rounded-lg p-6">
                <h4 className="font-bold text-green-800 mb-2">📱 THE INSTAGRAM BREAKTHROUGH</h4>
                <p className="text-gray-700">"That gorgeous sectional from @torontodesigner's story? Uploaded the screenshot to AssemblrAI. Article Sven Sofa - $1,899. In Diana's cart 20 seconds later."</p>
              </div>
              
              <div className="bg-gradient-to-r from-orange-50 to-red-50 rounded-lg p-6">
                <h4 className="font-bold text-orange-800 mb-2">🎉 THE FRIEND'S PLACE WIN</h4>
                <p className="text-gray-700">"At Sarah's housewarming: 'Where's that amazing coffee table from?' 'Um... I honestly can't remember...' Diana scanned it. CB2 Peekaboo Table. Ordered it on the Uber ride home."</p>
              </div>
            </div>
            
            <div className="mt-6 text-center bg-gray-50 rounded-lg p-6">
              <h4 className="text-xl font-bold text-gray-900 mb-4">Diana's 3-Month Report Card</h4>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                <div>
                  <p className="text-3xl font-bold text-purple-600">67</p>
                  <p className="text-sm text-gray-600">Items Scanned</p>
                </div>
                <div>
                  <p className="text-3xl font-bold text-blue-600">23</p>
                  <p className="text-sm text-gray-600">Instant Purchases</p>
                </div>
                <div>
                  <p className="text-3xl font-bold text-green-600">$1,240</p>
                  <p className="text-sm text-gray-600">Saved on Alternatives</p>
                </div>
                <div>
                  <p className="text-3xl font-bold text-orange-600">0</p>
                  <p className="text-sm text-gray-600">Buyer's Remorse</p>
                </div>
              </div>
              <div className="mt-6 bg-white rounded-lg p-4">
                <p className="text-lg italic text-gray-800">"I used to window shop the internet for hours and buy nothing. Now I shop the real world in seconds and love everything I own."</p>
                <p className="text-sm text-gray-600 mt-2">- Diana</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Community Features */}
        <Card className="mb-8 border-0 shadow-lg bg-gradient-to-r from-pink-50 to-purple-50">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl text-gray-900">Join Diana's Design Community</CardTitle>
            <CardDescription className="text-gray-600">Connect with Fellow Design Enthusiasts</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div className="flex items-start space-x-3">
                  <MessageCircle className="w-6 h-6 text-purple-600" />
                  <div>
                    <h4 className="font-bold text-purple-800">Share Your Discoveries</h4>
                    <p className="text-sm text-gray-700">Diana posts her best café finds and gets tons of 'where did you find that?' comments - now she actually has the answers to share!</p>
                  </div>
                </div>
                
                <div className="flex items-start space-x-3">
                  <Heart className="w-6 h-6 text-pink-600" />
                  <div>
                    <h4 className="font-bold text-pink-800">Get Styling Inspiration</h4>
                    <p className="text-sm text-gray-700">See how other members styled the same piece Diana scanned - endless inspiration for her own space.</p>
                  </div>
                </div>
              </div>
              
              <div className="space-y-4">
                <div className="flex items-start space-x-3">
                  <Users className="w-6 h-6 text-blue-600" />
                  <div>
                    <h4 className="font-bold text-blue-800">Ask for Help</h4>
                    <p className="text-sm text-gray-700">'Should I get the $299 original or the $149 dupe?' Diana gets real feedback from people with great taste.</p>
                  </div>
                </div>
                
                <div className="flex items-start space-x-3">
                  <Star className="w-6 h-6 text-yellow-600" />
                  <div>
                    <h4 className="font-bold text-yellow-800">Show Off Your Space</h4>
                    <p className="text-sm text-gray-700">Diana's condo transformation posts always get featured - she loves inspiring others with her 'scanned and styled' room reveals.</p>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="mt-6 text-center bg-white rounded-lg p-4">
              <p className="text-lg italic text-gray-800">"The AssemblrAI community is like having 500+ design-savvy friends. I share my finds, get styling tips, and discover things I never would have found on my own."</p>
              <p className="text-sm text-gray-600 mt-2">- Diana</p>
            </div>
          </CardContent>
        </Card>

        {/* Subscription Pricing */}
        <Card className="mb-6 sm:mb-8 border-0 shadow-xl bg-white">
          <CardHeader className="text-center">
            <CardTitle className="text-xl sm:text-2xl md:text-3xl text-gray-900 mb-2">The Founder's Launch Offer</CardTitle>
            <CardDescription className="text-base sm:text-lg text-gray-600 mb-4">
              This offer is exclusively for the first 500 people who sign up for an annual subscription. 
              <br />
              <span className="font-bold text-purple-600">Your annual subscription price is locked in for life.</span> 
              <br />
              It will never increase as long as you remain a subscriber.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
              {/* Tier 1 - MOST POPULAR (Enhanced) */}
              <div className="border-4 border-purple-400 rounded-2xl p-6 sm:p-8 pt-12 bg-gradient-to-br from-purple-50 to-purple-100 relative transform md:scale-105 shadow-2xl shadow-purple-200/50 z-10">
                <div className="absolute -top-3 left-1/2 transform -translate-x-1/2 z-20">
                  <span className="bg-gradient-to-r from-purple-600 to-purple-700 text-white px-4 py-2 rounded-full text-xs font-bold shadow-lg whitespace-nowrap">✨ MOST POPULAR ✨</span>
                </div>
                <div className="absolute -top-2 -left-2 -right-2 -bottom-2 bg-gradient-to-r from-purple-400 to-blue-400 rounded-2xl opacity-20 blur-sm"></div>
                <div className="text-center mb-4 sm:mb-6">
                  <h3 className="text-lg sm:text-xl font-bold text-purple-800 mb-2 mt-2">🌟 Perfect for Most Shoppers</h3>
                  <div className="text-2xl sm:text-3xl font-bold text-purple-600 mb-2">$3.99<span className="text-base sm:text-lg text-gray-600">/month</span></div>
                  <p className="text-xs sm:text-sm text-gray-600">($38.30/year - 20% savings)</p>
                </div>
                <div className="space-y-2 sm:space-y-3 mb-4 sm:mb-6">
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="w-5 h-5 text-green-600" />
                    <span className="text-xs sm:text-sm">50 total scans per month</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="w-5 h-5 text-green-600" />
                    <span className="text-xs sm:text-sm">Instant AI recognition</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="w-5 h-5 text-green-600" />
                    <span className="text-xs sm:text-sm">Purchase links to major retailers</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="w-5 h-5 text-green-600" />
                    <span className="text-xs sm:text-sm">Smart alternatives & dupes</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="w-5 h-5 text-green-600" />
                    <span className="text-xs sm:text-sm">Assembly videos included</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="w-5 h-5 text-green-600" />
                    <span className="text-xs sm:text-sm">Exclusive community access</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="w-5 h-5 text-green-600" />
                    <span className="text-xs sm:text-sm">Start scanning immediately</span>
                  </div>
                </div>
                <Button 
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setTierSelectionOpen(true);
                  }}
                  className="w-full bg-yellow-400 hover:bg-yellow-500 text-gray-900 font-bold py-3 px-6 shadow-lg hover:shadow-xl transition-all duration-200 text-base"
                  data-testid="button-subscribe-tier1"
                >
                  Subscribe Tier 1
                </Button>
              </div>

              {/* Tier 2 */}
              <div className="border-2 border-blue-200 rounded-lg p-4 sm:p-6 bg-blue-50">
                <div className="text-center mb-4 sm:mb-6">
                  <h3 className="text-lg sm:text-xl font-bold text-blue-800 mb-2">⚡ Power Shopper</h3>
                  <div className="text-2xl sm:text-3xl font-bold text-blue-600 mb-2">$7.99<span className="text-base sm:text-lg text-gray-600">/month</span></div>
                  <p className="text-xs sm:text-sm text-gray-600">($76.70/year - 20% savings)</p>
                </div>
                <div className="space-y-3 mb-6">
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="w-5 h-5 text-green-600" />
                    <span className="text-sm">100 total scans per month</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="w-5 h-5 text-green-600" />
                    <span className="text-sm">Everything in Tier 1, plus:</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="w-5 h-5 text-green-600" />
                    <span className="text-sm">Enhanced community features</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="w-5 h-5 text-green-600" />
                    <span className="text-sm">Advanced community tools</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="w-5 h-5 text-green-600" />
                    <span className="text-sm">Create inspiration boards</span>
                  </div>
                </div>
                <Button 
                  onClick={() => {
                    setTierSelectionOpen(true);
                  }}
                  className="w-full bg-purple-600 hover:bg-purple-700 text-white font-bold py-3 px-6 shadow-lg hover:shadow-xl transition-all duration-200 text-base"
                  data-testid="button-subscribe-tier2"
                >
                  Subscribe Tier 2
                </Button>
              </div>

              {/* Tier 3 */}
              <div className="border-2 border-green-200 rounded-lg p-6 bg-green-50">
                <div className="text-center mb-6">
                  <h3 className="text-xl font-bold text-green-800 mb-2">💼 Professional Designer</h3>
                  <div className="text-xs text-green-700 mb-3 space-y-1">
                    <p>• Perfect for Interior Designers & Decorators</p>
                    <p>• Perfect for Home Stagers & Realtors</p>
                    <p>• Perfect for Set, Event & Retail Design</p>
                  </div>
                  <div className="text-3xl font-bold text-green-600 mb-2">$15.99<span className="text-lg text-gray-600">/month</span></div>
                  <p className="text-sm text-gray-600">($153.50/year - 20% savings)</p>
                </div>
                <div className="space-y-3 mb-6">
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="w-5 h-5 text-green-600" />
                    <span className="text-sm">Unlimited scans</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="w-5 h-5 text-green-600" />
                    <span className="text-sm">Everything in Tier 2, plus:</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="w-5 h-5 text-green-600" />
                    <span className="text-sm">Professional portfolio tools</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="w-5 h-5 text-green-600" />
                    <span className="text-sm">Client project management</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="w-5 h-5 text-green-600" />
                    <span className="text-sm">Commercial-grade scanning rights</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="w-5 h-5 text-green-600" />
                    <span className="text-sm">Priority professional support</span>
                  </div>
                </div>
                <Button 
                  onClick={() => {
                    setTierSelectionOpen(true);
                  }}
                  className="w-full bg-purple-600 hover:bg-purple-700 text-white font-bold py-3 px-6 shadow-lg hover:shadow-xl transition-all duration-200 text-base"
                  data-testid="button-subscribe-tier3"
                >
                  Subscribe Tier 3
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Final CTA */}
        <Card className="mb-6 sm:mb-8 border-0 shadow-xl bg-gradient-to-r from-purple-600 to-blue-600 text-white">
          <CardContent className="p-4 sm:p-6 md:p-8 text-center">
            <h2 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-bold mb-4 leading-tight">Ready to Shop AND Connect Like Diana?</h2>
            <p className="text-base sm:text-lg md:text-xl mb-4 sm:mb-6 text-blue-100">
              Every café becomes shoppable. Every discovery becomes shareable. Join Diana and hundreds of design enthusiasts who never wonder 'where can I buy that?' and always have someone to share their wins with.
            </p>
            
            <div className="bg-white bg-opacity-20 rounded-lg p-6 mb-6">
              <h3 className="text-2xl font-bold mb-4 text-yellow-300">What You Get Immediately:</h3>
              <div className="grid md:grid-cols-2 gap-4 text-left">
                <div className="flex items-center space-x-2">
                  <CheckCircle className="w-5 h-5 text-green-300" />
                  <span>Instant access to AssemblrAI web app</span>
                </div>
                <div className="flex items-center space-x-2">
                  <CheckCircle className="w-5 h-5 text-green-300" />
                  <span>Full scanning capabilities</span>
                </div>
                <div className="flex items-center space-x-2">
                  <CheckCircle className="w-5 h-5 text-green-300" />
                  <span>Community access right away</span>
                </div>
                <div className="flex items-center space-x-2">
                  <CheckCircle className="w-5 h-5 text-green-300" />
                  <span>Lock in launch pricing (first 500 annual subscribers)</span>
                </div>
              </div>
            </div>

            <div className="space-y-3 sm:space-y-4">
              <Button 
                onClick={() => {
                  setTierSelectionOpen(true);
                }}
                size="lg"
                className="bg-yellow-400 hover:bg-yellow-500 text-gray-900 font-bold px-6 py-4 text-lg shadow-lg hover:shadow-xl transition-all duration-200 w-full sm:w-auto"
                data-testid="button-subscribe-main"
              >
                <Camera className="w-6 h-6 mr-2" />
                <span className="block sm:hidden">SUBSCRIBE</span>
                <span className="hidden sm:block">SUBSCRIBE & START SCANNING</span>
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Tier Selection Modal */}
        <TierSelectionModal 
          open={tierSelectionOpen}
          onOpenChange={setTierSelectionOpen}
          onTierSelect={handleTierSelect}
        />

        {/* Authentication Dialog */}
        <Dialog open={authDialogOpen} onOpenChange={setAuthDialogOpen}>
          <DialogContent className="sm:max-w-4xl max-h-[90vh] overflow-y-auto p-0" aria-describedby="auth-dialog-description">
            <DialogTitle className="sr-only">Account Registration</DialogTitle>
            <div className="p-6">
              <div id="auth-dialog-description" className="sr-only">Create your AssemblrAI account</div>
              {authMode === "login" ? (
                <LoginForm 
                  onSuccess={handleAuthSuccess}
                  onSwitchToRegister={() => setAuthMode("register")}
                  onForgotPassword={() => setAuthMode("forgot-password")}
                />
              ) : authMode === "register" ? (
                <RegisterForm 
                  onSuccess={handleAuthSuccess}
                  onSwitchToLogin={() => setAuthMode("login")}
                />
              ) : (
                <ForgotPasswordForm
                  onBackToLogin={() => setAuthMode("login")}
                />
              )}
            </div>
          </DialogContent>
        </Dialog>

        {/* Guest Access Section */}
        <Card className="mb-8 border-0 shadow-lg bg-gray-50">
          <CardContent className="p-6 text-center">
            <h3 className="text-lg sm:text-xl font-bold text-gray-900 mb-4">Available Now - Start Scanning Immediately</h3>
            <div className="grid sm:grid-cols-2 gap-4 sm:gap-6 mb-6">
              <div>
                <h4 className="font-bold text-gray-800 mb-2">🎯 Get Started Today:</h4>
                <ul className="text-left text-xs sm:text-sm text-gray-700 space-y-1">
                  <li>• Web app ready - works on your phone</li>
                  <li>• Full scanning and community features</li>
                  <li>• Mobile optimized for phone cameras</li>
                  <li>• Subscribe and start scanning in 60 seconds</li>
                </ul>
              </div>
              <div>
                <h4 className="font-bold text-gray-800 mb-2">📱 Coming Soon:</h4>
                <p className="text-xs sm:text-sm text-gray-700">Native iOS and Android apps launching soon for all subscribers</p>
                
                <div className="mt-4">
                  <Button 
                    onClick={() => {
                      // For deployment, navigate to /home to trigger guest mode
                      window.location.href = '/home';
                    }}
                    variant="outline"
                    className="text-gray-600 hover:text-gray-800 text-xs sm:text-sm px-3 py-2"
                    data-testid="button-guest-mode"
                  >
                    <ArrowRight className="w-4 h-4 mr-1" />
                    <span className="block sm:hidden">Guest Mode</span>
                    <span className="hidden sm:block">Try Guest Mode (Limited Features)</span>
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Legal Footer */}
        <div className="mt-8 text-center text-sm text-gray-500 space-y-2 border-t border-gray-100 pt-4">
          {/* Social Media Links */}
          <div className="flex justify-center items-center space-x-6 mb-4">
            <a 
              href="https://www.facebook.com/profile.php?id=61578889063697"
              target="_blank"
              rel="noopener noreferrer"
              className="text-gray-400 hover:text-blue-600 transition-colors duration-200"
              title="Follow AssemblrAI on Facebook"
            >
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
              </svg>
            </a>
            <a 
              href="https://www.instagram.com/assemblr_ai?igsh=aml0dW1hY2FtOW5z"
              target="_blank"
              rel="noopener noreferrer"
              className="text-gray-400 hover:text-pink-500 transition-colors duration-200"
              title="Follow AssemblrAI on Instagram"
            >
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
              </svg>
            </a>
            <a 
              href="https://www.tiktok.com/@assemblrai?_t=ZS-8yyvgzirkzR&_r=1"
              target="_blank"
              rel="noopener noreferrer"
              className="text-gray-400 hover:text-black transition-colors duration-200"
              title="Follow AssemblrAI on TikTok"
            >
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z"/>
              </svg>
            </a>
          </div>
          
          <div className="flex justify-center space-x-4">
            <a href="/terms-of-service" className="hover:text-blue-600 hover:underline">{t('footer.termsOfService')}</a>
            <a href="/privacy-policy" className="hover:text-blue-600 hover:underline">{t('footer.privacyPolicy')}</a>
            <a href="/copyright-policy" className="hover:text-blue-600 hover:underline">{t('footer.copyrightPolicy')}</a>
          </div>
        </div>
      </div>
    </div>
  );
}