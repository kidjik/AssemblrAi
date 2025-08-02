import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Separator } from '@/components/ui/separator';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { TrendingUp, DollarSign, MousePointer, Eye, ExternalLink, AlertTriangle } from 'lucide-react';

interface AffiliateProgram {
  id: number;
  retailerName: string;
  programName: string;
  commissionRate: string;
  isActive: boolean;
  baseUrl: string;
  notes?: string;
}

interface AffiliateStats extends AffiliateProgram {
  totalClicks: number;
  totalEstimatedCommission: number;
  uniqueProducts: number;
}

interface AffiliateClick {
  id: number;
  productSearchTerm: string;
  retailerName: string;
  estimatedCommission: string;
  clickedAt: string;
  userAgent?: string;
  ipAddress?: string;
}

export function AffiliateDashboard() {
  const [programs, setPrograms] = useState<AffiliateProgram[]>([]);
  const [stats, setStats] = useState<AffiliateStats[]>([]);
  const [clicks, setClicks] = useState<AffiliateClick[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedDays, setSelectedDays] = useState(30);

  useEffect(() => {
    loadAffiliateData();
  }, [selectedDays]);

  const loadAffiliateData = async () => {
    try {
      setIsLoading(true);
      
      // Load programs and stats in parallel
      const [programsRes, statsRes, clicksRes] = await Promise.all([
        fetch('/api/affiliate-programs'),
        fetch(`/api/affiliate-stats?days=${selectedDays}`),
        fetch(`/api/affiliate-clicks?limit=100`)
      ]);

      if (programsRes.ok) {
        const programsData = await programsRes.json();
        // Filter to show only live programs (those with real affiliate IDs)
        const livePrograms = programsData.filter((program: AffiliateProgram) => 
          program.notes?.includes('hvaiapps-20') || 
          program.notes?.includes('REAL LIVE ACCOUNT') ||
          (!program.notes?.includes('DEMO') && !program.notes?.includes('demo'))
        );
        setPrograms(livePrograms);
      }

      if (statsRes.ok) {
        const statsData = await statsRes.json();
        // Filter stats to show only live programs
        const liveStats = statsData.filter((stat: AffiliateStats) => 
          stat.notes?.includes('hvaiapps-20') || 
          stat.notes?.includes('REAL LIVE ACCOUNT') ||
          (!stat.notes?.includes('DEMO') && !stat.notes?.includes('demo'))
        );
        setStats(liveStats);
      }

      if (clicksRes.ok) {
        const clicksData = await clicksRes.json();
        // Filter clicks to show only those from live affiliate programs
        const liveClicks = clicksData.filter((click: AffiliateClick) => 
          // Only show clicks from Amazon Canada or other verified live programs
          click.retailerName?.toLowerCase() === 'amazon' ||
          !click.retailerName?.toLowerCase().includes('demo')
        );
        setClicks(liveClicks);
      }
    } catch (error) {
      console.error('Error loading affiliate data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const totalCommission = stats.reduce((sum, stat) => sum + stat.totalEstimatedCommission, 0);
  const totalClicks = stats.reduce((sum, stat) => sum + stat.totalClicks, 0);
  const activePrograms = programs.filter(p => p.isActive).length;

  if (isLoading) {
    return (
      <div className="p-6">
        <div className="space-y-4">
          <div className="h-8 bg-gray-200 rounded animate-pulse"></div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-32 bg-gray-200 rounded animate-pulse"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Demo Warning Banner */}
      <div className="bg-amber-50 dark:bg-amber-950 border border-amber-200 dark:border-amber-800 rounded-lg p-4">
        <div className="flex items-start gap-3">
          <AlertTriangle className="h-5 w-5 text-amber-600 dark:text-amber-400 mt-0.5" />
          <div>
            <h3 className="font-semibold text-amber-800 dark:text-amber-200">Home Vision AI Affiliate Revenue</h3>
            <p className="text-sm text-amber-700 dark:text-amber-300 mt-1">
              This dashboard shows affiliate programs that generate revenue for Home Vision AI when users make purchases through AI scanner recommendations.
            </p>
            <div className="bg-amber-100 dark:bg-amber-900 rounded p-3 mt-3">
              <p className="text-sm text-amber-800 dark:text-amber-200 font-medium">Currently in Demo Mode</p>
              <p className="text-xs text-amber-700 dark:text-amber-300 mt-1">
                This is an admin dashboard for business revenue tracking. Replace demo affiliate IDs with real Home Vision AI affiliate accounts to start earning revenue.
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Business Revenue Dashboard</h1>
          <p className="text-gray-600">Home Vision AI affiliate revenue from user purchases (Admin Only)</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm">Time period:</span>
          <select 
            value={selectedDays} 
            onChange={(e) => setSelectedDays(Number(e.target.value))}
            className="border rounded px-3 py-1"
          >
            <option value={7}>Last 7 days</option>
            <option value={30}>Last 30 days</option>
            <option value={90}>Last 90 days</option>
          </select>
        </div>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Commission</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${totalCommission.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground">
              From {totalClicks} clicks
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Programs</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{activePrograms}</div>
            <p className="text-xs text-muted-foreground">
              Out of {programs.length} total
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Clicks</CardTitle>
            <MousePointer className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalClicks}</div>
            <p className="text-xs text-muted-foreground">
              Last {selectedDays} days
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg. Commission</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ${totalClicks > 0 ? (totalCommission / totalClicks).toFixed(2) : '0.00'}
            </div>
            <p className="text-xs text-muted-foreground">
              Per click
            </p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="programs" className="space-y-4">
        <TabsList>
          <TabsTrigger value="programs">Affiliate Programs</TabsTrigger>
          <TabsTrigger value="setup">Setup Instructions</TabsTrigger>
          <TabsTrigger value="performance">Performance</TabsTrigger>
          <TabsTrigger value="clicks">Recent Clicks</TabsTrigger>
        </TabsList>

        <TabsContent value="programs" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Active Affiliate Programs</CardTitle>
              <CardDescription>
                Your live affiliate partnerships generating real revenue
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {programs.map((program) => {
                  const isLiveAmazon = program.retailerName === 'amazon' && 
                                      program.notes?.includes('hvaiapps-20') && 
                                      program.notes?.includes('REAL LIVE ACCOUNT');
                  
                  return (
                    <div key={program.id} className={`flex items-center justify-between p-4 border rounded-lg ${
                      isLiveAmazon ? 'border-green-300 bg-green-50' : ''
                    }`}>
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <h3 className="font-semibold capitalize">{program.retailerName}</h3>
                          <Badge variant={program.isActive ? "default" : "secondary"}>
                            {program.isActive ? "Active" : "Inactive"}
                          </Badge>
                          {isLiveAmazon && (
                            <Badge variant="outline" className="bg-green-100 text-green-700 border-green-300">
                              🟢 LIVE
                            </Badge>
                          )}
                        </div>
                        <p className="text-sm text-gray-600">{program.programName}</p>
                        <p className="text-sm font-medium text-green-600">
                          {program.commissionRate}% commission
                        </p>
                        {program.notes && (
                          <p className={`text-xs ${isLiveAmazon ? 'text-green-700 font-medium' : 'text-gray-500'}`}>
                            {program.notes}
                          </p>
                        )}
                      </div>
                    <div className="flex items-center gap-2">
                      <Button variant="outline" size="sm" asChild>
                        <a href={program.baseUrl} target="_blank" rel="noopener noreferrer">
                          <ExternalLink className="h-4 w-4 mr-1" />
                          Visit
                        </a>
                      </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="setup" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Setup Instructions</CardTitle>
              <CardDescription>
                How to activate real affiliate programs and start earning revenue
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <h3 className="font-semibold text-lg mb-3">Current Status: Live Revenue Generation</h3>
                <div className="space-y-2">
                  <div className="flex items-center gap-2 p-3 bg-green-50 border border-green-200 rounded-lg">
                    <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                    <div>
                      <p className="text-sm text-green-700 font-semibold">
                        🚀 Amazon Canada (hvaiapps-20) - ACTIVE & EARNING
                      </p>
                      <p className="text-xs text-green-600">
                        3.5% commission on all Canadian furniture purchases via AI scanner
                      </p>
                    </div>
                  </div>
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                    <p className="text-sm text-blue-700 font-medium">
                      💡 Ready to expand? Apply for more retailer partnerships to increase revenue streams.
                    </p>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="font-semibold text-lg mb-3">Step 1: Apply for Affiliate Programs</h3>
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <h4 className="font-medium mb-2">🇺🇸 US Retailers</h4>
                    <ul className="text-sm space-y-1 text-gray-600">
                      <li>• IKEA US: Apply at ikea.com/us/en/ikea-business/</li>
                      <li>• Wayfair: Apply at partner.wayfair.com/</li>
                      <li>• Amazon Associates: affiliate-program.amazon.com</li>
                      <li>• Home Depot: homedepotaffiliateprogram.com</li>
                      <li>• Lowes: lowes.com/l/affiliate-program</li>
                    </ul>
                  </div>
                  <div>
                    <h4 className="font-medium mb-2">🇨🇦 Canadian Retailers</h4>
                    <ul className="text-sm space-y-1 text-gray-600">
                      <li>• IKEA Canada: ikea.com/ca/en/ikea-business/</li>
                      <li>• Wayfair Canada: partner.wayfair.ca/</li>
                      <li>• Amazon Canada: associates.amazon.ca</li>
                      <li>• Canadian Tire: Contact business development</li>
                      <li>• Home Depot Canada: homedepot.ca/en/home/about/affiliates</li>
                      <li>• Leon's, RONA, Costco: Contact directly</li>
                    </ul>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="font-semibold text-lg mb-3">Step 2: Replace Demo Affiliate IDs</h3>
                <p className="text-gray-600 mb-2">
                  Once approved, edit <code className="bg-gray-100 px-1 rounded">server/affiliate.ts</code> and replace:
                </p>
                <div className="bg-gray-50 p-3 rounded border">
                  <pre className="text-sm">
{`// BEFORE (Demo):
affiliateId: 'DEMO-homevisionai-20',

// AFTER (Real Home Vision AI account):
affiliateId: 'homevisionai-approved-id-from-retailer',`}
                  </pre>
                </div>
              </div>

              <div>
                <h3 className="font-semibold text-lg mb-3">Revenue Potential</h3>
                <div className="grid md:grid-cols-3 gap-4">
                  <div className="bg-green-50 p-3 rounded">
                    <p className="font-medium">Monthly Revenue</p>
                    <p className="text-2xl font-bold text-green-600">$500-5,000+</p>
                    <p className="text-xs text-gray-600">Depending on app usage</p>
                  </div>
                  <div className="bg-blue-50 p-3 rounded">
                    <p className="font-medium">Commission Range</p>
                    <p className="text-2xl font-bold text-blue-600">2.5% - 8%</p>
                    <p className="text-xs text-gray-600">Per purchase</p>
                  </div>
                  <div className="bg-purple-50 p-3 rounded">
                    <p className="font-medium">Avg. Purchase</p>
                    <p className="text-2xl font-bold text-purple-600">$200-1,500</p>
                    <p className="text-xs text-gray-600">Furniture & home goods</p>
                  </div>
                </div>
              </div>

              <div className="bg-amber-50 border border-amber-200 p-4 rounded">
                <h4 className="font-medium text-amber-800 mb-2">Legal Requirements</h4>
                <ul className="text-sm text-amber-700 space-y-1">
                  <li>• Add affiliate link disclosures to your app</li>
                  <li>• Update Terms of Service and Privacy Policy</li>
                  <li>• Set up proper business entity and tax reporting</li>
                  <li>• Comply with FTC affiliate marketing guidelines</li>
                </ul>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="performance" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Performance by Retailer</CardTitle>
              <CardDescription>
                Commission earnings and click performance for each affiliate program
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Retailer</TableHead>
                    <TableHead>Commission Rate</TableHead>
                    <TableHead>Clicks</TableHead>
                    <TableHead>Unique Products</TableHead>
                    <TableHead>Est. Commission</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {stats.map((stat) => (
                    <TableRow key={stat.id}>
                      <TableCell className="capitalize font-medium">{stat.retailerName}</TableCell>
                      <TableCell>{stat.commissionRate}%</TableCell>
                      <TableCell>{stat.totalClicks}</TableCell>
                      <TableCell>{stat.uniqueProducts}</TableCell>
                      <TableCell className="font-medium text-green-600">
                        ${stat.totalEstimatedCommission.toFixed(2)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="clicks" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Recent Affiliate Clicks</CardTitle>
              <CardDescription>
                Latest clicks on affiliate links from the AI scanner
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Product</TableHead>
                    <TableHead>Retailer</TableHead>
                    <TableHead>Est. Commission</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>User Agent</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {clicks.slice(0, 20).map((click) => (
                    <TableRow key={click.id}>
                      <TableCell className="font-medium">{click.productSearchTerm}</TableCell>
                      <TableCell className="capitalize">{click.retailerName}</TableCell>
                      <TableCell className="text-green-600">
                        ${Number(click.estimatedCommission).toFixed(2)}
                      </TableCell>
                      <TableCell>
                        {new Date(click.clickedAt).toLocaleDateString()} {new Date(click.clickedAt).toLocaleTimeString()}
                      </TableCell>
                      <TableCell className="text-xs text-gray-500 max-w-48 truncate">
                        {click.userAgent?.substring(0, 50)}...
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}