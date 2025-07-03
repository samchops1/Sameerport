import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Zap, TrendingDown, Lightbulb } from "lucide-react";

interface EnergyData {
  hvac: number;
  lighting: number;
  appliances: number;
  waterHeating: number;
  other: number;
}

interface OptimizationResult {
  currentUsage: number;
  projectedUsage: number;
  savings: number;
  savingsPercent: number;
  recommendations: {
    category: string;
    action: string;
    impact: string;
    priority: 'High' | 'Medium' | 'Low';
  }[];
  insights: string[];
}

const BASELINE_EFFICIENCY = {
  hvac: 0.85,
  lighting: 0.75,
  appliances: 0.80,
  waterHeating: 0.78,
  other: 0.70
};

export default function EnergyOptimizerDemo() {
  const [energyData, setEnergyData] = useState<EnergyData>({
    hvac: 2400,
    lighting: 800,
    appliances: 1200,
    waterHeating: 600,
    other: 400
  });
  
  const [result, setResult] = useState<OptimizationResult | null>(null);
  const [isOptimizing, setIsOptimizing] = useState(false);
  const [isLive, setIsLive] = useState(false);

  // Simulate live data updates
  useEffect(() => {
    if (!isLive) return;

    const interval = setInterval(() => {
      setEnergyData(prev => ({
        hvac: prev.hvac + (Math.random() - 0.5) * 50,
        lighting: prev.lighting + (Math.random() - 0.5) * 20,
        appliances: prev.appliances + (Math.random() - 0.5) * 30,
        waterHeating: prev.waterHeating + (Math.random() - 0.5) * 15,
        other: prev.other + (Math.random() - 0.5) * 10
      }));
    }, 2000);

    return () => clearInterval(interval);
  }, [isLive]);

  const optimizeEnergy = () => {
    setIsOptimizing(true);
    
    // Simulate AI processing delay
    setTimeout(() => {
      const currentTotal = Object.values(energyData).reduce((sum, val) => sum + val, 0);
      const recommendations: OptimizationResult['recommendations'] = [];
      const insights: string[] = [];
      
      let projectedSavings = 0;

      // HVAC Optimization
      if (energyData.hvac > 2000) {
        const hvacSavings = energyData.hvac * 0.15;
        projectedSavings += hvacSavings;
        recommendations.push({
          category: 'HVAC',
          action: 'Install smart thermostats and optimize scheduling',
          impact: `${hvacSavings.toFixed(0)} kWh/month saved`,
          priority: 'High'
        });
        insights.push('HVAC systems show high consumption patterns, indicating potential for smart scheduling optimization');
      }

      // Lighting Optimization
      if (energyData.lighting > 600) {
        const lightingSavings = energyData.lighting * 0.25;
        projectedSavings += lightingSavings;
        recommendations.push({
          category: 'Lighting',
          action: 'Upgrade to LED fixtures with motion sensors',
          impact: `${lightingSavings.toFixed(0)} kWh/month saved`,
          priority: 'Medium'
        });
        insights.push('Lighting consumption suggests opportunities for LED upgrades and automated controls');
      }

      // Appliance Optimization
      if (energyData.appliances > 1000) {
        const applianceSavings = energyData.appliances * 0.10;
        projectedSavings += applianceSavings;
        recommendations.push({
          category: 'Appliances',
          action: 'Implement smart power strips and Energy Star replacements',
          impact: `${applianceSavings.toFixed(0)} kWh/month saved`,
          priority: 'Medium'
        });
        insights.push('Appliance energy patterns indicate inefficient equipment or phantom loads');
      }

      // Water Heating Optimization  
      if (energyData.waterHeating > 500) {
        const waterSavings = energyData.waterHeating * 0.12;
        projectedSavings += waterSavings;
        recommendations.push({
          category: 'Water Heating',
          action: 'Install heat pump water heaters and improve insulation',
          impact: `${waterSavings.toFixed(0)} kWh/month saved`,
          priority: 'Low'
        });
      }

      // Peak Usage Analysis
      const peakHour = new Date().getHours();
      if (peakHour >= 16 && peakHour <= 20) {
        insights.push('Current analysis during peak hours (4-8 PM) - consider load shifting strategies');
      }

      // Seasonal Insights
      const month = new Date().getMonth();
      if (month >= 5 && month <= 8) { // Summer months
        insights.push('Summer cooling patterns detected - focus on HVAC efficiency improvements');
      } else if (month >= 11 || month <= 2) { // Winter months  
        insights.push('Winter heating patterns detected - prioritize insulation and heating system optimization');
      }

      const projectedTotal = currentTotal - projectedSavings;
      const savingsPercent = (projectedSavings / currentTotal) * 100;

      setResult({
        currentUsage: currentTotal,
        projectedUsage: projectedTotal,
        savings: projectedSavings,
        savingsPercent,
        recommendations,
        insights
      });

      setIsOptimizing(false);
    }, 2000);
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'High': return 'bg-red-500';
      case 'Medium': return 'bg-yellow-500';
      case 'Low': return 'bg-green-500';
      default: return 'bg-gray-500';
    }
  };

  const formatNumber = (num: number) => {
    return Math.round(num).toLocaleString();
  };

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h3 className="text-2xl font-bold mb-2">Energy Usage Optimizer</h3>
        <p className="text-gray-600 mb-4">
          Analyze energy consumption patterns and get AI-powered optimization recommendations
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Zap className="h-5 w-5" />
              Energy Consumption Data
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-2 mb-4">
              <Button
                onClick={() => setIsLive(!isLive)}
                variant={isLive ? "destructive" : "outline"}
                size="sm"
              >
                {isLive ? 'Stop Live Data' : 'Start Live Simulation'}
              </Button>
              {isLive && (
                <Badge variant="outline" className="text-green-600 border-green-600">
                  Live Data Active
                </Badge>
              )}
            </div>

            {Object.entries(energyData).map(([category, value]) => (
              <div key={category} className="space-y-2">
                <div className="flex justify-between items-center">
                  <label className="text-sm font-medium capitalize">
                    {category.replace(/([A-Z])/g, ' $1').trim()}:
                  </label>
                  <span className="text-sm text-gray-600">
                    {formatNumber(value)} kWh/month
                  </span>
                </div>
                <input
                  type="range"
                  min={category === 'hvac' ? 1000 : category === 'lighting' ? 200 : 100}
                  max={category === 'hvac' ? 4000 : category === 'lighting' ? 1500 : 2000}
                  value={value}
                  onChange={(e) => setEnergyData(prev => ({
                    ...prev,
                    [category]: parseInt(e.target.value)
                  }))}
                  disabled={isLive}
                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                />
              </div>
            ))}

            <div className="pt-4 border-t">
              <div className="flex justify-between items-center text-lg font-semibold">
                <span>Total Usage:</span>
                <span className="text-blue-600">
                  {formatNumber(Object.values(energyData).reduce((sum, val) => sum + val, 0))} kWh/month
                </span>
              </div>
            </div>

            <Button
              onClick={optimizeEnergy}
              disabled={isOptimizing}
              className="w-full flex items-center gap-2"
            >
              <Lightbulb className="h-4 w-4" />
              {isOptimizing ? 'Optimizing...' : 'Optimize Energy Usage'}
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingDown className="h-5 w-5" />
              Optimization Results
            </CardTitle>
          </CardHeader>
          <CardContent>
            {result ? (
              <div className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center p-4 bg-red-50 rounded-lg">
                    <div className="text-2xl font-bold text-red-600">
                      {formatNumber(result.currentUsage)}
                    </div>
                    <div className="text-sm text-red-600">Current kWh/month</div>
                  </div>
                  <div className="text-center p-4 bg-green-50 rounded-lg">
                    <div className="text-2xl font-bold text-green-600">
                      {formatNumber(result.projectedUsage)}
                    </div>
                    <div className="text-sm text-green-600">Projected kWh/month</div>
                  </div>
                </div>

                <div className="text-center p-4 bg-blue-50 rounded-lg">
                  <div className="text-3xl font-bold text-blue-600">
                    {result.savingsPercent.toFixed(1)}%
                  </div>
                  <div className="text-sm text-blue-600">
                    Potential Savings ({formatNumber(result.savings)} kWh/month)
                  </div>
                </div>

                <div className="space-y-3">
                  <strong>Optimization Recommendations:</strong>
                  {result.recommendations.map((rec, index) => (
                    <div key={index} className="border rounded-lg p-3 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="font-medium">{rec.category}</span>
                        <Badge className={`text-white ${getPriorityColor(rec.priority)}`}>
                          {rec.priority}
                        </Badge>
                      </div>
                      <p className="text-sm text-gray-700">{rec.action}</p>
                      <p className="text-sm text-green-600 font-medium">{rec.impact}</p>
                    </div>
                  ))}
                </div>

                {result.insights.length > 0 && (
                  <div className="bg-purple-50 border-l-4 border-purple-400 p-4 rounded">
                    <strong className="text-purple-800">AI Insights:</strong>
                    <ul className="mt-2 space-y-1">
                      {result.insights.map((insight, index) => (
                        <li key={index} className="text-purple-700 text-sm">
                          • {insight}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            ) : (
              <p className="text-gray-500 text-center py-8">
                Adjust energy consumption values and click "Optimize Energy Usage" to see recommendations
              </p>
            )}

            {isOptimizing && (
              <div className="flex items-center justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                <span className="ml-3 text-blue-600">Analyzing energy patterns...</span>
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
            Reduce operational costs and improve sustainability through AI-powered energy optimization
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <h4 className="font-semibold text-green-700 mb-2">Cost Reduction Benefits:</h4>
              <ul className="text-sm text-green-600 space-y-1">
                <li>• Cut energy costs by 20-30% through intelligent optimization recommendations</li>
                <li>• Reduce utility bills by up to $50,000 annually per property</li>
                <li>• Lower maintenance costs through predictive HVAC and lighting management</li>
                <li>• Minimize peak demand charges with smart load balancing</li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-teal-700 mb-2">Sustainability & Market Value:</h4>
              <ul className="text-sm text-teal-600 space-y-1">
                <li>• Achieve LEED certification and green building standards</li>
                <li>• Increase property value by 3-5% through energy efficiency improvements</li>
                <li>• Attract environmentally conscious tenants with sustainability features</li>
                <li>• Meet regulatory requirements and carbon reduction goals</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>

      <p className="text-xs text-gray-500 text-center">
        <em>Energy optimization based on pattern recognition algorithms for demonstration purposes. Real implementations integrate with IoT sensors and building management systems.</em>
      </p>
    </div>
  );
}