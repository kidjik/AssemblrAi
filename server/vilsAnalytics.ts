import OpenAI from 'openai';
import { type LocalInventory, type VilsScanRequest, type SupplyOrder } from '../shared/schema';

// Reuse the existing OpenAI client setup from webSearch.ts
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// Interface for VILS Analytics Results
interface InventoryAnalysis {
  overallTrends: {
    totalItems: number;
    lowStockCount: number;
    totalValue: number;
    averageUsage: string;
  };
  usagePatterns: UsagePattern[];
  recommendations: SmartRecommendation[];
  alerts: InventoryAlert[];
}

interface UsagePattern {
  sku: string;
  productName: string;
  usageChange: number; // Percentage change (e.g., +30%)
  trend: 'increasing' | 'decreasing' | 'stable';
  currentStock: number;
  reorderPoint: number;
  category: string;
}

interface SmartRecommendation {
  type: 'reorder' | 'adjust_level' | 'supplier_change' | 'seasonal';
  priority: 'high' | 'medium' | 'low';
  sku?: string;
  productName?: string;
  currentValue: number;
  recommendedValue: number;
  reasoning: string;
  estimatedSavings?: string;
}

interface InventoryAlert {
  type: 'stock_out' | 'overstocked' | 'usage_spike' | 'cost_increase';
  severity: 'critical' | 'warning' | 'info';
  message: string;
  affectedItems: number;
  actionRequired?: string;
}

// Calculate usage trends from scan history
function calculateUsageTrends(
  inventory: LocalInventory[],
  scanHistory: VilsScanRequest[]
): UsagePattern[] {
  const patterns: UsagePattern[] = [];
  
  for (const item of inventory) {
    // Count scans for this product in last 30 days vs previous 30 days
    const now = new Date();
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    const sixtyDaysAgo = new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000);
    
    const recentScans = scanHistory.filter(scan => 
      scan.aiPcSystemId === item.aiPcSystemId &&
      scan.createdAt && new Date(scan.createdAt) >= thirtyDaysAgo
    ).length;
    
    const previousScans = scanHistory.filter(scan => 
      scan.aiPcSystemId === item.aiPcSystemId &&
      scan.createdAt && 
      new Date(scan.createdAt) >= sixtyDaysAgo &&
      new Date(scan.createdAt) < thirtyDaysAgo
    ).length;
    
    let usageChange = 0;
    let trend: 'increasing' | 'decreasing' | 'stable' = 'stable';
    
    if (previousScans > 0) {
      usageChange = ((recentScans - previousScans) / previousScans) * 100;
      if (usageChange > 10) trend = 'increasing';
      else if (usageChange < -10) trend = 'decreasing';
    } else if (recentScans > 0) {
      usageChange = 100; // New item being used
      trend = 'increasing';
    }
    
    patterns.push({
      sku: item.sku || `INV-${item.id}`,
      productName: item.productName,
      usageChange: Math.round(usageChange),
      trend,
      currentStock: item.quantityOnHand || 0,
      reorderPoint: item.reorderPoint || 0,
      category: item.category || 'general'
    });
  }
  
  return patterns.sort((a, b) => Math.abs(b.usageChange) - Math.abs(a.usageChange));
}

// Generate smart recommendations using GPT-4
async function generateSmartRecommendations(
  inventory: LocalInventory[],
  usagePatterns: UsagePattern[],
  supplyOrders: SupplyOrder[]
): Promise<SmartRecommendation[]> {
  try {
    const inventoryData = {
      totalItems: inventory.length,
      lowStockItems: inventory.filter(item => 
        (item.quantityOnHand || 0) <= (item.reorderPoint || 0)
      ).length,
      trendingUp: usagePatterns.filter(p => p.trend === 'increasing').length,
      trendingDown: usagePatterns.filter(p => p.trend === 'decreasing').length,
      topTrends: usagePatterns.slice(0, 10),
      recentOrders: supplyOrders.filter(order => {
        if (!order.createdAt) return false;
        const orderDate = new Date(order.createdAt);
        const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
        return orderDate >= thirtyDaysAgo;
      }).length
    };

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [{
        role: "system",
        content: `You are an expert inventory analyst for a business. Analyze inventory data and provide specific, actionable recommendations with percentage changes and dollar amounts where possible. Focus on:

1. Products with usage increases >20% - recommend ordering more
2. Products with usage decreases >20% - recommend reducing reorder points  
3. Low stock items - recommend immediate reordering
4. Overstock situations - recommend supplier adjustments
5. Cost optimization opportunities

Respond in JSON format only with an array of recommendation objects.`
      }, {
        role: "user", 
        content: `Analyze this business inventory and provide smart recommendations:

${JSON.stringify(inventoryData, null, 2)}

Please provide specific recommendations with:
- Exact percentage increases/decreases to implement
- Priority levels (high/medium/low)  
- Clear business reasoning
- Estimated savings where applicable`
      }],
      max_tokens: 1500,
      temperature: 0.3
    });

    const aiResponse = response.choices[0]?.message?.content;
    if (aiResponse) {
      try {
        // Strip markdown code block wrapper if present
        const cleanResponse = aiResponse.replace(/```json\n?|\n?```/g, '').trim();
        console.log('🧠 AI Response (cleaned):', cleanResponse);
        
        const recommendations = JSON.parse(cleanResponse);
        console.log('🧠 GPT-4 generated', recommendations.length, 'smart inventory recommendations');
        return Array.isArray(recommendations) ? recommendations : [];
      } catch (parseError) {
        console.error('Failed to parse AI recommendations:', parseError);
        console.error('Raw AI response:', aiResponse);
        // Try one more time with more aggressive cleaning
        try {
          const aggressiveClean = aiResponse.replace(/```[a-z]*\n?|\n?```/g, '').replace(/^[^[{]*/, '').replace(/[^}\]]*$/, '').trim();
          const fallbackRecommendations = JSON.parse(aggressiveClean);
          console.log('🧠 GPT-4 parsed with aggressive cleaning:', fallbackRecommendations.length, 'recommendations');
          return Array.isArray(fallbackRecommendations) ? fallbackRecommendations : [];
        } catch (secondParseError) {
          console.error('All parsing attempts failed:', secondParseError);
          return [];
        }
      }
    }
  } catch (error) {
    console.error('❌ GPT-4 recommendations failed:', error);
  }
  
  // Fallback to rule-based recommendations
  return generateFallbackRecommendations(inventory, usagePatterns);
}

