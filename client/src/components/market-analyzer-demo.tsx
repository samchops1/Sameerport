import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectTrigger, SelectContent, SelectItem, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Building2, FileText, Lightbulb, Download, Loader2 } from "lucide-react";

const MARKET_PROFILES: Record<string, any> = {
  "80112": {
    zipCode: "80112",
    name: "Centennial, CO (Southeast Metro)",
    marketScore: 8.5,
    outlook: "Strong Growth",
    insights: {
      financial: {
        capRateRange: "5.0% - 6.5%",
        noiTrends: "Consistent 8% annual growth in NOI for Class B/C.",
        operatingExpenses: "Below national average for similar assets."
      },
      property: {
        avgSqFt: "950 sq ft",
        avgUnits: "150-200 units per complex",
        propertyClassMix: "Predominantly Class B, emerging Class A.",
        amenityTrends: "Demand for smart-home tech & EV charging."
      },
      location: {
        walkability: "Moderate (Walk Score 55)",
        crimeRate: "Low",
        schoolDistrict: "Highly Rated (Cherry Creek Schools)",
        priceTrends: "Average 10% annual appreciation past 3 years.",
        vacancyRate: "Very Low (3.5%)",
        futureDevelopment: "Planned light rail expansion & mixed-use developments."
      },
      incomePotential: {
        currentRentRoll: "Strong, 97% occupied.",
        marketRentComparison: "20% upside potential for renovated units."
      }
    },
    recommendations: {
      "A": "Excellent opportunity for Class A, strong demand from tech professionals. Focus on luxury amenities.",
      "B": "Prime target for Class B value-add. Significant rent upside with moderate renovation. Low vacancy suggests strong demand.",
      "C": "Good for Class C, stable cash flow. Consider strategic upgrades to push to B-class. High demand for workforce housing."
    }
  },
  "90210": {
    zipCode: "90210",
    name: "Beverly Hills, CA",
    marketScore: 7.8,
    outlook: "Stable, High Value",
    insights: {
      financial: {
        capRateRange: "3.5% - 4.5%",
        noiTrends: "Stable, high NOI but slower growth.",
        operatingExpenses: "Higher than average, premium services."
      },
      property: {
        avgSqFt: "1200 sq ft",
        avgUnits: "50-100 units (boutique)",
        propertyClassMix: "Predominantly Class A luxury.",
        amenityTrends: "Demand for concierge, high-end finishes."
      },
      location: {
        walkability: "High (Walk Score 75)",
        crimeRate: "Very Low",
        schoolDistrict: "Top Tier",
        priceTrends: "Steady 4% annual appreciation.",
        vacancyRate: "Extremely Low (1.8%)",
        futureDevelopment: "Limited new development due to zoning."
      },
      incomePotential: {
        currentRentRoll: "Exceptional, 99% occupied.",
        marketRentComparison: "Rent growth primarily reflects inflation; high existing rents."
      }
    },
    recommendations: {
      "A": "Solid investment for capital preservation and stable, high income. Limited value-add, focus on prime location.",
      "B": "Very limited Class B opportunities. Any existing B-class has strong upside if upgraded to A-quality.",
      "C": "Not recommended for Class C; market does not support this segment."
    }
  },
  "75201": {
    zipCode: "75201",
    name: "Dallas, TX (Downtown)",
    marketScore: 6.2,
    outlook: "Emerging, Moderate Volatility",
    insights: {
      financial: {
        capRateRange: "6.0% - 7.5%",
        noiTrends: "Variable, tied to urban revitalization efforts.",
        operatingExpenses: "Competitive, strong property management market."
      },
      property: {
        avgSqFt: "800 sq ft",
        avgUnits: "200-300 units (large complexes)",
        propertyClassMix: "Mix of Class A and rapidly converting Class B.",
        amenityTrends: "Strong demand for urban lifestyle amenities."
      },
      location: {
        walkability: "High (Walk Score 80)",
        crimeRate: "Moderate (improving)",
        schoolDistrict: "Urban district, mixed ratings.",
        priceTrends: "High appreciation in pockets, slower overall (7% last year).",
        vacancyRate: "Moderate (7.0%) due to new supply.",
        futureDevelopment: "Significant ongoing mixed-use and residential projects."
      },
      incomePotential: {
        currentRentRoll: "Healthy, but new supply creates competition.",
        marketRentComparison: "Opportunity for rent growth in prime locations."
      }
    },
    recommendations: {
      "A": "Good for Class A, but be mindful of new supply. Focus on unique offerings.",
      "B": "Opportunity for experienced investors in Class B; potential for high upside with careful due diligence on sub-markets.",
      "C": "High volatility for Class C, higher risk due to urban shifts. Consider only with very strong local knowledge."
    }
  }
};

