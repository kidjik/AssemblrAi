# Affiliate Program Setup Guide

## Current Status: DEMONSTRATION

The affiliate programs currently configured in Home Vision AI are **demonstration placeholders** with fake affiliate IDs. They show how the system works but **will not generate real commissions**.

## Making It Real: Step-by-Step

### 1. Apply to Retailer Affiliate Programs

**US Retailers:**
- **IKEA US**: Apply at https://www.ikea.com/us/en/ikea-business/
- **Wayfair**: Apply at https://partner.wayfair.com/
- **Amazon Associates**: Apply at https://affiliate-program.amazon.com/
- **Home Depot**: Apply at https://www.homedepotaffiliateprogram.com/
- **Lowes**: Apply at https://www.lowes.com/l/affiliate-program

**Canadian Retailers:**
- **IKEA Canada**: Apply at https://www.ikea.com/ca/en/ikea-business/
- **Wayfair Canada**: Apply at https://partner.wayfair.ca/
- **Amazon Associates Canada**: Apply at https://associates.amazon.ca/
- **Canadian Tire**: Contact their business development team
- **Home Depot Canada**: Apply at https://www.homedepot.ca/en/home/about/affiliates
- **Costco Canada**: Contact business development
- **RONA**: Contact their marketing department
- **Leon's Furniture**: Contact their affiliate team

### 2. Replace Demo Affiliate IDs

Once approved, edit `server/affiliate.ts` and replace:

```javascript
// BEFORE (Demo):
affiliateId: 'DEMO-homevisionai-20',

// AFTER (Real):
affiliateId: 'your-real-affiliate-id-from-retailer',
```

### 3. Update Commission Rates

Verify the commission rates in the code match what each retailer actually offers you, as rates can vary by:
- Product category
- Volume tier
- Geographic region
- Negotiated terms

### 4. Set Up Tracking

Most affiliate programs provide:
- Tracking pixels for conversion tracking
- API access for performance data
- Real-time commission reporting

You'll need to integrate these into the existing tracking system.

### 5. Test the System

Before going live:
1. Test affiliate links generate correctly
2. Verify tracking parameters work
3. Confirm commission attribution
4. Check region-specific routing (US vs Canada)

## Current Demo Features

✅ **What Works Now:**
- Region detection (US vs Canada)
- Affiliate link generation with tracking parameters
- Commission estimation
- Click tracking and analytics
- Dashboard display

❌ **What Needs Real Setup:**
- Actual affiliate IDs from retailers
- Real commission tracking
- Purchase conversion data
- Payment processing

## Revenue Potential

With real affiliate IDs and typical conversion rates:
- **Estimated monthly revenue**: $500-5,000+ depending on app usage
- **Commission range**: 2.5% - 8% per purchase
- **Average furniture purchase**: $200-1,500
- **Typical affiliate earnings per click**: $2-15

## Legal Requirements

Before activating real affiliate programs:
1. **Disclosure**: Add affiliate link disclosures to your app
2. **Terms of Service**: Update to include affiliate program participation
3. **Privacy Policy**: Include tracking and data collection notices
4. **Tax Compliance**: Set up proper business entity and tax reporting

## Need Help?

Contact the retailer affiliate program managers directly - they're usually very helpful in getting you set up correctly.