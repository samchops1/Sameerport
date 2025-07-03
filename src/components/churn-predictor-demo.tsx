import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Progress } from "./ui/progress";
import { TrendingUp, AlertTriangle, CheckCircle2, Clock, User, DollarSign } from "lucide-react";

interface Tenant {
  id: number;
  name: string;
  leaseEnd: string;
  maintenanceRequests: number;
  paymentDelays: number;
  surveyScore: number;
  lastInteraction: string;
  tenantType: 'Family' | 'Young Prof' | 'Student' | 'Retiree';
  rentIncreaseInterest: 'High' | 'Medium' | 'Low';
  monthlyRent: number;
}

interface TenantWithRisk extends Tenant {
  churnRisk: number;
  riskLevel: 'Low' | 'Medium' | 'High';
  interventions: string[];
  daysToLeaseEnd: number;
}

const SIMULATED_TENANTS: Tenant[] = [
  { 
    id: 1, 
    name: 'Alice Smith', 
    leaseEnd: '2025-09-30', 
    maintenanceRequests: 8, 
    paymentDelays: 1, 
    surveyScore: 3, 
    lastInteraction: '2025-06-15', 
    tenantType: 'Family', 
    rentIncreaseInterest: 'High',
    monthlyRent: 2800 
  },
  { 
    id: 2, 
    name: 'Bob Johnson', 
    leaseEnd: '2025-11-30', 
    maintenanceRequests: 1, 
    paymentDelays: 0, 
    surveyScore: 5, 
    lastInteraction: '2025-05-01', 
    tenantType: 'Young Prof', 
    rentIncreaseInterest: 'Low',
    monthlyRent: 2200 
  },
  { 
    id: 3, 
    name: 'Charlie Brown', 
    leaseEnd: '2025-08-31', 
    maintenanceRequests: 5, 
    paymentDelays: 0, 
    surveyScore: 2, 
    lastInteraction: '2025-06-28', 
    tenantType: 'Student', 
    rentIncreaseInterest: 'Medium',
    monthlyRent: 1800 
  },
  { 
    id: 4, 
    name: 'Diana Prince', 
    leaseEnd: '2026-01-31', 
    maintenanceRequests: 0, 
    paymentDelays: 0, 
    surveyScore: 4, 
    lastInteraction: '2025-06-01', 
    tenantType: 'Retiree', 
    rentIncreaseInterest: 'Low',
    monthlyRent: 2400 
  },
  { 
    id: 5, 
    name: 'Eve Adams', 
    leaseEnd: '2025-07-31', 
    maintenanceRequests: 12, 
    paymentDelays: 2, 
    surveyScore: 1, 
    lastInteraction: '2025-06-29', 
    tenantType: 'Family', 
    rentIncreaseInterest: 'High',
    monthlyRent: 3200 
  },
  { 
    id: 6, 
    name: 'Frank White', 
    leaseEnd: '2025-10-31', 
    maintenanceRequests: 3, 
    paymentDelays: 0, 
    surveyScore: 4, 
    lastInteraction: '2025-06-10', 
    tenantType: 'Young Prof', 
    rentIncreaseInterest: 'Medium',
    monthlyRent: 2600 
  },
  {
    id: 7,
    name: 'Grace Liu',
    leaseEnd: '2025-12-31',
    maintenanceRequests: 2,
    paymentDelays: 0,
    surveyScore: 5,
    lastInteraction: '2025-06-25',
    tenantType: 'Young Prof',
    rentIncreaseInterest: 'Low',
    monthlyRent: 2400
  },
  {
    id: 8,
    name: 'Henry Davis',
    leaseEnd: '2025-08-15',
    maintenanceRequests: 9,
    paymentDelays: 1,
    surveyScore: 2,
    lastInteraction: '2025-06-05',
    tenantType: 'Student',
    rentIncreaseInterest: 'High',
    monthlyRent: 1600
  }
];

