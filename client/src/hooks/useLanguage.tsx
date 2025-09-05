import { createContext, useContext, useEffect, useState, ReactNode } from 'react';

type Language = 'en' | 'fr';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

// Complete French Canadian translations for Bill 96 compliance
const translations = {
  en: {
    // Navigation
    'nav.home': 'Home',
    'nav.categories': 'Categories',
    'nav.scan': 'Scan',
    'nav.community': 'Community',
    'nav.profile': 'Profile',
    
    // Legal pages
    'legal.terms': 'Terms of Service',
    'legal.privacy': 'Privacy Policy',
    'legal.copyright': 'Copyright Policy',
    'legal.backToHome': 'Back to Home',
    
    // Common buttons
    'button.continue': 'Continue',
    'button.cancel': 'Cancel',
    'button.save': 'Save',
    'button.delete': 'Delete',
    'button.edit': 'Edit',
    'button.submit': 'Submit',
    'button.login': 'Login',
    'button.logout': 'Logout',
    'button.signup': 'Sign Up',
    'button.getStarted': 'Get Started',
    'button.tryAgain': 'Try Again',
    'button.close': 'Close',
    'button.viewAll': 'View All',
    
    // App branding
    'app.name': 'AssemblrAI',
    'app.tagline': 'Scan. Shop. Build.',
    'app.description': 'AI-powered assembly video tutorials',
    'app.welcome': 'Welcome to AssemblrAI',
    'app.subtitle': 'Your AI-powered assembly assistant',
    
    // Authentication
    'auth.login': 'Login to AssemblrAI',
    'auth.signup': 'Create Account',
    'auth.email': 'Email',
    'auth.password': 'Password',
    'auth.firstName': 'First Name',
    'auth.lastName': 'Last Name',
    'auth.forgotPassword': 'Forgot Password?',
    'auth.resetPassword': 'Reset Password',
    'auth.rememberMe': 'Remember me',
    'auth.alreadyHaveAccount': 'Already have an account?',
    'auth.dontHaveAccount': 'Don\'t have an account?',
    'auth.loginWith': 'Login with',
    'auth.orContinueWith': 'Or continue with',
    
    // Home page
    'home.featuredProducts': 'Featured Products',
    'home.recentReviews': 'Recent Reviews',
    'home.browseByRoom': 'Browse by Room', 
    'home.popularInstructions': 'Community & AssemblrAI Videos',
    'home.recentlyScanned': 'Recently Scanned',
    'home.popularCategories': 'Popular Categories',
    'home.quickActions': 'Quick Actions',
    'home.scanProduct': 'Scan Product',
    'home.browseCategories': 'Browse Categories',
    'home.viewHistory': 'View History',
    'home.whatsHot': 'What\'s Hot',
    'home.trending': '2025 Trending Furniture',
    'home.discoverTrending': 'Discover trending furniture and design insights powered by AI',
    'home.aiPowered': 'AI-Powered',
    'home.scanQr': 'Scan QR',
    'home.quickAccess': 'Quick access',
    'home.scan': 'Scan',
    'home.aiScan': 'AI Scan',
    'home.smartScanning': 'Smart scanning',
    'home.share': 'Share',
    'home.uploadVideo': 'Upload video',
    'home.premiumContentComingSoon': 'Premium Content Coming Soon',
    'home.comingSoon': 'Coming Soon',
    'home.premiumDescription': 'This section will showcase curated product highlights and sponsored content from future retail collaborations.',
    
    // Scanner
    'scanner.title': 'AI Product Scanner',
    'scanner.subtitle': 'Point your camera at any product',
    'scanner.scanning': 'Scanning...',
    'scanner.analyzing': 'Analyzing product...',
    'scanner.tryAgain': 'Try scanning again',
    'scanner.uploadImage': 'Upload Image',
    'scanner.takePhoto': 'Take Photo',
    'scanner.permissions': 'Camera permissions required',
    'scanner.noCamera': 'Camera not available',
    
    // Products
    'product.details': 'Product Details',
    'product.description': 'Description',
    'product.specifications': 'Specifications',
    'product.reviews': 'Reviews',
    'product.assembly': 'Assembly Video',
    'product.purchaseLinks': 'Where to Buy',
    'product.difficulty': 'Difficulty Level',
    'product.timeRequired': 'Assembly Time',
    'product.tools': 'Tools Required',
    'product.addReview': 'Add Review',
    
    // Video Player
    'video.comingSoon': 'Coming Soon',
    'video.comingSoonMessage': 'AssemblrAI and community assembly videos coming soon!',
    'video.exampleNote': 'These are just examples. Check the product page or manufacturer website for current assembly instructions.',
    
    // Categories
    'category.furniture': 'Furniture',
    'category.electronics': 'Electronics',
    'category.appliances': 'Appliances',
    'category.homeDecor': 'Home Decor',
    'category.outdoor': 'Outdoor',
    'category.tools': 'Tools',
    'category.storage': 'Storage',
    'category.lighting': 'Lighting',
    
    // Reviews
    'review.rating': 'Rating',
    'review.difficulty': 'Difficulty',
    'review.helpful': 'Helpful',
    'review.writeReview': 'Write a Review',
    'review.yourRating': 'Your Rating',
    'review.yourReview': 'Your Review',
    'review.optional': 'Optional',
    
    // Subscription
    'subscription.tier1': 'Starter Plan',
    'subscription.tier2': 'Professional Plan', 
    'subscription.tier3': 'Enterprise Plan',
    'subscription.monthly': 'Monthly',
    'subscription.annual': 'Annual',
    'subscription.save20': 'Save 20%',
    'subscription.freeTrial': 'Free Trial',
    'subscription.upgrade': 'Upgrade Plan',
    'subscription.current': 'Current Plan',
    'subscription.scansRemaining': 'scans remaining',
    'subscription.unlimited': 'Unlimited scans',
    
    // Profile
    'profile.myAccount': 'My Account',
    'profile.scanHistory': 'Scan History',
    'profile.myReviews': 'My Reviews',
    'profile.settings': 'Settings',
    'profile.language': 'Language',
    'profile.notifications': 'Push Notifications',
    'profile.privacy': 'Privacy',
    'profile.subscription': 'Subscription',
    'profile.appearance': 'Appearance',
    'profile.theme': 'Theme',
    'profile.light': 'Light',
    'profile.dark': 'Dark', 
    'profile.system': 'System',
    'profile.appPreferences': 'App Preferences',
    'profile.soundEffects': 'Sound Effects',
    'profile.autoScan': 'Auto-Focus Scanning',
    'profile.highQuality': 'High Quality Images',
    'profile.account': 'Account',
    'profile.about': 'About',
    'profile.notificationDesc': 'Get alerts for scan results and updates',
    'profile.soundDesc': 'Audio feedback for actions and scans',
    'profile.autoScanDesc': 'Automatically scan when object is detected',
    'profile.highQualityDesc': 'Better image quality, uses more data',
    'profile.superAdminPortal': 'Super Admin Portal',
    'profile.aiScanAnalytics': 'AI Scan Analytics',
    'profile.manufacturerPortal': 'Business Portal',
    'profile.helpSupport': 'Help & Support',
    'profile.signOut': 'Sign Out',
    
    // Bill 96 compliance notice
    'bill96.notice': 'This app complies with Quebec\'s French Language Charter (Bill 96)',
    'bill96.switchToFrench': 'Passer au français',
    
    // Landing page
    'landing.withAssemblrAI': 'with AssemblrAI',
    'landing.aboutTitle': 'About AssemblrAI',
    'landing.aboutDescription1': 'AssemblrAI is an innovative mobile app that uses advanced AI scanning through your phone\'s camera to identify household goods. Whether it\'s furniture, appliances, or fixtures, the app can recognize the item, provide links to where you can purchase it, and most importantly, provide step-by-step video instructions for assembly or installation.',
    'landing.aboutDescription2': 'It\'s designed for anyone looking to simplify home decorating, renovations, or just needs a hand building new furniture, embodying the slogan: "Scan. Shop. Build."',
    'landing.perfectFor': 'Perfect For:',
    'landing.homeBuilders.title': 'Home Builders & Renovators:',
    'landing.homeBuilders.description': 'Scan furniture at showrooms, get purchase links and assembly videos',
    'landing.productDiscovery.title': 'Product Discovery:',
    'landing.productDiscovery.description': 'Love something at a friend\'s house? Scan it, buy the same piece, build it yourself',
    'landing.designers.title': 'Designers & House Flippers:',
    'landing.designers.description': 'Instantly identify and source any furniture, appliance, or even fixtures',
    'landing.diyEnthusiasts.title': 'DIY Enthusiasts:',
    'landing.diyEnthusiasts.description': 'Skip confusing paper instructions with clear video tutorials',
    'landing.howItWorks': 'How It Works',
    'landing.scan.title': '1. Scan',
    'landing.scan.description': 'Take a photo of any furniture or home product',
    'landing.shop.title': '2. Shop',
    'landing.shop.description': 'Get purchase links from major retailers',
    'landing.build.title': '3. Build',
    'landing.build.description': 'Follow step-by-step video assembly guides',
    'landing.getStarted': 'Get Started',
    'landing.aiPoweredDiscovery': 'AI-Powered Product Discovery',
    'landing.scenario1.title': '"I love that coffee table!"',
    'landing.scenario1.description': 'Scan it → Find where to buy → Get assembly videos → Build it at home',
    'landing.scenario2.title': 'House flipping made easy',
    'landing.scenario2.description': 'Scan furniture at staged homes → Source identical pieces → DIY assembly to save costs',
    'landing.scenario3.title': '"These paper instructions are impossible!"',
    'landing.scenario3.description': 'Scan any product → Skip confusing diagrams → Watch clear video instructions instead',
    'landing.chooseMethod': 'Choose your preferred access method',
    'landing.signInEmail': 'Sign In or Create Account',
    'landing.signInReplit': 'Sign In with Replit',
    'landing.continueGuest': 'Continue as Guest',
    'landing.guest': 'Guest:',
    'landing.account': 'Account:',
    'landing.browseVideos': 'Browse Videos',
    'landing.qrScanner': 'QR Code Scanner',
    'landing.viewReviews': 'View Reviews',
    'landing.aiProductScanner': 'AI Product Scanner',
    'landing.uploadShare': 'Upload & Share Videos',
    'landing.writeReviews': 'Write Reviews',
    
    // Footer and Beta information
    'footer.betaPhase': 'AssemblrAI is currently in Beta Phase',
    'footer.betaMessage': 'We\'re actively improving features and functionality. Thank you for your patience!',
    'footer.termsOfService': 'Terms of Service',
    'footer.privacyPolicy': 'Privacy Policy',
    'footer.copyrightPolicy': 'Copyright Policy',
    
    // Scanner interface
    'scanner.uploadPhoto': 'Upload Photo',
    'scanner.scanWithCamera': 'Scan with Camera',
    'scanner.capturing': 'Capturing...',
    'scanner.processing': 'Processing image for AI scanning...',
    'scanner.results': 'Scan Results',
    'scanner.confidence': 'Confidence',
    'scanner.feedback': 'Was this scan accurate?',
    'scanner.correct': 'Correct',
    'scanner.incorrect': 'Incorrect',
    'scanner.provideFeedback': 'Provide Feedback',
    'scanner.helpImprove': 'Help improve our AI',
    'scanner.correction': 'Correction',
    'scanner.brand': 'Brand',
    'scanner.model': 'Model',
    'scanner.category': 'Category',
    'scanner.description': 'Description',
    'scanner.submitCorrection': 'Submit Correction',
    'scanner.thankYou': 'Thank you for your feedback!',
    'scanner.close': 'Close Scanner',
    
    // Categories
    'categories.title': 'Browse Categories',
    'categories.kitchen': 'Kitchen',
    'categories.livingRoom': 'Living Room',
    'categories.bedroom': 'Bedroom', 
    'categories.bathroom': 'Bathroom',
    'categories.office': 'Office',
    'categories.nursery': 'Nursery',
    'categories.garage': 'Garage',
    'categories.patio': 'Patio',
    'categories.miscellaneous': 'Miscellaneous',
    'categories.backToHome': 'Back to Home',
    'categories.backToCategories': 'Back to Categories',
    'categories.viewAssembly': 'View Assembly Video',
    'categories.noProducts': 'No products found in this category',
    
    // Additional authentication fields
    'auth.confirmPassword': 'Confirm Password',
    'auth.signInWithReplit': 'Sign In with Replit',
    'auth.welcomeBack': 'Welcome Back',
    'auth.createAccount': 'Create Your Account',
    'auth.signInFailed': 'Sign in failed',
    'auth.invalidCredentials': 'Invalid email or password. Please try again.',
    'auth.createOne': 'Create one',
    'auth.signInHere': 'Sign in here',
    'auth.signingIn': 'Signing in...',
    'auth.signInDescription': 'Sign in to your AssemblrAI account to access app features',
    'auth.enterEmail': 'Enter your email address and we\'ll send you a link to reset your password.',
    'auth.sendResetLink': 'Send Reset Link',
    'auth.checkEmail': 'Check Your Email',
    'auth.resetLinkSent': 'If an account with that email exists, we\'ve sent you a password reset link.',
    'auth.backToSignIn': 'Back to Sign In',
    'auth.emailRequired': 'Please enter your email address.',
    'auth.resetLinkSentTitle': 'Reset link sent',
    
    // QR Code features
    'qr.scanner': 'QR Scanner',
    'qr.scanning': 'Scanning...',
    'qr.scanQR': 'Scan QR Code',
    'qr.qrScanned': 'QR Code Scanned!',
    'qr.qrFound': 'QR Code Found!',
    'qr.useCamera': 'Use camera to scan QR code',
    'qr.manager': 'QR Code Manager',
    'qr.generate': 'Generate QR Code',
    'qr.download': 'Download',
    'qr.copy': 'Copy Text',
    'qr.customText': 'Custom Text',
    'qr.enterText': 'Enter text for QR code',
    'qr.generateCustom': 'Generate Custom QR',
    'qr.generateProduct': 'Generate Product QR Code',
    'qr.generated': 'QR Code Generated',
    'qr.generationFailed': 'Generation Failed',
    'qr.downloadFailed': 'Download Failed',
    'qr.copied': 'Text copied to clipboard',
    'qr.copyFailed': 'Failed to copy text',
    
    // Camera permissions
    'camera.error': 'Camera Error',
    'camera.permissionDenied': 'Could not access camera. Please check permissions.',
    'camera.captureError': 'Could not capture image. Please try again.',
    'camera.photoCaptured': 'Photo captured!',
    
    // Error messages
    'error.generic': 'Something went wrong. Please try again.',
    'error.network': 'Network error. Check your connection.',
    'error.upload': 'Failed to upload image.',
    'error.scan': 'Scanning failed. Please try again.',
    'error.login': 'Login failed. Check your credentials.',
    'error.signup': 'Account creation failed.',
    'error.required': 'This field is required',
    'error.emailInvalid': 'Please enter a valid email address',
    'error.passwordTooShort': 'Password must be at least 8 characters',
    
    // VILS (Visual Intelligence & Logistics System)
    'vils.title': 'VILS: Coming Soon',
    'vils.subtitle': 'Visual Intelligence & Logistics System',
    'vils.description': 'Preview the future of AssemblrAI - Visual Intelligence & Logistics System will revolutionize how businesses operate through mobile-AI PC integration',
    'vils.upcomingFeature': 'Upcoming Feature',
    'vils.mechanicExample': 'Auto Mechanic Real-World Example',
    'vils.mechanicDescription': 'Preview: Mechanic scans part → AI PC checks inventory → Sources from suppliers → Informs mechanic & manager in seconds',
    'vils.inventoryManagement': 'Smart Inventory Management',
    'vils.inventoryDescription': 'AI PCs continuously monitor stock levels and trigger automatic reorders across all locations',
    'vils.multiLocation': 'Multi-Location Coordination',
    'vils.multiLocationDescription': 'VILS connects all business locations for optimal supply chain efficiency and cost reduction',
    'vils.step1Mechanic': 'Mechanic scans replacement part',
    'vils.step2Mechanic': 'AI PC identifies & checks local stock',
    'vils.step3Mechanic': 'Sources from multiple suppliers if needed',
    'vils.step4Mechanic': 'Notifies mechanic & manager instantly',
    'vils.step1Inventory': 'Monitor inventory in real-time',
    'vils.step2Inventory': 'Generate low stock alerts',
    'vils.step3Inventory': 'Trigger automatic sourcing',
    'vils.step4Inventory': 'Process supply orders instantly',
    'vils.step1Logistics': 'Connect multiple AI PC locations',
    'vils.step2Logistics': 'Make intelligent routing decisions',
    'vils.step3Logistics': 'Optimize delivery routes & costs',
    'vils.step4Logistics': 'Provide real-time status updates',
    'vils.howItWorks': 'How VILS Works',
    'vils.mobileEyes': 'Mobile as Eyes',
    'vils.aiPcBrain': 'AI PC as Brain',
    'vils.instantResults': 'Instant Results',
    'vils.mobileEyesDesc': 'Smartphones scan & capture product data',
    'vils.aiPcBrainDesc': 'AI PCs process, analyze & coordinate logistics',
    'vils.instantResultsDesc': 'Real-time decisions improve efficiency',
    'vils.keyFeatures': 'Key Features',
    'vils.realTimeInventory': 'Real-time inventory tracking',
    'vils.automaticSourcing': 'Automatic product sourcing',
    'vils.multiLocationSync': 'Multi-location synchronization',
    'vils.aiPoweredDecisions': 'AI-powered business decisions',
    'vils.businessBenefits': 'Business Benefits',
    'vils.reducedDowntime': 'Reduced downtime & delays',
    'vils.improvedEfficiency': 'Improved operational efficiency',
    'vils.costOptimization': 'Cost optimization through smart sourcing',
    'vils.dataInsights': 'Data-driven business insights',
    'vils.autoShopExample': 'Auto Shop Example',
    'vils.secondsNotMinutes': 'Seconds Not Minutes',
    'vils.secondsNotMinutesDesc': 'Complete workflow from scan to decision in seconds',
    'vils.mobileEyesAiBrain': 'Mobile Eyes, AI Brain',
    'vils.mobileEyesAiBrainDesc': 'Phone as scanner, AI PC as intelligent processor',
    'vils.businessEfficiency': 'Business Efficiency',
    'vils.businessEfficiencyDesc': 'Managers and staff informed simultaneously',
    'vils.earlyAccessPreview': 'Early Access Preview',
    'vils.beta': 'Beta',
    'vils.earlyAccessDesc': 'Get early access to the VILS dashboard development preview',
    'vils.previewDashboard': 'Preview VILS Dashboard',
    'vils.nextEvolution': 'The Next Evolution of AssemblrAI',
    'vils.nextEvolutionDesc': 'VILS is in active development and will soon transform how businesses operate by making mobile devices the eyes and AI PCs the brain of your operation. From auto shops to furniture stores, manufacturing to retail - any business will achieve instant product identification, real-time inventory management, and intelligent supply chain coordination. The future of business efficiency is coming soon.',

    // QR Scanner
    'qrScanner.title': 'Scan QR Code',
    'qrScanner.description': 'Point your camera at a QR code to scan it automatically',
    'qrScanner.tryAgain': 'Try Camera Again',
    'qrScanner.testCode': 'Test with QR Code',
    'qrScanner.manualSearch': 'Search manually instead',
    'qrScanner.cantFind': 'Can\'t find QR code?',
    
    // Retailer Browser
    'retailer.browseRetailers': 'Browse Retailers',
    'retailer.searchExplore': 'Search and explore furniture from major retailers',
    'retailer.independentNote': 'Note: These are independent retailers. Official partnerships coming soon.',
    'retailer.searchCatalog': 'Search',
    'retailer.forProducts': 'catalog for products',
    'retailer.independentRetailer': 'Independent retailer',
    'retailer.visitStore': 'Visit Store',
    
    // AI Scanner
    'aiScanner.title': 'AI Product Scanner',
    'aiScanner.description': 'Take a photo of furniture, appliances, home products, or QR codes to find assembly videos and purchase options',
    'aiScanner.forBestResults': 'For Best Results:',
    'aiScanner.goodLighting': 'Good lighting - Use natural light or bright indoor lighting',
    'aiScanner.holdSteady': 'Hold steady - Keep camera stable to avoid blurry images',
    'aiScanner.fillFrame': 'Fill the frame - Make sure the item takes up most of the photo',
    'aiScanner.productTags': 'Product tags/stickers - Look under seats, on the back, or bottom',
    'aiScanner.brandLogos': 'Brand logos - Check for any visible brand markings',
    'aiScanner.chooseImage': 'Choose Image',
    'aiScanner.takePhoto': 'Take Photo',
    
    // Business Portal
    'business.title': 'Business Portal',
    'business.description': 'Share assembly videos and explore products from our partner retailers',
    'business.upload': 'Upload',
    'business.browse': 'Browse',
    'business.productName': 'Product Name',
    'business.brand': 'Brand',
    'business.roomCategory': 'Room Category',
    'business.selectCategory': 'Select category',
    'business.assemblyVideo': 'Assembly Video',
    'business.youtubeUrl': 'YouTube URL',
    'business.uploadFile': 'Upload File',
    'business.shareVideo': 'Share Video',
  },
  fr: {
    // Navigation  
    'nav.home': 'Accueil',
    'nav.categories': 'Cat.',
    'nav.scan': 'Scanner',
    'nav.community': 'Comm.',
    'nav.profile': 'Profil',
    
    // Legal pages
    'legal.terms': 'Conditions d\'utilisation',
    'legal.privacy': 'Politique de confidentialité',
    'legal.copyright': 'Politique de droits d\'auteur',
    'legal.backToHome': 'Retour à l\'accueil',
    
    // Common buttons
    'button.continue': 'Continuer',
    'button.cancel': 'Annuler',
    'button.save': 'Sauvegarder',
    'button.delete': 'Supprimer',
    'button.edit': 'Modifier',
    'button.submit': 'Soumettre',
    'button.login': 'Connexion',
    'button.logout': 'Déconnexion',
    'button.signup': 'S\'inscrire',
    'button.getStarted': 'Commencer',
    'button.tryAgain': 'Réessayer',
    'button.close': 'Fermer',
    'button.viewAll': 'Voir tout',
    
    // App branding
    'app.name': 'AssemblrAI',
    'app.tagline': 'Scanner. Acheter. Construire.',
    'app.description': 'Tutoriels vidéo d\'assemblage alimentés par l\'IA',
    'app.welcome': 'Bienvenue sur AssemblrAI',
    'app.subtitle': 'Votre assistant d\'assemblage alimenté par l\'IA',
    

    
    // Home page
    'home.featuredProducts': 'Produits en vedette',
    'home.recentReviews': 'Avis récents',
    'home.browseByRoom': 'Parcourir par pièce',
    'home.popularInstructions': 'Vidéos communauté et AssemblrAI',
    'home.recentlyScanned': 'Récemment scannés',
    'home.popularCategories': 'Catégories populaires',
    'home.quickActions': 'Actions rapides',
    'home.scanProduct': 'Scanner un produit',
    'home.browseCategories': 'Parcourir les catégories',
    'home.viewHistory': 'Voir l\'historique',
    'home.whatsHot': 'Tendances',
    'home.trending': 'Mobilier tendance 2025',
    'home.discoverTrending': 'Découvrez les tendances en mobilier et design alimentées par l\'IA',
    'home.aiPowered': 'Alimenté par l\'IA',
    'home.scanQr': 'Scanner QR',
    'home.quickAccess': 'Accès rapide',
    'home.scan': 'Scanner',
    'home.aiScan': 'Scan IA',
    'home.smartScanning': 'Scan intelligent',
    'home.share': 'Partager',
    'home.uploadVideo': 'Vidéo',
    'home.premiumContentComingSoon': 'Contenu premium bientôt disponible',
    'home.comingSoon': 'Bientôt disponible',
    'home.premiumDescription': 'Cette section présentera des produits sélectionnés et du contenu sponsorisé de futures collaborations commerciales.',
    
    // Scanner
    'scanner.title': 'Scanner de produits IA',
    'scanner.subtitle': 'Pointez votre caméra vers n\'importe quel produit',
    'scanner.scanning': 'Numérisation en cours...',
    'scanner.analyzing': 'Analyse du produit...',
    'scanner.tryAgain': 'Réessayer le scan',
    'scanner.uploadImage': 'Télécharger une image',
    'scanner.takePhoto': 'Prendre une photo',
    'scanner.permissions': 'Permissions de caméra requises',
    'scanner.noCamera': 'Caméra non disponible',
    
    // Products
    'product.details': 'Détails du produit',
    'product.description': 'Description',
    'product.specifications': 'Spécifications',
    'product.reviews': 'Avis',
    'product.assembly': 'Vidéo d\'assemblage',
    'product.purchaseLinks': 'Où acheter',
    'product.difficulty': 'Niveau de difficulté',
    'product.timeRequired': 'Temps d\'assemblage',
    'product.tools': 'Outils requis',
    'product.addReview': 'Ajouter un avis',
    
    // Video Player
    'video.comingSoon': 'Bientôt disponible',
    'video.comingSoonMessage': 'Vidéos d\'assemblage AssemblrAI et communauté bientôt disponibles!',
    'video.exampleNote': 'Ces exemples sont temporaires. Consultez la page produit ou le site du fabricant pour les instructions d\'assemblage actuelles.',
    
    // Categories
    'category.furniture': 'Mobilier',
    'category.electronics': 'Électronique',
    'category.appliances': 'Électroménagers',
    'category.homeDecor': 'Décoration',
    'category.outdoor': 'Extérieur',
    'category.tools': 'Outils',
    'category.storage': 'Rangement',
    'category.lighting': 'Éclairage',
    
    // Reviews
    'review.rating': 'Évaluation',
    'review.difficulty': 'Difficulté',
    'review.helpful': 'Utile',
    'review.writeReview': 'Écrire un avis',
    'review.yourRating': 'Votre évaluation',
    'review.yourReview': 'Votre avis',
    'review.optional': 'Facultatif',
    
    // Subscription
    'subscription.tier1': 'Plan de démarrage',
    'subscription.tier2': 'Plan professionnel',
    'subscription.tier3': 'Plan entreprise',
    'subscription.monthly': 'Mensuel',
    'subscription.annual': 'Annuel',
    'subscription.save20': 'Économisez 20%',
    'subscription.freeTrial': 'Essai gratuit',
    'subscription.upgrade': 'Améliorer le plan',
    'subscription.current': 'Plan actuel',
    'subscription.scansRemaining': 'scans restants',
    'subscription.unlimited': 'Scans illimités',
    
    // Profile
    'profile.myAccount': 'Mon compte',
    'profile.scanHistory': 'Historique des scans',
    'profile.myReviews': 'Mes avis',
    'profile.settings': 'Paramètres',
    'profile.language': 'Langue',
    'profile.notifications': 'Notifications push',
    'profile.privacy': 'Confidentialité',
    'profile.subscription': 'Abonnement',
    'profile.appearance': 'Apparence',
    'profile.theme': 'Thème',
    'profile.light': 'Clair',
    'profile.dark': 'Sombre',
    'profile.system': 'Système',
    'profile.appPreferences': 'Préférences de l\'application',
    'profile.soundEffects': 'Effets sonores',
    'profile.autoScan': 'Scan auto-focus',
    'profile.highQuality': 'Images haute qualité',
    'profile.account': 'Compte',
    'profile.about': 'À propos',
    'profile.notificationDesc': 'Recevoir des alertes pour les résultats de scan et mises à jour',
    'profile.soundDesc': 'Retour audio pour les actions et scans',
    'profile.autoScanDesc': 'Scanner automatiquement lorsqu\'un objet est détecté',
    'profile.highQualityDesc': 'Meilleure qualité d\'image, utilise plus de données',
    'profile.superAdminPortal': 'Portail super administrateur',
    'profile.aiScanAnalytics': 'Analyses de scan IA',
    'profile.manufacturerPortal': 'Portail d\'affaires',
    'profile.helpSupport': 'Aide et support',
    'profile.signOut': 'Déconnexion',
    
    // VILS (Visual Intelligence & Logistics System) 
    'vils.title': 'VILS : Bientôt disponible',
    'vils.subtitle': 'Système d\'intelligence visuelle et logistique',
    'vils.description': 'Aperçu de l\'avenir d\'AssemblrAI - Le système d\'intelligence visuelle et logistique révolutionnera le fonctionnement des entreprises grâce à l\'intégration mobile-PC IA',
    'vils.upcomingFeature': 'Fonctionnalité à venir',
    'vils.mechanicExample': 'Exemple concret : mécanicien automobile',
    'vils.mechanicDescription': 'Aperçu : Mécanicien scanne pièce → PC IA vérifie inventaire → Recherche fournisseurs → Informe mécanicien et gestionnaire en secondes',
    'vils.inventoryManagement': 'Gestion d\'inventaire intelligente',
    'vils.inventoryDescription': 'Les PC IA surveillent continuellement les niveaux de stock et déclenchent des commandes automatiques dans tous les emplacements',
    'vils.multiLocation': 'Coordination multi-emplacements',
    'vils.multiLocationDescription': 'VILS connecte tous les emplacements d\'entreprise pour une efficacité optimale de la chaîne d\'approvisionnement et une réduction des coûts',
    'vils.step1Mechanic': 'Mécanicien scanne pièce de rechange',
    'vils.step2Mechanic': 'PC IA identifie et vérifie stock local',
    'vils.step3Mechanic': 'Recherche chez plusieurs fournisseurs si nécessaire',
    'vils.step4Mechanic': 'Notifie mécanicien et gestionnaire instantanément',
    'vils.step1Inventory': 'Surveillance inventaire en temps réel',
    'vils.step2Inventory': 'Génération alertes stock faible',
    'vils.step3Inventory': 'Déclenchement sourcing automatique',
    'vils.step4Inventory': 'Traitement commandes fournisseurs instantané',
    'vils.step1Logistics': 'Connexion emplacements PC IA multiples',
    'vils.step2Logistics': 'Prise décisions routage intelligentes',
    'vils.step3Logistics': 'Optimisation routes livraison et coûts',
    'vils.step4Logistics': 'Mise à jour statut temps réel',
    'vils.howItWorks': 'Fonctionnement VILS',
    'vils.mobileEyes': 'Mobile comme yeux',
    'vils.aiPcBrain': 'PC IA comme cerveau',
    'vils.instantResults': 'Résultats instantanés',
    'vils.mobileEyesDesc': 'Smartphones scannent et capturent données produit',
    'vils.aiPcBrainDesc': 'PC IA traitent, analysent et coordonnent logistique',
    'vils.instantResultsDesc': 'Décisions temps réel améliorent efficacité',
    'vils.keyFeatures': 'Caractéristiques clés',
    'vils.realTimeInventory': 'Suivi inventaire temps réel',
    'vils.automaticSourcing': 'Sourcing produits automatique',
    'vils.multiLocationSync': 'Synchronisation multi-emplacements',
    'vils.aiPoweredDecisions': 'Décisions d\'affaires alimentées par IA',
    'vils.businessBenefits': 'Avantages commerciaux',
    'vils.reducedDowntime': 'Réduction temps d\'arrêt et retards',
    'vils.improvedEfficiency': 'Amélioration efficacité opérationnelle',
    'vils.costOptimization': 'Optimisation coûts par sourcing intelligent',
    'vils.dataInsights': 'Aperçus d\'affaires basés sur données',
    'vils.autoShopExample': 'Exemple garage auto',
    'vils.secondsNotMinutes': 'Secondes pas minutes',
    'vils.secondsNotMinutesDesc': 'Flux de travail complet du scan à la décision en secondes',
    'vils.mobileEyesAiBrain': 'Mobile yeux, IA cerveau',
    'vils.mobileEyesAiBrainDesc': 'Téléphone comme scanner, PC IA comme processeur intelligent',
    'vils.businessEfficiency': 'Efficacité commerciale',
    'vils.businessEfficiencyDesc': 'Gestionnaires et personnel informés simultanément',
    'vils.earlyAccessPreview': 'Aperçu accès anticipé',
    'vils.beta': 'Bêta',
    'vils.earlyAccessDesc': 'Obtenez un accès anticipé à l\'aperçu de développement du tableau de bord VILS',
    'vils.previewDashboard': 'Aperçu tableau de bord VILS',
    'vils.nextEvolution': 'La prochaine évolution d\'AssemblrAI',
    'vils.nextEvolutionDesc': 'VILS est en développement actif et transformera bientôt le fonctionnement des entreprises en faisant des appareils mobiles les yeux et des PC IA le cerveau de votre opération. Des garages aux magasins de meubles, de la fabrication au commerce de détail - toute entreprise obtiendra une identification instantanée des produits, une gestion d\'inventaire en temps réel et une coordination intelligente de la chaîne d\'approvisionnement. L\'avenir de l\'efficacité commerciale arrive bientôt.',

    // QR Scanner
    'qrScanner.title': 'Scanner code QR',
    'qrScanner.description': 'Pointez votre caméra vers un code QR pour le scanner automatiquement',
    'qrScanner.tryAgain': 'Réessayer la caméra',
    'qrScanner.testCode': 'Tester avec code QR',
    'qrScanner.manualSearch': 'Rechercher manuellement',
    'qrScanner.cantFind': 'Code QR introuvable ?',
    
    // Retailer Browser
    'retailer.browseRetailers': 'Parcourir les détaillants',
    'retailer.searchExplore': 'Rechercher et explorer les meubles des grands détaillants',
    'retailer.independentNote': 'Note : Ce sont des détaillants indépendants. Partenariats officiels à venir.',
    'retailer.searchCatalog': 'Rechercher dans le catalogue',
    'retailer.forProducts': 'des produits',
    'retailer.independentRetailer': 'Détaillant indépendant',
    'retailer.visitStore': 'Visiter le magasin',
    
    // AI Scanner
    'aiScanner.title': 'Scanner de produits IA',
    'aiScanner.description': 'Prenez une photo de meubles, électroménagers, produits domestiques ou codes QR pour trouver des vidéos d\'assemblage et options d\'achat',
    'aiScanner.forBestResults': 'Pour de meilleurs résultats :',
    'aiScanner.goodLighting': 'Bon éclairage - Utilisez la lumière naturelle ou un éclairage intérieur vif',
    'aiScanner.holdSteady': 'Tenez fermement - Gardez l\'appareil photo stable pour éviter les images floues',
    'aiScanner.fillFrame': 'Remplir le cadre - Assurez-vous que l\'objet occupe la majeure partie de la photo',
    'aiScanner.productTags': 'Étiquettes produit/autocollants - Regardez sous les sièges, à l\'arrière ou en dessous',
    'aiScanner.brandLogos': 'Logos de marque - Vérifiez les marques visibles',
    'aiScanner.chooseImage': 'Choisir image',
    'aiScanner.takePhoto': 'Prendre photo',
    
    // Business Portal
    'business.title': 'Portail entreprise',
    'business.description': 'Partagez des vidéos d\'assemblage et explorez les produits de nos partenaires détaillants',
    'business.upload': 'Télécharger',
    'business.browse': 'Parcourir',
    'business.productName': 'Nom du produit',
    'business.brand': 'Marque',
    'business.roomCategory': 'Catégorie de pièce',
    'business.selectCategory': 'Sélectionner catégorie',
    'business.assemblyVideo': 'Vidéo d\'assemblage',
    'business.youtubeUrl': 'URL YouTube',
    'business.uploadFile': 'Télécharger fichier',
    'business.shareVideo': 'Partager vidéo',
    
    // Bill 96 compliance notice
    'bill96.notice': 'Cette application respecte la Charte de la langue française du Québec (Loi 96)',
    'bill96.switchToFrench': 'Switch to English',
    
    // Landing page
    'landing.withAssemblrAI': 'avec AssemblrAI',
    'landing.aboutTitle': 'À propos d\'AssemblrAI',
    'landing.aboutDescription1': 'AssemblrAI est une application mobile innovante qui utilise la numérisation IA avancée par l\'appareil photo de votre téléphone pour identifier les articles ménagers. Qu\'il s\'agisse de meubles, d\'électroménagers ou d\'accessoires, l\'application peut reconnaître l\'article, fournir des liens d\'achat et surtout, offrir des instructions vidéo étape par étape pour l\'assemblage ou l\'installation.',
    'landing.aboutDescription2': 'Elle est conçue pour quiconque cherche à simplifier la décoration intérieure, les rénovations, ou a simplement besoin d\'aide pour assembler de nouveaux meubles, incarnant le slogan : "Scanner. Acheter. Construire."',
    'landing.perfectFor': 'Parfait pour :',
    'landing.homeBuilders.title': 'Constructeurs et rénovateurs :',
    'landing.homeBuilders.description': 'Scannez les meubles en magasin, obtenez des liens d\'achat et des vidéos d\'assemblage',
    'landing.productDiscovery.title': 'Découverte de produits :',
    'landing.productDiscovery.description': 'Vous aimez quelque chose chez un ami ? Scannez-le, achetez le même article, assemblez-le vous-même',
    'landing.designers.title': 'Designers et rénovateurs :',
    'landing.designers.description': 'Identifiez et sourcez instantanément tout meuble, électroménager ou accessoire',
    'landing.diyEnthusiasts.title': 'Passionnés de bricolage :',
    'landing.diyEnthusiasts.description': 'Évitez les instructions papier confuses avec des tutoriels vidéo clairs',
    'landing.howItWorks': 'Comment ça marche',
    'landing.scan.title': '1. Scanner',
    'landing.scan.description': 'Prenez une photo de n\'importe quel meuble ou produit domestique',
    'landing.shop.title': '2. Acheter',
    'landing.shop.description': 'Obtenez des liens d\'achat des grands détaillants',
    'landing.build.title': '3. Construire',
    'landing.build.description': 'Suivez les guides vidéo d\'assemblage étape par étape',
    'landing.getStarted': 'Commencer',
    'landing.aiPoweredDiscovery': 'Découverte de produits alimentée par l\'IA',
    'landing.scenario1.title': '"J\'adore cette table basse!"',
    'landing.scenario1.description': 'Scannez-la → Trouvez où l\'acheter → Obtenez des vidéos d\'assemblage → Construisez-la chez vous',
    'landing.scenario2.title': 'Rénovation immobilière simplifiée',
    'landing.scenario2.description': 'Scannez les meubles dans les maisons témoins → Sourcez des pièces identiques → Assemblage bricolage pour économiser',
    'landing.scenario3.title': '"Ces instructions papier sont impossibles!"',
    'landing.scenario3.description': 'Scannez n\'importe quel produit → Évitez les diagrammes confus → Regardez des instructions vidéo claires à la place',
    'landing.chooseMethod': 'Choisissez votre méthode d\'accès préférée',
    'landing.signInEmail': 'Se connecter ou créer un compte',
    'landing.signInReplit': 'Se connecter avec Replit',
    'landing.continueGuest': 'Continuer comme invité',
    'landing.guest': 'Invité :',
    'landing.account': 'Compte :',
    'landing.browseVideos': 'Parcourir les vidéos',
    'landing.qrScanner': 'Scanner de code QR',
    'landing.viewReviews': 'Voir les avis',
    'landing.aiProductScanner': 'Scanner de produits IA',
    'landing.uploadShare': 'Télécharger et partager des vidéos',
    'landing.writeReviews': 'Rédiger des avis',
    
    // Footer and Beta information
    'footer.betaPhase': 'AssemblrAI est actuellement en phase bêta',
    'footer.betaMessage': 'Nous améliorons activement les fonctionnalités. Merci de votre patience !',
    'footer.termsOfService': 'Conditions d\'utilisation',
    'footer.privacyPolicy': 'Politique de confidentialité',
    'footer.copyrightPolicy': 'Politique de droits d\'auteur',
    
    // Scanner interface French
    'scanner.uploadPhoto': 'Télécharger une photo',
    'scanner.scanWithCamera': 'Scanner avec l\'appareil photo',
    'scanner.capturing': 'Capture en cours...',
    'scanner.processing': 'Traitement de l\'image pour scan IA...',
    'scanner.results': 'Résultats du scan',
    'scanner.confidence': 'Confiance',
    'scanner.feedback': 'Ce scan était-il précis?',
    'scanner.correct': 'Correct',
    'scanner.incorrect': 'Incorrect',
    'scanner.provideFeedback': 'Donner des commentaires',
    'scanner.helpImprove': 'Aidez à améliorer notre IA',
    'scanner.correction': 'Correction',
    'scanner.brand': 'Marque',
    'scanner.model': 'Modèle',
    'scanner.category': 'Catégorie',
    'scanner.description': 'Description',
    'scanner.submitCorrection': 'Soumettre la correction',
    'scanner.thankYou': 'Merci pour vos commentaires!',
    'scanner.close': 'Fermer le scanner',
    
    // Categories
    'categories.title': 'Parcourir les catégories',
    'categories.kitchen': 'Cuisine',
    'categories.livingRoom': 'Salon',
    'categories.bedroom': 'Chambre à coucher',
    'categories.bathroom': 'Salle de bain',
    'categories.office': 'Bureau',
    'categories.nursery': 'Pépinière',
    'categories.garage': 'Garage',
    'categories.patio': 'Patio',
    'categories.miscellaneous': 'Divers',
    'categories.backToHome': 'Retour à l\'accueil',
    'categories.backToCategories': 'Retour aux catégories',
    'categories.viewAssembly': 'Voir la vidéo d\'assemblage',
    'categories.noProducts': 'Aucun produit trouvé dans cette catégorie',
    
    // Authentication
    'auth.login': 'Connexion à AssemblrAI',
    'auth.signup': 'Créer un compte',
    'auth.email': 'Adresse courriel',
    'auth.password': 'Mot de passe',
    'auth.firstName': 'Prénom',
    'auth.lastName': 'Nom de famille',
    'auth.confirmPassword': 'Confirmer le mot de passe',
    'auth.forgotPassword': 'Mot de passe oublié?',
    'auth.signInWithReplit': 'Se connecter avec Replit',
    'auth.welcomeBack': 'Bon retour',
    'auth.createAccount': 'Créer votre compte',
    'auth.signInSuccess': 'Vous avez été connecté avec succès.',
    'auth.signInFailed': 'Échec de la connexion',
    'auth.invalidCredentials': 'Courriel ou mot de passe invalide. Veuillez réessayer.',
    'auth.dontHaveAccount': 'Vous n\'avez pas de compte?',
    'auth.createOne': 'En créer un',
    'auth.alreadyHaveAccount': 'Vous avez déjà un compte?',
    'auth.signInHere': 'Connectez-vous ici',
    'auth.signIn': 'Se connecter',
    'auth.signingIn': 'Connexion en cours...',
    'auth.signInDescription': 'Connectez-vous à votre compte AssemblrAI pour accéder aux fonctionnalités de l\'application',
    'auth.enterEmail': 'Entrez votre adresse courriel et nous vous enverrons un lien pour réinitialiser votre mot de passe.',
    'auth.sendResetLink': 'Envoyer le lien de réinitialisation',
    'auth.checkEmail': 'Vérifiez votre courriel',
    'auth.resetLinkSent': 'Si un compte avec ce courriel existe, nous vous avons envoyé un lien de réinitialisation de mot de passe.',
    'auth.backToSignIn': 'Retour à la connexion',
    'auth.emailRequired': 'Veuillez entrer votre adresse courriel.',
    'auth.resetLinkSentTitle': 'Lien de réinitialisation envoyé',
    
    // QR Code features
    'qr.scanner': 'Scanner QR',
    'qr.scanning': 'Scan en cours...',
    'qr.scanQR': 'Scanner le code QR',
    'qr.qrScanned': 'Code QR scanné!',
    'qr.qrFound': 'Code QR trouvé!',
    'qr.useCamera': 'Utiliser l\'appareil photo pour scanner le code QR',
    'qr.manager': 'Gestionnaire de codes QR',
    'qr.generate': 'Générer un code QR',
    'qr.download': 'Télécharger',
    'qr.copy': 'Copier le texte',
    'qr.customText': 'Texte personnalisé',
    'qr.enterText': 'Entrez le texte pour le code QR',
    'qr.generateCustom': 'Générer un QR personnalisé',
    'qr.generateProduct': 'Générer un code QR de produit',
    'qr.generated': 'Code QR généré',
    'qr.generationFailed': 'Échec de la génération',
    'qr.downloadFailed': 'Échec du téléchargement',
    'qr.copied': 'Texte copié dans le presse-papiers',
    'qr.copyFailed': 'Échec de la copie du texte',
    
    // Camera permissions
    'camera.error': 'Erreur de l\'appareil photo',
    'camera.permissionDenied': 'Impossible d\'accéder à l\'appareil photo. Veuillez vérifier les permissions.',
    'camera.captureError': 'Impossible de capturer l\'image. Veuillez réessayer.',
    'camera.photoCaptured': 'Photo capturée!',
    
    // Error messages
    'error.generic': 'Une erreur s\'est produite. Veuillez réessayer.',
    'error.network': 'Erreur réseau. Vérifiez votre connexion.',
    'error.upload': 'Échec du téléchargement de l\'image.',
    'error.scan': 'Échec du scan. Veuillez réessayer.',
    'error.login': 'Connexion échouée. Vérifiez vos identifiants.',
    'error.signup': 'Création de compte échouée.',
    'error.required': 'Ce champ est obligatoire',
    'error.emailInvalid': 'Veuillez entrer une adresse courriel valide',
    'error.passwordTooShort': 'Le mot de passe doit contenir au moins 8 caractères',
  }
};

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>('en');

  useEffect(() => {
    // Check for stored language preference
    const storedLang = localStorage.getItem('assemblrai-language') as Language;
    
    // Detect Quebec users and default to French for Bill 96 compliance
    const isQuebecUser = () => {
      const userLang = navigator.language.toLowerCase();
      const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
      return userLang.includes('fr-ca') || timezone.includes('Montreal') || timezone.includes('Quebec');
    };

    if (storedLang && ['en', 'fr'].includes(storedLang)) {
      setLanguageState(storedLang);
    } else if (isQuebecUser()) {
      setLanguageState('fr');
    }

    // Listen for language change events
    const handleLanguageChange = (event: CustomEvent) => {
      const newLang = event.detail as Language;
      if (['en', 'fr'].includes(newLang)) {
        setLanguageState(newLang);
      }
    };

    window.addEventListener('languageChange', handleLanguageChange as EventListener);
    
    return () => {
      window.removeEventListener('languageChange', handleLanguageChange as EventListener);
    };
  }, []);

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem('assemblrai-language', lang);
    
    // Dispatch custom event for real-time updates
    window.dispatchEvent(new CustomEvent('languageChange', { detail: lang }));
  };

  const t = (key: string): string => {
    const langTranslations = translations[language] || translations.en;
    return langTranslations[key as keyof typeof langTranslations] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}