import React, { useState } from "react";
import { Button } from "./ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { FileText, Search, DollarSign, Home, Calendar, AlertTriangle, CheckCircle, Zap } from "lucide-react";

const SIMULATED_LEASE_TEXT = `
This Lease Agreement (the "Agreement") is entered into as of July 1, 2025, between Landlord LLC ("Landlord") and Jane Doe ("Tenant"). The Premises located at 123 Main St, Apt 4B, Centennial, CO, 80112, shall be used solely for residential purposes.

**Article 3.0: Rent and Payment Terms.** Tenant agrees to pay monthly rent of One Thousand Eight Hundred Dollars ($1,800.00) on the first day of each month. A late fee of $50.00 will be assessed for payments received after the 5th day of the month.

**Article 4.0: Security Deposit.** Tenant shall pay a security deposit of Two Thousand Five Hundred Dollars ($2,500.00) upon signing this Agreement. This deposit is refundable within 30 days of lease termination, less any deductions for damages beyond normal wear and tear, or unpaid rent.

**Article 6.0: Pet Policy.** Tenant may keep up to two (2) domestic pets, provided they weigh no more than 40 pounds each. A non-refundable pet fee of $300.00 per pet is required. Certain breeds, including Pit Bulls, Rottweilers, and Doberman Pinschers, are strictly prohibited. All pets must be registered with the Landlord.

**Article 9.0: Maintenance and Repairs.** Tenant is responsible for minor maintenance, including changing light bulbs and air filters. Landlord is responsible for structural repairs, plumbing, and major appliance repairs. Tenant must submit all maintenance requests in writing via the tenant portal.

**Article 12.0: Early Termination.** Tenant may terminate this lease early with sixty (60) days written notice and payment of an early termination fee equal to two (2) months' rent. Tenant remains responsible for rent until the unit is re-rented or the lease term expires, whichever occurs first.

**Article 15.0: Notice to Vacate.** Either party may terminate this lease at the end of the term by providing thirty (30) days written notice. Failure to provide proper notice may result in automatic month-to-month tenancy at 125% of the current monthly rent.

**Article 18.0: Noise and Conduct.** Tenant agrees to maintain reasonable noise levels and conduct that does not disturb other residents. Quiet hours are enforced from 10:00 PM to 7:00 AM daily. Violations may result in lease termination.

**Article 21.0: Parking.** One assigned parking space is included with this lease. Additional parking spaces may be rented for $75.00 per month, subject to availability. Unauthorized vehicles may be towed at owner's expense.
`;

interface ExtractedClause {
  category: string;
  title: string;
  originalText: string;
  simplifiedExplanation: string;
  keyFigures: string[];
  riskLevel: 'low' | 'medium' | 'high';
  icon: any;
}

interface AnalysisResult {
  clauses: ExtractedClause[];
  summary: {
    totalClauses: number;
    highRiskClauses: number;
    keyFinancials: { label: string; amount: string }[];
  };
}