const PROPERTY_CLASSES = [
  { value: "A", label: "Class A (Luxury)" },
  { value: "B", label: "Class B (Mid-Market)" },
  { value: "C", label: "Class C (Workforce)" }
];

function getMarketScoreColor(score: number) {
  if (score < 6) return "text-red-600";
  if (score < 8) return "text-yellow-600";
  return "text-green-600";
}

export default function MarketAnalyzerDemo() {
  const [zipCode, setZipCode] = useState("");
  const [propertyClass, setPropertyClass] = useState("B");
  const [showResults, setShowResults] = useState(false);
  const [showPdfDialog, setShowPdfDialog] = useState(false);
  const [reportLoading, setReportLoading] = useState(false);
  const [reportError, setReportError] = useState<string | null>(null);
  const [reportContent, setReportContent] = useState<string | null>(null);
  const [downloading, setDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState<string | null>(null);

  const market = MARKET_PROFILES[zipCode];
  const recommendation = market?.recommendations[propertyClass] || (market ? `No specific recommendation for this property class. General outlook: ${market.outlook}` : "");

  async function handleGenerateReport() {
    setReportLoading(true);
    setReportError(null);
    setReportContent(null);
    try {
      const res = await fetch("/api/market-analyzer-report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ zipCode, propertyClass })
      });
      if (!res.ok) throw new Error("Failed to generate report");
      const data = await res.json();
      setReportContent(data.report || "No report content returned.");
    } catch (err: any) {
      setReportError(err.message || "Unknown error generating report");
    } finally {
      setReportLoading(false);
    }
  }

  async function handleDownloadPdf() {
    setDownloading(true);
    setDownloadError(null);
    try {
      const res = await fetch("/api/market-analyzer-pdf", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ zipCode, propertyClass })
      });
      if (!res.ok) throw new Error("Failed to generate PDF report");
      const blob = await res.blob();
      // Try to determine file type
      const contentType = res.headers.get("Content-Type");
      let fileExt = "pdf";
      if (contentType && contentType.includes("html")) fileExt = "html";
      const fileName = `market-analysis-${zipCode}-${propertyClass}-${Date.now()}.${fileExt}`;
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      setTimeout(() => {
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
      }, 100);
    } catch (err: any) {
      setDownloadError(err.message || "Unknown error downloading PDF");
    } finally {
      setDownloading(false);
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <Building2 className="h-6 w-6 text-blue-600" />
            <div>
              <CardTitle>AI-Powered Multi-Family Real Estate Market Analyzer</CardTitle>
              <CardDescription>
                Pinpoint optimal investment markets with AI-driven insights. Simulated demo for market identification and investment analysis.
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Input Section */}
            <div>
              <h3 className="font-semibold mb-2">1. Enter Market Criteria:</h3>
              <div className="mb-4">
                <label htmlFor="zipCode" className="block text-sm font-medium mb-1">Zip Code</label>
                <Input
                  id="zipCode"
                  placeholder="e.g., 80112, 90210, 75201"
                  value={zipCode}
                  onChange={e => setZipCode(e.target.value)}
                  maxLength={5}
                  className="mb-3"
                />
                <label htmlFor="propertyClass" className="block text-sm font-medium mb-1">Property Class</label>
                <Select value={propertyClass} onValueChange={setPropertyClass}>
                  <SelectTrigger id="propertyClass">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {PROPERTY_CLASSES.map(pc => (
                      <SelectItem key={pc.value} value={pc.value}>{pc.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <Button
                onClick={() => setShowResults(true)}
                className="mt-2"
                disabled={!zipCode}
              >
                Analyze Market
              </Button>
            </div>
            {/* Results Section */}
            <div>
              <h3 className="font-semibold mb-2">AI Market Analysis Results:</h3>
              {!showResults ? (
                <div className="text-gray-400 italic mt-8">Enter criteria and click 'Analyze Market' to see results.</div>
              ) : market ? (
                <div className="space-y-2">
                  <div><span className="font-semibold">Market:</span> {market.name}</div>
                  <div className={`text-lg font-bold flex items-center gap-2 ${getMarketScoreColor(market.marketScore)}`}>
                    Overall Market Score: <span>{market.marketScore}/10</span>
                  </div>
                  <div><span className="font-semibold">Market Outlook:</span> {market.outlook}</div>
                  <div className="mt-3">
                    <h4 className="font-semibold flex items-center gap-2"><FileText className="h-4 w-4 text-blue-500" /> Key Insights</h4>
                    <ul className="list-none pl-0 mt-2 space-y-1">
                      <li><Badge variant="outline">Financial</Badge> {market.insights.financial.capRateRange}. {market.insights.financial.noiTrends} {market.insights.financial.operatingExpenses}</li>
                      <li><Badge variant="outline">Property</Badge> Avg {market.insights.property.avgSqFt}, {market.insights.property.avgUnits}. {market.insights.property.propertyClassMix} {market.insights.property.amenityTrends}</li>
                      <li><Badge variant="outline">Location</Badge> Walk Score {market.insights.location.walkability.match(/\d+/)?.[0]}. Crime: {market.insights.location.crimeRate}. Schools: {market.insights.location.schoolDistrict}. Price Trends: {market.insights.location.priceTrends}. Vacancy: {market.insights.location.vacancyRate}. Development: {market.insights.location.futureDevelopment}</li>
                      <li><Badge variant="outline">Income Potential</Badge> {market.insights.incomePotential.currentRentRoll} {market.insights.incomePotential.marketRentComparison}</li>
                    </ul>
                  </div>
                  <div className="mt-4 p-4 bg-green-50 border-l-4 border-green-400 rounded">
                    <h4 className="font-semibold flex items-center gap-2 text-green-700"><Lightbulb className="h-4 w-4" /> AI Investment Recommendation (Class {propertyClass}):</h4>
                    <div className="italic text-green-900 mt-1">{recommendation}</div>
                  </div>
                  <div className="flex gap-2 mt-4">
                    <Dialog open={showPdfDialog} onOpenChange={setShowPdfDialog}>
                      <DialogTrigger asChild>
                        <Button variant="secondary" onClick={handleGenerateReport}>
                          <Download className="h-4 w-4 mr-2" /> View Full AI Report
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-2xl">
                        <DialogHeader>
                          <DialogTitle>Comprehensive AI Market Report</DialogTitle>
                        </DialogHeader>
                        <div className="py-4">
                          {reportLoading ? (
                            <div className="flex flex-col items-center justify-center py-8">
                              <Loader2 className="h-8 w-8 animate-spin text-blue-500 mb-3" />
                              <div className="text-gray-500">Generating report with Gemini AI...</div>
                            </div>
                          ) : reportError ? (
                            <div className="text-red-500">{reportError}</div>
                          ) : reportContent ? (
                            <div className="prose max-w-none" style={{ whiteSpace: 'pre-wrap' }}>{reportContent}</div>
                          ) : (
                            <div className="text-gray-400">Click the button to generate a comprehensive AI-powered market report.</div>
                          )}
                        </div>
                      </DialogContent>
                    </Dialog>
                    <Button variant="outline" onClick={handleDownloadPdf} disabled={downloading}>
                      {downloading ? (
                        <Loader2 className="h-4 w-4 animate-spin mr-2" />
                      ) : (
                        <Download className="h-4 w-4 mr-2" />
                      )}
                      Download PDF Report
                    </Button>
                  </div>
                  {downloadError && <div className="text-red-500 mt-2">{downloadError}</div>}
                </div>
              ) : (
                <div className="text-red-500 mt-8">
                  No market data found for Zip Code: <span className="font-mono">{zipCode}</span>.<br />
                  <span className="text-gray-400">Try one of the demo zip codes: 80112, 90210, 75201</span>
                </div>
              )}
            </div>
          </div>
          <div className="mt-8 text-xs text-gray-500 text-center border-t pt-4">
            Disclaimer: This is a simplified demonstration. Insights are simulated and based on pre-defined data, not real-time API integrations or complex AI/ML models. For full functionality, external APIs and advanced machine learning are required. This output is for illustrative purposes only and should not be used for actual investment decisions.
          </div>
        </CardContent>
      </Card>
    </div>
  );
} 