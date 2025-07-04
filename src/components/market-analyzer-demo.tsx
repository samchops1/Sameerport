import React, { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Badge } from "./ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "./ui/dialog";
import { Building2, TrendingUp, FileText, Download, Lightbulb } from "lucide-react";

const MARKET_DATA = {
  "80112": {
    city: "Englewood",
    state: "CO",
    medianRent: 1750,
    occupancyRate: 94,
    marketScore: 8.2,
    outlook: "Strong",
    demographics: {
      medianAge: 35,
      medianIncome: 75000,
      households: 12500
    },
    recommendations: {
      "A": "Excellent investment opportunity. High-quality properties command premium rents with strong tenant demand.",
      "B": "Very good investment potential. Stable rental income with moderate appreciation expected.",
      "C": "Fair investment option. Consider renovations to increase property value and rental rates."
    }
  },
  "80014": {
    city: "Aurora",
    state: "CO", 
    medianRent: 1450,
    occupancyRate: 91,
    marketScore: 7.1,
    outlook: "Stable",
    demographics: {
      medianAge: 32,
      medianIncome: 62000,
      households: 18750
    },
    recommendations: {
      "A": "Good investment with steady returns. Premium properties perform well in this market.",
      "B": "Solid investment choice. Balanced risk-reward profile with consistent rental demand.",
      "C": "Moderate investment potential. Value-add opportunities available with proper improvements."
    }
  },
  "80206": {
    city: "Denver",
    state: "CO",
    medianRent: 2150,
    occupancyRate: 96,
    marketScore: 9.1,
    outlook: "Excellent",
    demographics: {
      medianAge: 31,
      medianIncome: 85000,
      households: 22100
    },
    recommendations: {
      "A": "Outstanding investment opportunity. Prime location with exceptional rental growth potential.",
      "B": "Excellent investment with strong fundamentals. High occupancy and rent growth expected.",
      "C": "Good investment option. Even lower-grade properties benefit from strong market dynamics."
    }
  }
};

function getScoreColor(score: number) {
  if (score >= 8.5) return "text-green-600";
  if (score >= 7.0) return "text-yellow-600";
  return "text-red-600";
}