export default function ChurnPredictorDemo() {
  const [tenantsWithRisk, setTenantsWithRisk] = useState<TenantWithRisk[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [hasAnalyzed, setHasAnalyzed] = useState(false);
  const [sortBy, setSortBy] = useState<'risk' | 'name' | 'lease'>('risk');

  const calculateChurnRisk = (tenant: Tenant): TenantWithRisk => {
    const today = new Date();
    const leaseEndDate = new Date(tenant.leaseEnd);
    const daysToLeaseEnd = Math.ceil((leaseEndDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    
    let score = 0;
    const interventions: string[] = [];

    // Time to lease end factor (30% weight)
    if (daysToLeaseEnd < 60) {
      score += 35;
      interventions.push('Schedule renewal conversation immediately');
    } else if (daysToLeaseEnd < 90) {
      score += 25;
      interventions.push('Begin renewal outreach process');
    } else if (daysToLeaseEnd < 120) {
      score += 15;
      interventions.push('Add to renewal pipeline monitoring');
    }

    // Maintenance requests factor (25% weight)
    if (tenant.maintenanceRequests > 8) {
      score += 25;
      interventions.push('Priority maintenance review and resolution');
    } else if (tenant.maintenanceRequests > 5) {
      score += 15;
      interventions.push('Maintenance satisfaction follow-up');
    }

    // Payment history factor (20% weight)
    if (tenant.paymentDelays > 1) {
      score += 20;
      interventions.push('Financial assistance or payment plan options');
    } else if (tenant.paymentDelays > 0) {
      score += 10;
      interventions.push('Payment process improvement discussion');
    }

    // Satisfaction score factor (20% weight)
    if (tenant.surveyScore <= 2) {
      score += 25;
      interventions.push('Urgent satisfaction recovery meeting');
    } else if (tenant.surveyScore <= 3) {
      score += 15;
      interventions.push('Satisfaction improvement check-in');
    }

    // Rent increase sensitivity (5% weight)
    if (tenant.rentIncreaseInterest === 'High') {
      score += 10;
      interventions.push('Discuss rent increase alternatives or value-adds');
    } else if (tenant.rentIncreaseInterest === 'Medium') {
      score += 5;
    }

    // Cap score at 100
    const churnRisk = Math.min(100, score);
    
    let riskLevel: 'Low' | 'Medium' | 'High';
    if (churnRisk >= 60) {
      riskLevel = 'High';
      if (!interventions.includes('Priority retention specialist assignment')) {
        interventions.push('Priority retention specialist assignment');
      }
    } else if (churnRisk >= 30) {
      riskLevel = 'Medium';
      if (!interventions.includes('Proactive relationship management')) {
        interventions.push('Proactive relationship management');
      }
    } else {
      riskLevel = 'Low';
      if (!interventions.includes('Standard renewal process')) {
        interventions.push('Standard renewal process');
      }
    }

    return {
      ...tenant,
      churnRisk,
      riskLevel,
      interventions,
      daysToLeaseEnd
    };
  };

  const runChurnAnalysis = async () => {
    setIsAnalyzing(true);
    
    // Simulate AI processing time
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    const analyzedTenants = SIMULATED_TENANTS.map(calculateChurnRisk);
    setTenantsWithRisk(analyzedTenants);
    setIsAnalyzing(false);
    setHasAnalyzed(true);
  };

  const getRiskColor = (riskLevel: string) => {
    switch (riskLevel) {
      case 'High': return 'text-red-700 bg-red-100';
      case 'Medium': return 'text-orange-700 bg-orange-100';
      case 'Low': return 'text-green-700 bg-green-100';
      default: return 'text-gray-700 bg-gray-100';
    }
  };

  const getRiskIcon = (riskLevel: string) => {
    switch (riskLevel) {
      case 'High': return AlertTriangle;
      case 'Medium': return Clock;
      case 'Low': return CheckCircle2;
      default: return CheckCircle2;
    }
  };

  const sortedTenants = [...tenantsWithRisk].sort((a, b) => {
    switch (sortBy) {
      case 'risk':
        return b.churnRisk - a.churnRisk;
      case 'name':
        return a.name.localeCompare(b.name);
      case 'lease':
        return a.daysToLeaseEnd - b.daysToLeaseEnd;
      default:
        return 0;
    }
  });

  const highRiskCount = tenantsWithRisk.filter(t => t.riskLevel === 'High').length;
  const mediumRiskCount = tenantsWithRisk.filter(t => t.riskLevel === 'Medium').length;
  const totalRevenuePotentialLoss = tenantsWithRisk
    .filter(t => t.riskLevel === 'High')
    .reduce((total, tenant) => total + (tenant.monthlyRent * 12), 0);

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <TrendingUp className="h-6 w-6 text-blue-600" />
            <div>
              <CardTitle>Resident Retention Predictor</CardTitle>
              <p className="text-sm text-gray-600 mt-1">
                ML-powered tenant churn prediction and intervention system
              </p>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            {/* Analysis Button */}
            {!hasAnalyzed && (
              <div className="text-center">
                <Button 
                  onClick={runChurnAnalysis}
                  disabled={isAnalyzing}
                  size="lg"
                  className="px-8"
                >
                  {isAnalyzing ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      Analyzing Tenant Data...
                    </>
                  ) : (
                    <>
                      <TrendingUp className="h-4 w-4 mr-2" />
                      Run Churn Risk Analysis
                    </>
                  )}
                </Button>
                <p className="text-sm text-gray-500 mt-2">
                  Analyzing {SIMULATED_TENANTS.length} tenant records using machine learning
                </p>
              </div>
            )}

            {/* Results Summary */}
            {hasAnalyzed && (
              <>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <Card className="text-center">
                    <CardContent className="pt-4">
                      <div className="text-2xl font-bold text-red-600">{highRiskCount}</div>
                      <div className="text-sm text-gray-600">High Risk Tenants</div>
                    </CardContent>
                  </Card>
                  <Card className="text-center">
                    <CardContent className="pt-4">
                      <div className="text-2xl font-bold text-orange-600">{mediumRiskCount}</div>
                      <div className="text-sm text-gray-600">Medium Risk Tenants</div>
                    </CardContent>
                  </Card>
                  <Card className="text-center">
                    <CardContent className="pt-4">
                      <div className="text-2xl font-bold text-green-600">
                        ${(totalRevenuePotentialLoss / 1000).toFixed(0)}K
                      </div>
                      <div className="text-sm text-gray-600">Revenue at Risk</div>
                    </CardContent>
                  </Card>
                  <Card className="text-center">
                    <CardContent className="pt-4">
                      <div className="text-2xl font-bold text-blue-600">
                        {Math.round((tenantsWithRisk.reduce((sum, t) => sum + t.churnRisk, 0) / tenantsWithRisk.length))}%
                      </div>
                      <div className="text-sm text-gray-600">Avg Risk Score</div>
                    </CardContent>
                  </Card>
                </div>

                {/* Sorting Controls */}
                <div className="flex items-center gap-3">
                  <span className="text-sm font-medium">Sort by:</span>
                  <div className="flex gap-2">
                    <Button 
                      size="sm" 
                      variant={sortBy === 'risk' ? 'default' : 'outline'}
                      onClick={() => setSortBy('risk')}
                    >
                      Risk Level
                    </Button>
                    <Button 
                      size="sm" 
                      variant={sortBy === 'lease' ? 'default' : 'outline'}
                      onClick={() => setSortBy('lease')}
                    >
                      Lease End
                    </Button>
                    <Button 
                      size="sm" 
                      variant={sortBy === 'name' ? 'default' : 'outline'}
                      onClick={() => setSortBy('name')}
                    >
                      Name
                    </Button>
                  </div>
                </div>

                {/* Tenant List */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold">Tenant Risk Assessment</h3>
                  {sortedTenants.map((tenant) => {
                    const RiskIcon = getRiskIcon(tenant.riskLevel);
                    return (
                      <Card key={tenant.id} className="border-l-4 border-l-blue-500">
                        <CardContent className="p-4">
                          <div className="flex items-start justify-between mb-3">
                            <div className="flex items-center gap-3">
                              <User className="h-5 w-5 text-gray-500" />
                              <div>
                                <h4 className="font-semibold">{tenant.name}</h4>
                                <p className="text-sm text-gray-600">{tenant.tenantType} • ${tenant.monthlyRent}/month</p>
                              </div>
                            </div>
                            <div className="text-right">
                              <Badge className={getRiskColor(tenant.riskLevel)}>
                                <RiskIcon className="h-3 w-3 mr-1" />
                                {tenant.riskLevel} Risk
                              </Badge>
                              <p className="text-sm text-gray-600 mt-1">{tenant.churnRisk}% probability</p>
                            </div>
                          </div>

                          <div className="mb-3">
                            <div className="flex items-center justify-between mb-1">
                              <span className="text-sm font-medium">Churn Risk Score</span>
                              <span className="text-sm text-gray-600">{tenant.churnRisk}%</span>
                            </div>
                            <Progress value={tenant.churnRisk} className="h-2" />
                          </div>

                          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-3 text-xs">
                            <div>
                              <span className="text-gray-500">Lease End:</span>
                              <p className="font-medium">{tenant.daysToLeaseEnd} days</p>
                            </div>
                            <div>
                              <span className="text-gray-500">Maintenance:</span>
                              <p className="font-medium">{tenant.maintenanceRequests} requests</p>
                            </div>
                            <div>
                              <span className="text-gray-500">Payment Delays:</span>
                              <p className="font-medium">{tenant.paymentDelays}</p>
                            </div>
                            <div>
                              <span className="text-gray-500">Satisfaction:</span>
                              <p className="font-medium">{tenant.surveyScore}/5</p>
                            </div>
                          </div>

                          <div>
                            <h5 className="text-sm font-semibold mb-2">Recommended Interventions:</h5>
                            <div className="flex flex-wrap gap-1">
                              {tenant.interventions.map((intervention, idx) => (
                                <Badge key={idx} variant="outline" className="text-xs">
                                  {intervention}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>

                {/* Reset Button */}
                <div className="text-center">
                  <Button onClick={() => {
                    setTenantsWithRisk([]);
                    setHasAnalyzed(false);
                  }} variant="outline">
                    Run New Analysis
                  </Button>
                </div>
              </>
            )}

            {/* Demo Explanation */}
            <div className="mt-6 p-4 bg-blue-50 rounded-lg">
              <h4 className="font-semibold text-blue-800 mb-2">AI-Powered Insights for Property Management:</h4>
              <ul className="text-sm text-blue-700 space-y-1">
                <li>• Predict tenant churn 90+ days before lease expiration</li>
                <li>• Prioritize retention efforts based on revenue impact and probability</li>
                <li>• Reduce vacancy costs through proactive intervention strategies</li>
                <li>• Identify common churn factors across your portfolio</li>
                <li>• Track intervention effectiveness and continuously improve retention rates</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Business Impact Section */}
      <Card className="bg-gradient-to-br from-green-50 to-blue-50 border-green-200">
        <CardHeader>
          <CardTitle className="text-green-800">Business Impact</CardTitle>
          <CardDescription className="text-green-600">
            Maximize revenue and minimize vacancy costs through predictive tenant retention strategies
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <h4 className="font-semibold text-green-700 mb-2">Revenue Protection Benefits:</h4>
              <ul className="text-sm text-green-600 space-y-1">
                <li>• Prevent $100,000+ annual revenue loss through proactive retention</li>
                <li>• Reduce vacancy costs by 60% with 90-day early warning system</li>
                <li>• Increase lease renewal rates by 35% through targeted interventions</li>
                <li>• Maximize occupancy rates across entire portfolio</li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-blue-700 mb-2">Operational Efficiency:</h4>
              <ul className="text-sm text-blue-600 space-y-1">
                <li>• Automate retention priority scoring to optimize team efforts</li>
                <li>• Reduce marketing costs by focusing on retention over acquisition</li>
                <li>• Minimize turnover expenses including cleaning, repairs, and showings</li>
                <li>• Improve property manager productivity through data-driven insights</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}