export default function LeaseAnalyzerDemo() {
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [activeTab, setActiveTab] = useState("overview");

  const extractClauses = async () => {
    setIsAnalyzing(true);
    
    // Simulate AI processing delay
    await new Promise(resolve => setTimeout(resolve, 2500));

    const extractedClauses: ExtractedClause[] = [
      {
        category: "Financial",
        title: "Monthly Rent & Late Fees",
        originalText: "Tenant agrees to pay monthly rent of One Thousand Eight Hundred Dollars ($1,800.00) on the first day of each month. A late fee of $50.00 will be assessed for payments received after the 5th day of the month.",
        simplifiedExplanation: "You pay $1,800 rent on the 1st of each month. If you're late (after the 5th), you'll be charged an extra $50 fee.",
        keyFigures: ["$1,800/month", "$50 late fee", "Due: 1st of month", "Grace period: 5 days"],
        riskLevel: "medium",
        icon: DollarSign
      },
      {
        category: "Financial", 
        title: "Security Deposit",
        originalText: "Tenant shall pay a security deposit of Two Thousand Five Hundred Dollars ($2,500.00) upon signing this Agreement. This deposit is refundable within 30 days of lease termination, less any deductions for damages beyond normal wear and tear, or unpaid rent.",
        simplifiedExplanation: "You pay $2,500 upfront as a security deposit. You'll get it back within 30 days of moving out, minus any damage costs or unpaid rent.",
        keyFigures: ["$2,500 deposit", "30-day refund window", "Deductions for damages", "Normal wear excluded"],
        riskLevel: "low",
        icon: DollarSign
      },
      {
        category: "Living Rules",
        title: "Pet Policy", 
        originalText: "Tenant may keep up to two (2) domestic pets, provided they weigh no more than 40 pounds each. A non-refundable pet fee of $300.00 per pet is required. Certain breeds, including Pit Bulls, Rottweilers, and Doberman Pinschers, are strictly prohibited.",
        simplifiedExplanation: "You can have up to 2 pets under 40 pounds each. Pay $300 per pet (non-refundable). Some dog breeds are completely banned.",
        keyFigures: ["Max 2 pets", "40 lb weight limit", "$300 fee per pet", "Breed restrictions apply"],
        riskLevel: "medium",
        icon: Home
      },
      {
        category: "Responsibilities",
        title: "Maintenance Duties",
        originalText: "Tenant is responsible for minor maintenance, including changing light bulbs and air filters. Landlord is responsible for structural repairs, plumbing, and major appliance repairs. Tenant must submit all maintenance requests in writing via the tenant portal.",
        simplifiedExplanation: "You handle small stuff like light bulbs and air filters. Landlord fixes big things like plumbing and appliances. All requests must be submitted online in writing.",
        keyFigures: ["Tenant: light bulbs, air filters", "Landlord: plumbing, appliances", "Written requests required", "Use tenant portal"],
        riskLevel: "low",
        icon: Home
      },
      {
        category: "Lease End",
        title: "Early Termination Penalty",
        originalText: "Tenant may terminate this lease early with sixty (60) days written notice and payment of an early termination fee equal to two (2) months' rent. Tenant remains responsible for rent until the unit is re-rented or the lease term expires, whichever occurs first.",
        simplifiedExplanation: "If you need to leave early, give 60 days notice and pay 2 months' rent ($3,600). You might also pay rent until they find a new tenant or your lease naturally ends.",
        keyFigures: ["60-day notice required", "$3,600 penalty (2 months)", "May owe rent until re-rented", "Written notice mandatory"],
        riskLevel: "high",
        icon: Calendar
      },
      {
        category: "Lease End",
        title: "Notice to Vacate Requirements",
        originalText: "Either party may terminate this lease at the end of the term by providing thirty (30) days written notice. Failure to provide proper notice may result in automatic month-to-month tenancy at 125% of the current monthly rent.",
        simplifiedExplanation: "Give 30 days written notice before your lease ends if you're moving out. If you forget, your rent automatically goes up to $2,250/month and continues month-to-month.",
        keyFigures: ["30-day notice required", "125% rent increase penalty", "$2,250/month if no notice", "Automatic month-to-month"],
        riskLevel: "high",
        icon: Calendar
      },
      {
        category: "Living Rules",
        title: "Noise & Quiet Hours",
        originalText: "Tenant agrees to maintain reasonable noise levels and conduct that does not disturb other residents. Quiet hours are enforced from 10:00 PM to 7:00 AM daily. Violations may result in lease termination.",
        simplifiedExplanation: "Keep noise down, especially from 10 PM to 7 AM. Being too loud can get your lease terminated (kicked out).",
        keyFigures: ["Quiet hours: 10 PM - 7 AM", "Lease termination possible", "Reasonable noise required", "Daily enforcement"],
        riskLevel: "medium",
        icon: Home
      }
    ];

    const highRiskCount = extractedClauses.filter(clause => clause.riskLevel === 'high').length;
    
    const keyFinancials = [
      { label: "Monthly Rent", amount: "$1,800" },
      { label: "Security Deposit", amount: "$2,500" },
      { label: "Pet Fee (each)", amount: "$300" },
      { label: "Early Termination", amount: "$3,600" },
      { label: "Parking (optional)", amount: "$75/month" }
    ];

    setAnalysis({
      clauses: extractedClauses,
      summary: {
        totalClauses: extractedClauses.length,
        highRiskClauses: highRiskCount,
        keyFinancials
      }
    });

    setIsAnalyzing(false);
  };

  const getRiskColor = (risk: string) => {
    switch (risk) {
      case 'high': return 'text-red-600 bg-red-50 border-red-200';
      case 'medium': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'low': return 'text-green-600 bg-green-50 border-green-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getRiskIcon = (risk: string) => {
    switch (risk) {
      case 'high': return <AlertTriangle className="h-4 w-4" />;
      case 'medium': return <AlertTriangle className="h-4 w-4" />;
      case 'low': return <CheckCircle className="h-4 w-4" />;
      default: return <CheckCircle className="h-4 w-4" />;
    }
  };

  const groupedClauses = analysis?.clauses.reduce((acc, clause) => {
    if (!acc[clause.category]) acc[clause.category] = [];
    acc[clause.category].push(clause);
    return acc;
  }, {} as Record<string, ExtractedClause[]>);

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      <div className="text-center space-y-4">
        <div className="flex items-center justify-center space-x-2">
          <FileText className="h-8 w-8 text-blue-600" />
          <h1 className="text-3xl font-bold text-gray-900">Lease Document Analyzer</h1>
        </div>
        <p className="text-lg text-gray-600 max-w-2xl mx-auto">
          Transform complex legal lease documents into clear, understandable summaries. 
          Identify key clauses, financial obligations, and potential risks with AI-powered analysis.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Search className="h-5 w-5" />
            <span>Smart Document Analysis</span>
          </CardTitle>
          <CardDescription>
            Our AI scans lease documents to extract critical clauses, simplify legal language, 
            and highlight important terms you need to know before signing.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button 
            onClick={extractClauses}
            disabled={isAnalyzing}
            className="w-full md:w-auto flex items-center space-x-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold px-8 py-3 rounded-lg shadow-lg hover:shadow-xl transition-all duration-200"
            size="lg"
          >
            {isAnalyzing ? (
              <>
                <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></div>
                <span>Analyzing Lease Document...</span>
              </>
            ) : (
              <>
                <Zap className="h-5 w-5" />
                <span>Analyze Sample Lease</span>
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {analysis && (
        <div className="space-y-6">
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="overview">Quick Overview</TabsTrigger>
              <TabsTrigger value="clauses">Key Clauses</TabsTrigger>
              <TabsTrigger value="financials">Financial Summary</TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Document Analysis Summary</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid md:grid-cols-3 gap-6 text-center">
                    <div className="space-y-2">
                      <div className="text-3xl font-bold text-blue-600">{analysis.summary.totalClauses}</div>
                      <p className="text-gray-600">Key Clauses Identified</p>
                    </div>
                    <div className="space-y-2">
                      <div className="text-3xl font-bold text-red-600">{analysis.summary.highRiskClauses}</div>
                      <p className="text-gray-600">High-Risk Items</p>
                    </div>
                    <div className="space-y-2">
                      <div className="text-3xl font-bold text-green-600">{analysis.summary.keyFinancials.length}</div>
                      <p className="text-gray-600">Financial Terms</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <AlertTriangle className="h-5 w-5 text-red-600" />
                    <span>High-Risk Clauses Detected</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {analysis.clauses.filter(clause => clause.riskLevel === 'high').map((clause, index) => (
                      <div key={index} className="p-4 bg-red-50 border border-red-200 rounded-lg">
                        <div className="flex items-center space-x-2 mb-2">
                          <AlertTriangle className="h-4 w-4 text-red-600" />
                          <span className="font-semibold text-red-800">{clause.title}</span>
                        </div>
                        <p className="text-red-700 text-sm">{clause.simplifiedExplanation}</p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="clauses" className="space-y-6">
              {groupedClauses && Object.entries(groupedClauses).map(([category, clauses]) => {
                const IconComponent = clauses[0].icon;
                return (
                <Card key={category}>
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                      <IconComponent className="h-5 w-5" />
                      <span>{category} Terms</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {clauses.map((clause, index) => (
                      <div key={index} className="border rounded-lg p-4 space-y-3">
                        <div className="flex items-center justify-between">
                          <h3 className="font-semibold">{clause.title}</h3>
                          <Badge 
                            variant="outline" 
                            className={`${getRiskColor(clause.riskLevel)} flex items-center space-x-1`}
                          >
                            {getRiskIcon(clause.riskLevel)}
                            <span>{clause.riskLevel.toUpperCase()}</span>
                          </Badge>
                        </div>
                        
                        <div className="space-y-3">
                          <div>
                            <p className="text-sm font-medium text-gray-700 mb-1">Original Legal Text:</p>
                            <p className="text-sm text-gray-600 bg-gray-50 p-3 rounded italic">
                              "{clause.originalText}"
                            </p>
                          </div>
                          
                          <div>
                            <p className="text-sm font-medium text-gray-700 mb-1">Plain English Explanation:</p>
                            <p className="text-sm text-gray-800 bg-blue-50 p-3 rounded">
                              {clause.simplifiedExplanation}
                            </p>
                          </div>
                          
                          <div>
                            <p className="text-sm font-medium text-gray-700 mb-2">Key Details:</p>
                            <div className="flex flex-wrap gap-2">
                              {clause.keyFigures.map((figure, i) => (
                                <Badge key={i} variant="secondary" className="text-xs">
                                  {figure}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </CardContent>
                </Card>
                );
              })}
            </TabsContent>

            <TabsContent value="financials" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <DollarSign className="h-5 w-5" />
                    <span>Financial Obligations Summary</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid md:grid-cols-2 gap-6">
                    {analysis.summary.keyFinancials.map((financial, index) => (
                      <div key={index} className="flex items-center justify-between p-4 bg-green-50 border border-green-200 rounded-lg">
                        <span className="font-medium text-green-800">{financial.label}</span>
                        <span className="font-bold text-green-900 text-lg">{financial.amount}</span>
                      </div>
                    ))}
                  </div>
                  
                  <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                    <h4 className="font-semibold text-blue-800 mb-2">Total Move-in Costs:</h4>
                    <p className="text-blue-700">
                      First Month Rent ($1,800) + Security Deposit ($2,500) = <strong>$4,300 minimum</strong>
                    </p>
                    <p className="text-blue-600 text-sm mt-1">
                      Add pet fees ($300 each) if applicable
                    </p>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>

          {/* Disclaimer */}
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 flex items-start space-x-2">
            <AlertTriangle className="h-5 w-5 text-amber-600 mt-0.5" />
            <div className="text-sm text-amber-800">
              <p className="font-medium">Demo Disclaimer</p>
              <p>This demonstration uses a simulated lease document for portfolio purposes. 
              Real implementation would analyze uploaded PDF/document files with advanced NLP processing. 
              Always consult legal professionals for actual lease review.</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}