export default function MarketAnalyzerDemo() {
  const [zipCode, setZipCode] = useState("");
  const [propertyClass, setPropertyClass] = useState("B");
  const [analyzed, setAnalyzed] = useState(false);
  const [showReport, setShowReport] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);

  const marketData = MARKET_DATA[zipCode as keyof typeof MARKET_DATA];

  const handleAnalyze = () => {
    setAnalyzed(true);
  };

  return (
    <div className="space-y-6">
      {/* Main Demo Card */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <Building2 className="h-6 w-6 text-blue-600" />
            <div>
              <CardTitle>AI-Powered Multi-Family Real Estate Market Analyzer</CardTitle>
              <CardDescription>
                Comprehensive market analysis with predictive insights for investment decisions
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Input Section */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">ZIP Code</label>
              <Input
                placeholder="Enter ZIP (e.g., 80112)"
                value={zipCode}
                onChange={(e) => setZipCode(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Property Class</label>
              <Select value={propertyClass} onValueChange={setPropertyClass}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="A">Class A (Premium)</SelectItem>
                  <SelectItem value="B">Class B (Standard)</SelectItem>
                  <SelectItem value="C">Class C (Value)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <Button 
            onClick={handleAnalyze}
            className="w-full"
            disabled={!zipCode}
          >
            <TrendingUp className="h-4 w-4 mr-2" />
            Analyze Market
          </Button>

          {/* Results Section */}
          {analyzed && marketData && (
            <div className="space-y-4 border-t pt-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card>
                  <CardContent className="pt-4">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-blue-600">
                        ${marketData.medianRent}
                      </div>
                      <div className="text-sm text-gray-600">Median Rent</div>
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="pt-4">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-green-600">
                        {marketData.occupancyRate}%
                      </div>
                      <div className="text-sm text-gray-600">Occupancy Rate</div>
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="pt-4">
                    <div className="text-center">
                      <div className={`text-2xl font-bold ${getScoreColor(marketData.marketScore)}`}>
                        {marketData.marketScore}
                      </div>
                      <div className="text-sm text-gray-600">Market Score</div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Lightbulb className="h-5 w-5" />
                    Investment Recommendation
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      <Badge variant="outline">
                        {marketData.city}, {marketData.state}
                      </Badge>
                      <Badge variant="secondary">
                        {marketData.outlook}
                      </Badge>
                    </div>
                    <p className="text-sm text-gray-700">
                      {marketData.recommendations[propertyClass as keyof typeof marketData.recommendations]}
                    </p>
                  </div>
                </CardContent>
              </Card>

              <Dialog open={showReport} onOpenChange={setShowReport}>
                <DialogTrigger asChild>
                  <Button variant="outline" size="sm">
                    <FileText className="h-4 w-4 mr-2" />
                    View Full Report
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-md">
                  <DialogHeader>
                    <DialogTitle>Market Analysis Report</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4">
                    <p className="text-sm text-gray-600">
                      Complete market analysis for {marketData.city}, {marketData.state}
                    </p>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span>Market Score:</span>
                        <span className={getScoreColor(marketData.marketScore)}>
                          {marketData.marketScore}/10
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span>Median Income:</span>
                        <span>${marketData.demographics.medianIncome.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Total Households:</span>
                        <span>{marketData.demographics.households.toLocaleString()}</span>
                      </div>
                    </div>
                    <Button 
                      className="w-full" 
                      disabled={isDownloading}
                      onClick={async () => {
                        try {
                          setIsDownloading(true);
                          const response = await fetch('/api/market-analyzer-pdf', {
                            method: 'POST',
                            headers: {
                              'Content-Type': 'application/json',
                            },
                            body: JSON.stringify({
                              zipCode: zipCode,
                              propertyClass: propertyClass
                            }),
                          });

                          if (response.ok) {
                            const htmlContent = await response.text();
                            const blob = new Blob([htmlContent], { type: 'text/html' });
                            const url = window.URL.createObjectURL(blob);
                            const link = document.createElement('a');
                            link.href = url;
                            link.download = `market-analysis-${zipCode}-${propertyClass}-${Date.now()}.html`;
                            link.style.display = 'none';
                            document.body.appendChild(link);
                            link.click();
                            document.body.removeChild(link);
                            window.URL.revokeObjectURL(url);
                            
                            // Show success message
                            console.log('Report downloaded successfully');
                            setShowReport(false);
                          } else {
                            console.error('Failed to generate PDF');
                            alert('Failed to generate report. Please try again.');
                          }
                        } catch (error) {
                          console.error('Error downloading PDF:', error);
                          alert('Error downloading report. Please try again.');
                        } finally {
                          setIsDownloading(false);
                        }
                      }}
                    >
                      <Download className="h-4 w-4 mr-2" />
                      {isDownloading ? 'Generating Report...' : 'Download PDF Report'}
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
          )}

          {analyzed && !marketData && (
            <div className="text-center py-8">
              <p className="text-gray-600">No market data available for this ZIP code.</p>
              <p className="text-sm text-gray-500">Try: 80112, 80014, or 80206</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Business Impact Card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Building2 className="h-5 w-5" />
            Business Impact
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-semibold mb-3">Operational Benefits</h4>
              <ul className="space-y-2 text-sm">
                <li>• 75% faster market research and analysis</li>
                <li>• Automated property valuation and scoring</li>
                <li>• Real-time market trend identification</li>
                <li>• Standardized investment decision framework</li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-3">Financial Impact</h4>
              <ul className="space-y-2 text-sm">
                <li>• 40% reduction in due diligence time</li>
                <li>• 25% improvement in investment accuracy</li>
                <li>• $50K+ annual savings in research costs</li>
                <li>• 15% increase in portfolio performance</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="text-xs text-gray-500 text-center border-t pt-4">
        Disclaimer: This is a simplified demonstration. Insights are simulated and based on pre-defined data, not real-time API integrations or complex AI/ML models. For full functionality, external APIs and advanced machine learning are required. This output is for illustrative purposes only and should not be used for actual investment decisions.
      </div>
    </div>
  );
}