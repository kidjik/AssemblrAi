# QR Code Generation System for AssemblrAI

## Overview
AssemblrAI now includes a comprehensive QR code generation system that allows manufacturers to create unique QR codes for their assembly videos. The system supports both product-specific QR codes and custom text QR codes.

## How QR Code Generation Works

### 1. Automatic QR Code Generation
When you upload an assembly video through the Manufacturer Panel:
- A unique QR code is automatically generated using the pattern:
  ```
  BRAND-PRODUCT-NAME-TIMESTAMP-RANDOM
  ```
- Example: `IKEA-HEMNES-DAYBED-1755708000000-A1B2C3`

### 2. Manual QR Code Generation
You can also generate QR codes manually for existing products or custom content.

## Using the QR Code Generator

### Step 1: Access the QR Code Manager
1. Log in to your manufacturer account
2. Open the Business Management panel (Building icon in header)
3. Go to the "Upload Assembly Video" tab
4. Click the QR code icon (📱) next to the "Share Video" button

### Step 2: Generate QR Code Options

#### Option A: Generate for Uploaded Product
- After uploading a video, click "Generate Product QR Code"
- This creates a QR code that links directly to your assembly video
- The QR code will contain your product's unique identifier

#### Option B: Generate Custom QR Code
- Enter any text or URL in the "Custom QR Code" field
- Choose format: PNG Image or SVG Vector
- Click "Generate QR Code"

### Step 3: Download and Use Your QR Code
- View the generated QR code preview
- Copy the QR code text to clipboard
- Download as PNG (for printing/digital use) or SVG (for scaling)
- Use on product packaging, instruction manuals, or marketing materials

## QR Code Formats Available

### PNG Format
- **Best for:** Product packaging, printed materials, web display
- **Size:** 512x512 pixels
- **Quality:** High resolution, ready for print

### SVG Format  
- **Best for:** Large displays, scalable graphics, professional printing
- **Size:** Vector-based (scales infinitely)
- **Quality:** Perfect at any size

## API Endpoints

### Generate QR for Product
```
POST /api/products/{productId}/generate-qr
```
**Authentication:** Required  
**Returns:** QR code text, PNG image, and SVG format

### Generate Custom QR Code
```
POST /api/generate-qr
Content-Type: application/json

{
  "text": "Your custom text or URL",
  "format": "dataurl" | "svg"
}
```
**Authentication:** Required  
**Returns:** QR code in specified format

## QR Code Scanning
Users can scan these QR codes using:
1. **Built-in QR Scanner** in the AssemblrAI app (free, no API costs)
2. **Any standard QR code scanner app**
3. **Smartphone camera apps** (iOS/Android built-in scanning)

When scanned, the QR code will:
- Take users directly to the assembly video
- Show product information, purchase links, and reviews
- Provide instant access to step-by-step instructions

## Business Benefits

### For Manufacturers
- **Reduce Support Calls:** Customers get instant access to assembly videos
- **Brand Enhancement:** Professional QR codes on packaging
- **Analytics:** Track video views and user engagement
- **Cost Savings:** Digital instructions reduce printing costs

### For Customers  
- **Instant Access:** No typing URLs or searching
- **Mobile Friendly:** Works on any smartphone
- **Offline Capability:** QR codes work without internet for initial scan

## Best Practices

### QR Code Placement
- **Product Packaging:** Front panel or instruction booklet cover
- **Size Minimum:** 1 inch x 1 inch for reliable scanning
- **Contrast:** Dark QR code on light background
- **Clear Space:** Leave margin around QR code

### Testing Your QR Codes
1. Test with multiple devices (iPhone, Android)
2. Test different lighting conditions
3. Verify the QR leads to correct assembly video
4. Check that product information displays correctly

### Marketing Integration
- Add "Scan for Assembly Video" text near QR code
- Include your brand logo adjacent to QR code
- Use consistent QR code placement across product line
- Consider QR codes in advertisements and marketing materials

## Technical Details

### QR Code Content Format
```
BRAND-PRODUCT-NAME-TIMESTAMP-RANDOMID
```
- **BRAND:** Manufacturer brand name (uppercase)
- **PRODUCT-NAME:** Product name with spaces replaced by hyphens
- **TIMESTAMP:** Unix timestamp for uniqueness
- **RANDOMID:** 6-character random string for additional uniqueness

### Security Features
- All QR codes are authenticated and validated
- QR generation requires manufacturer account login
- QR codes link only to approved assembly content
- No external links or malicious content possible

## Troubleshooting

### QR Code Won't Generate
- **Check Authentication:** Ensure you're logged in to manufacturer account
- **Verify Product:** Make sure the product exists in the system
- **Try Custom Generation:** Use custom QR generator as fallback

### QR Code Won't Scan
- **Size:** Ensure QR code is at least 1 inch square
- **Quality:** Use PNG format for clear printing
- **Lighting:** Scan in good lighting conditions
- **Distance:** Hold camera 4-8 inches from QR code

### Video Not Loading
- **Check Internet:** QR scanner requires internet for video lookup
- **Product Status:** Ensure assembly video is published and active
- **Regional Access:** Some videos may have geographic restrictions

## Support
For technical issues with QR code generation:
1. Check this guide first
2. Test with the manual QR generator
3. Contact manufacturer support through the Business Management panel
4. Include the specific QR code text and error message

---

*Last Updated: August 20, 2025*
*Part of AssemblrAI - Scan. Shop. Build.*