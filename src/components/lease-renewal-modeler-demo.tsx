import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { TrendingUp, DollarSign, User, Calendar } from "lucide-react";

interface ResidentContext {
  currentRent: number;
  satisfaction: 'high' | 'medium' | 'low';
  marketGrowth: number;
  tenure: number;
}

interface RenewalAnalysis {
  probability: number;
  rationale: string[];
  whatIfScenarios: Array<{
    increase: number;
    probability: number;
  }>;
}

export default function LeaseRenewalModelerDemo() {
  const [residentContext] = useState<ResidentContext>({
    currentRent: 1800,
    satisfaction: 'high',
    marketGrowth: 0.04, // 4%
    tenure: 3
  });

  const [proposedIncrease, setProposedIncrease] = useState(5);
  const [newRent, setNewRent] = useState(1890);
  const [analysis, setAnalysis] = useState<RenewalAnalysis | null>(null);

  useEffect(() => {
    const calculatedNewRent = residentContext.currentRent * (1 + proposedIncrease / 100);
    setNewRent(Math.round(calculatedNewRent * 100) / 100);
  }, [proposedIncrease, residentContext.currentRent]);

  const estimateRenewalProbability = (
    currentRent: number,
    proposedIncreasePercent: number,
    satisfaction: string,
    marketGrowth: number,
    tenure: number
  ): RenewalAnalysis => {
    let probability = 90; // Base high probability for a good resident
    const effectiveIncrease = proposedIncreasePercent / 100;
    const rationale: string[] = [];

    // Factor 1: Rent Increase vs. Market Growth
    if (effectiveIncrease > marketGrowth * 1.5) {
      probability -= 30;
      rationale.push(`Proposed increase (${(effectiveIncrease * 100).toFixed(1)}%) is significantly above market growth (${(marketGrowth * 100).toFixed(1)}%).`);
    } else if (effectiveIncrease > marketGrowth * 1.1) {
      probability -= 15;
      rationale.push(`Proposed increase (${(effectiveIncrease * 100).toFixed(1)}%) is slightly above market growth (${(marketGrowth * 100).toFixed(1)}%).`);
    } else if (effectiveIncrease < marketGrowth * 0.5) {
      probability += 5;
      rationale.push(`Proposed increase (${(effectiveIncrease * 100).toFixed(1)}%) is below market growth (${(marketGrowth * 100).toFixed(1)}%), which is favorable for the resident.`);
    } else {
      rationale.push(`Proposed increase (${(effectiveIncrease * 100).toFixed(1)}%) aligns well with market growth (${(marketGrowth * 100).toFixed(1)}%).`);
    }

    // Factor 2: Resident Satisfaction
    switch (satisfaction) {
      case 'high':
        probability += 10;
        rationale.push('High resident satisfaction indicates strong likelihood of renewal.');
        break;
      case 'medium':
        probability -= 5;
        rationale.push('Medium satisfaction suggests some concerns that could affect renewal decision.');
        break;
      case 'low':
        probability -= 20;
        rationale.push('Low satisfaction significantly increases churn risk.');
        break;
    }

    // Factor 3: Resident Tenure
    if (tenure >= 3) {
      probability += 10;
      rationale.push(`Long tenure (${tenure} years) indicates resident loyalty and stability.`);
    } else if (tenure >= 1) {
      probability += 5;
      rationale.push(`Moderate tenure (${tenure} year${tenure > 1 ? 's' : ''}) shows some established connection to the property.`);
    } else {
      probability -= 10;
      rationale.push(`Short tenure (${tenure} year${tenure > 1 ? 's' : ''}) indicates higher mobility risk.`);
    }

    // Factor 4: Absolute rent increase amount
    const increaseAmount = currentRent * effectiveIncrease;
    if (increaseAmount > 150) {
      probability -= 10;
      rationale.push(`Large dollar increase ($${increaseAmount.toFixed(0)}) may create sticker shock.`);
    } else if (increaseAmount < 50) {
      probability += 5;
      rationale.push(`Modest dollar increase ($${increaseAmount.toFixed(0)}) is more palatable.`);
    }

    // Ensure probability stays within realistic bounds
    probability = Math.max(10, Math.min(95, probability));

    // Generate what-if scenarios
    const whatIfScenarios = [
      { increase: 0, probability: Math.min(95, probability + 15) },
      { increase: 3, probability: Math.min(95, probability + 10) },
      { increase: 7, probability: Math.max(15, probability - 20) },
      { increase: 10, probability: Math.max(10, probability - 35) }
    ].filter(scenario => scenario.increase !== proposedIncreasePercent);

    return {
      probability: Math.round(probability),
      rationale,
      whatIfScenarios: whatIfScenarios.slice(0, 3)
    };
  };

  const analyzeRenewal = () => {
    const result = estimateRenewalProbability(
      residentContext.currentRent,
      proposedIncrease,
      residentContext.satisfaction,
      residentContext.marketGrowth,
      residentContext.tenure
    );
    setAnalysis(result);
  };

  const getProbabilityColor = (prob: number) => {
    if (prob >= 80) return 'bg-green-100 text-green-800';
    if (prob >= 60) return 'bg-yellow-100 text-yellow-800';
    return 'bg-red-100 text-red-800';
  };

  const getProbabilityLabel = (prob: number) => {
    if (prob >= 80) return 'High';
    if (prob >= 60) return 'Medium';
    return 'Low';
  };

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h3 className="text-2xl font-bold mb-2">Smart Lease Renewal Scenario Modeler</h3>
        <p className="text-gray-600 mb-4">
          Optimize renewals by modeling the impact of rent increases on renewal probability
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Input Section */}
        <Card>
          <CardHeader>
            <CardTitle>Resident & Market Context</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-2">
                  <DollarSign className="h-4 w-4 text-green-600" />
                  <span className="font-medium">Current Monthly Rent:</span>
                </div>
                <span className="font-bold">${residentContext.currentRent.toFixed(2)}</span>
              </div>

              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-2">
                  <User className="h-4 w-4 text-blue-600" />
                  <span className="font-medium">Resident Satisfaction:</span>
                </div>
                <Badge className={residentContext.satisfaction === 'high' ? 'bg-green-100 text-green-800' : 
                                residentContext.satisfaction === 'medium' ? 'bg-yellow-100 text-yellow-800' : 
                                'bg-red-100 text-red-800'}>
                  {residentContext.satisfaction.charAt(0).toUpperCase() + residentContext.satisfaction.slice(1)}
                </Badge>
              </div>

              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-purple-600" />
                  <span className="font-medium">Market Rent Growth (12mo):</span>
                </div>
                <span className="font-bold">{(residentContext.marketGrowth * 100).toFixed(1)}%</span>
              </div>

              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-orange-600" />
                  <span className="font-medium">Resident Tenure:</span>
                </div>
                <span className="font-bold">{residentContext.tenure} Years</span>
              </div>
            </div>

            <div className="pt-4 border-t">
              <h4 className="font-semibold mb-3">Set Proposed Rent Increase:</h4>
              
              <div className="space-y-3">
                <div>
                  <label className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium">Proposed % Increase:</span>
                    <span className="text-lg font-bold text-blue-600">{proposedIncrease}%</span>
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="10"
                    step="0.5"
                    value={proposedIncrease}
                    onChange={(e) => setProposedIncrease(parseFloat(e.target.value))}
                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider"
                  />
                  <div className="flex justify-between text-xs text-gray-500 mt-1">
                    <span>0%</span>
                    <span>5%</span>
                    <span>10%</span>
                  </div>
                </div>

                <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg border-l-4 border-blue-400">
                  <span className="font-medium">Calculated New Rent:</span>
                  <span className="text-xl font-bold text-blue-700">${newRent.toFixed(2)}</span>
                </div>
              </div>

              <Button onClick={analyzeRenewal} className="w-full mt-4">
                <TrendingUp className="h-4 w-4 mr-2" />
                Analyze Renewal Impact
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Results Section */}
        <Card>
          <CardHeader>
            <CardTitle>AI Renewal Analysis</CardTitle>
          </CardHeader>
          <CardContent>
            {!analysis ? (
              <div className="text-center py-8 text-gray-500">
                <TrendingUp className="h-12 w-12 mx-auto mb-3 text-gray-400" />
                <p>Click "Analyze Renewal Impact" to see AI prediction</p>
              </div>
            ) : (
              <div className="space-y-6">
                {/* Probability Result */}
                <div className="text-center p-6 bg-gray-50 rounded-lg">
                  <div className="text-3xl font-bold text-gray-800 mb-2">{analysis.probability}%</div>
                  <Badge className={getProbabilityColor(analysis.probability)} variant="secondary">
                    {getProbabilityLabel(analysis.probability)} Renewal Probability
                  </Badge>
                  <div className="text-sm text-gray-600 mt-2">
                    At proposed {proposedIncrease}% increase
                  </div>
                </div>

                {/* Rationale */}
                <div className="bg-blue-50 border-l-4 border-blue-400 p-4 rounded">
                  <h4 className="font-semibold text-blue-800 mb-2">AI Rationale:</h4>
                  <ul className="space-y-1">
                    {analysis.rationale.map((reason, index) => (
                      <li key={index} className="text-blue-700 text-sm">
                        • {reason}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* What-If Scenarios */}
                <div>
                  <h4 className="font-semibold mb-3">What-If Scenarios:</h4>
                  <div className="space-y-2">
                    {analysis.whatIfScenarios.map((scenario, index) => (
                      <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <span className="text-sm">
                          If {scenario.increase}% increase:
                        </span>
                        <div className="flex items-center gap-2">
                          <span className="font-bold">{scenario.probability}%</span>
                          <Badge 
                            className={getProbabilityColor(scenario.probability)} 
                            variant="outline"
                          >
                            {getProbabilityLabel(scenario.probability)}
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Business Impact Section */}
      <Card className="bg-gradient-to-br from-green-50 to-teal-50 border-green-200">
        <CardHeader>
          <CardTitle className="text-green-800">Business Impact</CardTitle>
          <CardDescription className="text-green-600">
            Optimize rental revenue and minimize vacancy risks through data-driven renewal strategies
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <h4 className="font-semibold text-green-700 mb-2">Revenue Optimization Benefits:</h4>
              <ul className="text-sm text-green-600 space-y-1">
                <li>• Maximize rental income with AI-powered price optimization strategies</li>
                <li>• Increase renewal rates by 25% through personalized rental scenarios</li>
                <li>• Prevent $2.3M+ revenue loss through predictive churn modeling</li>
                <li>• Balance rent growth with tenant retention for sustainable profitability</li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-teal-700 mb-2">Strategic Advantages:</h4>
              <ul className="text-sm text-teal-600 space-y-1">
                <li>• Reduce vacancy costs by 40% with data-driven renewal timing</li>
                <li>• Optimize lease terms based on market conditions and tenant profiles</li>
                <li>• Automate complex renewal negotiations with scenario modeling</li>
                <li>• Improve property manager efficiency through intelligent recommendations</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="text-center">
        <p className="text-sm text-gray-500 italic">
          <em>Disclaimer: Analysis based on simulated data and a simplified rule-based AI model for demonstration purposes.</em>
        </p>
      </div>
    </div>
  );
}