// Fallback recommendations without AI
function generateFallbackRecommendations(
  inventory: LocalInventory[],
  usagePatterns: UsagePattern[]
): SmartRecommendation[] {
  const recommendations: SmartRecommendation[] = [];
  
  // High usage increase recommendations
  usagePatterns
    .filter(pattern => pattern.usageChange > 25 && pattern.trend === 'increasing')
    .forEach(pattern => {
      const increasePercent = Math.min(pattern.usageChange + 10, 50); // Cap at 50%
      recommendations.push({
        type: 'reorder',
        priority: 'high',
        sku: pattern.sku,
        productName: pattern.productName,
        currentValue: pattern.reorderPoint,
        recommendedValue: Math.round(pattern.reorderPoint * (1 + increasePercent / 100)),
        reasoning: `Usage increased ${pattern.usageChange}% - recommend increasing reorder point by ${increasePercent}%`,
      });
    });
    
  // Low stock alerts
  inventory
    .filter(item => (item.quantityOnHand || 0) <= (item.reorderPoint || 0))
    .forEach(item => {
      recommendations.push({
        type: 'reorder',
        priority: 'critical' as any,
        sku: item.sku || `INV-${item.id}`,
        productName: item.productName,
        currentValue: item.quantityOnHand || 0,
        recommendedValue: (item.reorderPoint || 0) * 2,
        reasoning: `Critical: Stock at ${item.quantityOnHand || 0} units, below reorder point of ${item.reorderPoint || 0}`,
      });
    });
    
  return recommendations.slice(0, 10); // Limit to top 10
}

// Main analytics function - the "brain" of VILS
export async function analyzeVilsInventory(
  inventory: LocalInventory[],
  scanHistory: VilsScanRequest[],
  supplyOrders: SupplyOrder[]
): Promise<InventoryAnalysis> {
  console.log('🧠 VILS Analytics: Starting intelligent inventory analysis...');
  
  // Calculate usage patterns
  const usagePatterns = calculateUsageTrends(inventory, scanHistory);
  
  // Generate AI-powered recommendations
  const recommendations = await generateSmartRecommendations(
    inventory, 
    usagePatterns, 
    supplyOrders
  );
  
  // Calculate overall trends
  const totalValue = inventory.reduce((sum, item) => {
    const cost = parseFloat(item.costPrice?.toString() || '0');
    const qty = item.quantityOnHand || 0;
    return sum + (cost * qty);
  }, 0);
  
  const lowStockCount = inventory.filter(item => 
    (item.quantityOnHand || 0) <= (item.reorderPoint || 0)
  ).length;
  
  // Generate alerts
  const alerts: InventoryAlert[] = [];
  
  if (lowStockCount > 0) {
    alerts.push({
      type: 'stock_out',
      severity: 'critical',
      message: `${lowStockCount} items at or below reorder point`,
      affectedItems: lowStockCount,
      actionRequired: 'Review and place orders immediately'
    });
  }
  
  const highUsageItems = usagePatterns.filter(p => p.usageChange > 30).length;
  if (highUsageItems > 0) {
    alerts.push({
      type: 'usage_spike',
      severity: 'warning',
      message: `${highUsageItems} items showing usage increases >30%`,
      affectedItems: highUsageItems,
      actionRequired: 'Consider increasing reorder points'
    });
  }
  
  console.log('✅ VILS Analytics complete:', {
    items: inventory.length,
    patterns: usagePatterns.length,
    recommendations: recommendations.length,
    alerts: alerts.length
  });
  
  return {
    overallTrends: {
      totalItems: inventory.length,
      lowStockCount,
      totalValue: Math.round(totalValue),
      averageUsage: usagePatterns.length > 0 
        ? `${Math.round(usagePatterns.reduce((sum, p) => sum + p.usageChange, 0) / usagePatterns.length)}%`
        : '0%'
    },
    usagePatterns: usagePatterns.slice(0, 20), // Top 20 patterns
    recommendations: recommendations.slice(0, 15), // Top 15 recommendations
    alerts
  };
}

// Export types for use in other files
export type { InventoryAnalysis, UsagePattern, SmartRecommendation, InventoryAlert };