# AssemblrAI Payment Strategy: App Store vs Web Payments

## App Store Payment Requirements

### Apple App Store Rules
**MUST use Apple's In-App Purchase (IAP) for:**
- Digital content and services consumed within the app
- Subscriptions for app features
- Virtual goods (like scan credits)

**CAN use external payments for:**
- Physical goods and services
- Content consumed outside the app
- B2B transactions

### Google Play Store Rules
**MUST use Google Play Billing for:**
- Digital content and services
- App functionality subscriptions
- Virtual currencies/credits

**CAN use external payments for:**
- Physical goods
- Digital content consumed outside the app

## AssemblrAI Payment Analysis

### Your Subscription Model Breakdown:
1. **AI Scan Credits** = Digital virtual goods → MUST use app store payments
2. **Assembly Video Access** = Digital content → MUST use app store payments  
3. **Tier Subscriptions** = App functionality → MUST use app store payments
4. **Product Purchase Links** = Physical goods → CAN use external payments (affiliate links)

## Median.co Payment Integration

Based on research, Median.co likely supports:
- **Web Payments**: Stripe for web users
- **App Store Integration**: Native IAP for mobile app users
- **Hybrid Approach**: Different payment methods based on platform

## Recommended Payment Architecture

### Platform-Specific Payment Strategy:
```
Web Users (Browser):
- Use Stripe for subscriptions
- Direct payment processing
- Full control over pricing

Mobile App Users (iOS/Android):
- Use App Store/Google Play IAP
- Apple/Google take 15-30% commission
- Must follow app store pricing tiers
```

### Implementation Approach:
1. **Detect Platform**: Web browser vs mobile app
2. **Route Payment Method**: 
   - Web → Stripe
   - iOS → Apple IAP
   - Android → Google Play Billing
3. **Sync Subscriptions**: Backend tracks entitlements across platforms

## Revenue Impact Analysis

### Commission Structure:
- **Web (Stripe)**: ~3% payment processing
- **iOS/Android**: 15-30% app store commission
- **Net Revenue**: Web users more profitable

### Pricing Strategy:
- **App Store Prices**: Must use predetermined price tiers
- **Web Prices**: Full control, can optimize for profitability
- **Strategy**: Slight premium on mobile to offset commissions

## Next Steps for Implementation

### Phase 1: Research Median.co IAP Support
1. Check if Median.co has built-in IAP plugins
2. Review documentation for payment integration
3. Test hybrid payment routing

### Phase 2: Dual Payment System
1. Implement Stripe for web users
2. Add app store IAP for mobile users  
3. Create backend subscription sync

### Phase 3: Revenue Optimization
1. A/B test pricing across platforms
2. Monitor conversion rates
3. Optimize based on platform performance

## Technical Considerations

### Subscription Synchronization:
- Backend must track user entitlements regardless of payment platform
- Handle subscription transfers between platforms
- Manage family sharing (iOS) and account linking

### Compliance Requirements:
- App store review guidelines
- Payment method disclosure
- Refund policies alignment
- Privacy policy updates

## Risk Assessment

### High Risk: App Store Rejection
- Using external payments for digital goods
- Not implementing required IAP systems
- Poor user experience with payment flows

### Medium Risk: Revenue Impact  
- 15-30% commission on mobile sales
- Complex pricing tier management
- Subscription management complexity

### Low Risk: Technical Implementation
- Well-documented IAP APIs
- Median.co likely has built-in support
- Established patterns for hybrid payment systems

This analysis shows you're correct - app stores require their payment systems for digital goods like your scan credits and subscriptions. The solution is a hybrid approach using different payment methods based on the platform.