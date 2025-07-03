import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Target, TrendingUp } from "lucide-react";

interface LeadData {
  bedrooms: number;
  maxBudget: number;
  moveInDays: number;
  hasPets: boolean;
  amenities: string[];
  creditScore: 'excellent' | 'good' | 'fair' | 'poor';
}

interface QualificationResult {
  status: 'Hot Lead' | 'Warm Lead' | 'Cold Lead';
  score: number;
  persona: string;
  rationale: string[];
}

export default function LeadQualifierDemo() {
  const [leadData, setLeadData] = useState<LeadData>({
    bedrooms: 1,
    maxBudget: 2000,
    moveInDays: 60,
    hasPets: false,
    amenities: [],
    creditScore: 'good'
  });
  
  const [result, setResult] = useState<QualificationResult | null>(null);
  const [isQualifying, setIsQualifying] = useState(false);

  const qualifyLead = () => {
    setIsQualifying(true);
    
    // Simulate processing delay
    setTimeout(() => {
      let leadScore = 0;
      const rationale: string[] = [];
      let persona = 'General Prospect';

      // Move-in Date Urgency
      if (leadData.moveInDays <= 30) {
        leadScore += 40;
        rationale.push('Desired move-in date is immediate (within 30 days)');
        persona = 'Urgent Seeker';
      } else if (leadData.moveInDays <= 60) {
        leadScore += 25;
        rationale.push('Desired move-in date is relatively soon (within 60 days)');
      } else if (leadData.moveInDays <= 90) {
        leadScore += 10;
        rationale.push('Desired move-in date is within 90 days');
      }

      // Budget Analysis
      if (leadData.maxBudget >= 2000 && leadData.bedrooms >= 2) {
        leadScore += 25;
        rationale.push('Budget aligns well with larger unit requirements');
      } else if (leadData.maxBudget >= 1500 && leadData.bedrooms === 1) {
        leadScore += 20;
        rationale.push('Budget aligns well with 1-bedroom unit requirements');
      } else if (leadData.maxBudget < 1200) {
        leadScore -= 10;
        rationale.push('Budget may be challenging for typical units');
      } else {
        rationale.push('Budget seems reasonable for desired bedrooms');
      }

      // Pet Factor
      if (leadData.hasPets) {
        if (leadData.amenities.includes('Pet Park')) {
          leadScore += 15;
          rationale.push('Seeks pet-friendly amenities (Pet Park)');
          persona = 'Pet Owner';
        } else {
          leadScore += 5;
          rationale.push('Has pets, indicating need for pet-friendly policies');
        }
      }

      // Amenities Match
      if (leadData.amenities.length > 0) {
        if (leadData.amenities.includes('Gym') && leadData.amenities.includes('Pool')) {
          leadScore += 10;
          rationale.push('High interest in fitness and leisure amenities');
          if (leadData.bedrooms <= 2) persona = 'Active Professional';
        }
        if (leadData.amenities.includes('Co-working Space')) {
          leadScore += 5;
          rationale.push('Values productivity and work-from-home facilities');
          if (leadData.bedrooms === 1) persona = 'Remote Worker';
        }
        if (leadData.amenities.includes('Package Lockers')) {
          leadScore += 3;
          rationale.push('Prioritizes convenience for package delivery');
        }
      }

      // Credit Score Impact
      switch (leadData.creditScore) {
        case 'excellent':
          leadScore += 20;
          rationale.push('Excellent credit score indicates strong financial standing');
          break;
        case 'good':
          leadScore += 10;
          rationale.push('Good credit score');
          break;
        case 'fair':
          leadScore -= 5;
          rationale.push('Fair credit score may require closer review');
          break;
        case 'poor':
          leadScore -= 20;
          rationale.push('Poor credit score indicates high risk');
          break;
      }

      // Bedroom Specific Logic
      if (leadData.bedrooms === 3) {
        if (leadData.maxBudget < 2500) {
          leadScore -= 5;
          rationale.push('Budget might be challenging for larger 3+ bedroom units');
        } else {
          leadScore += 5;
          rationale.push('Seeking larger unit (3+ bedrooms)');
          persona = 'Larger Family';
        }
      } else if (leadData.bedrooms === 1) {
        if (leadData.maxBudget > 2200) {
          leadScore -= 3;
          rationale.push('High budget for 1-bedroom, might consider premium options');
        }
        if (persona === 'General Prospect') persona = 'Single Professional';
      }

      // Cap score between 0 and 100
      leadScore = Math.max(0, Math.min(100, leadScore));

      let status: 'Hot Lead' | 'Warm Lead' | 'Cold Lead';
      if (leadScore >= 80) {
        status = 'Hot Lead';
      } else if (leadScore >= 50) {
        status = 'Warm Lead';
      } else {
        status = 'Cold Lead';
      }

      setResult({
        status,
        score: leadScore,
        persona,
        rationale
      });

      setIsQualifying(false);
    }, 1500);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Hot Lead': return 'bg-green-500';
      case 'Warm Lead': return 'bg-yellow-500';
      case 'Cold Lead': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  const toggleAmenity = (amenity: string) => {
    setLeadData(prev => ({
      ...prev,
      amenities: prev.amenities.includes(amenity)
        ? prev.amenities.filter(a => a !== amenity)
        : [...prev.amenities, amenity]
    }));
  };

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h3 className="text-2xl font-bold mb-2">Smart Lead Qualifier</h3>
        <p className="text-gray-600 mb-4">
          Prioritize your prospects and close more leases with AI-powered lead scoring
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="h-5 w-5" />
              Lead Details
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <label className="block text-sm font-medium mb-2">Desired Bedrooms:</label>
              <div className="flex gap-4">
                {[1, 2, 3].map(num => (
                  <label key={num} className="flex items-center">
                    <input
                      type="radio"
                      name="bedrooms"
                      value={num}
                      checked={leadData.bedrooms === num}
                      onChange={(e) => setLeadData(prev => ({ ...prev, bedrooms: parseInt(e.target.value) }))}
                      className="mr-2"
                    />
                    {num === 3 ? '3+' : num}
                  </label>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Max Monthly Budget ($):</label>
              <input
                type="number"
                value={leadData.maxBudget}
                onChange={(e) => setLeadData(prev => ({ ...prev, maxBudget: parseInt(e.target.value) }))}
                min={500}
                step={50}
                className="w-full p-2 border border-gray-300 rounded-lg"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Desired Move-in (days from now):</label>
              <input
                type="number"
                value={leadData.moveInDays}
                onChange={(e) => setLeadData(prev => ({ ...prev, moveInDays: parseInt(e.target.value) }))}
                min={0}
                className="w-full p-2 border border-gray-300 rounded-lg"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Has Pets?</label>
              <div className="flex gap-4">
                <label className="flex items-center">
                  <input
                    type="radio"
                    name="pets"
                    checked={leadData.hasPets}
                    onChange={() => setLeadData(prev => ({ ...prev, hasPets: true }))}
                    className="mr-2"
                  />
                  Yes
                </label>
                <label className="flex items-center">
                  <input
                    type="radio"
                    name="pets"
                    checked={!leadData.hasPets}
                    onChange={() => setLeadData(prev => ({ ...prev, hasPets: false }))}
                    className="mr-2"
                  />
                  No
                </label>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Preferred Amenities:</label>
              <div className="grid grid-cols-2 gap-2">
                {['Gym', 'Pool', 'Co-working Space', 'Pet Park', 'Package Lockers'].map(amenity => (
                  <label key={amenity} className="flex items-center">
                    <input
                      type="checkbox"
                      checked={leadData.amenities.includes(amenity)}
                      onChange={() => toggleAmenity(amenity)}
                      className="mr-2"
                    />
                    {amenity}
                  </label>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Credit Score:</label>
              <div className="grid grid-cols-2 gap-2">
                {(['excellent', 'good', 'fair', 'poor'] as const).map(score => (
                  <label key={score} className="flex items-center">
                    <input
                      type="radio"
                      name="credit"
                      value={score}
                      checked={leadData.creditScore === score}
                      onChange={(e) => setLeadData(prev => ({ ...prev, creditScore: e.target.value as any }))}
                      className="mr-2"
                    />
                    {score.charAt(0).toUpperCase() + score.slice(1)}
                  </label>
                ))}
              </div>
            </div>

            <Button
              onClick={qualifyLead}
              disabled={isQualifying}
              className="w-full flex items-center gap-2"
            >
              <TrendingUp className="h-4 w-4" />
              {isQualifying ? 'Qualifying...' : 'Qualify Lead'}
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Qualification Results</CardTitle>
          </CardHeader>
          <CardContent>
            {result ? (
              <div className="space-y-4">
                <div>
                  <strong>Qualification Status:</strong>
                  <Badge className={`ml-2 text-white ${getStatusColor(result.status)}`}>
                    {result.status}
                  </Badge>
                </div>

                <div>
                  <strong>Lead Score:</strong>
                  <span className="ml-2 text-2xl font-bold text-blue-600">
                    {result.score}/100
                  </span>
                </div>

                <div>
                  <strong>Suggested Persona:</strong>
                  <span className="ml-2 italic text-purple-600">{result.persona}</span>
                </div>

                <div className="space-y-2">
                  <strong>Qualification Rationale:</strong>
                  <ul className="list-disc list-inside space-y-1 text-sm">
                    {result.rationale.map((reason, index) => (
                      <li key={index} className="text-gray-700">{reason}</li>
                    ))}
                  </ul>
                </div>

                <div className="bg-blue-50 border-l-4 border-blue-400 p-4 rounded">
                  <strong className="text-blue-800">Recommendation:</strong>
                  <p className="text-blue-700 mt-1">
                    {result.status === 'Hot Lead' 
                      ? 'Prioritize immediate follow-up. This prospect shows strong potential for conversion.'
                      : result.status === 'Warm Lead'
                      ? 'Good potential prospect. Schedule follow-up within 24-48 hours.'
                      : 'Lower priority lead. Consider automated nurturing or delayed follow-up.'}
                  </p>
                </div>
              </div>
            ) : (
              <p className="text-gray-500 text-center py-8">
                Fill in lead details and click "Qualify Lead" to see analysis
              </p>
            )}

            {isQualifying && (
              <div className="flex items-center justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                <span className="ml-3 text-blue-600">Analyzing lead...</span>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Business Impact Section */}
      <Card className="bg-gradient-to-br from-orange-50 to-red-50 border-orange-200">
        <CardHeader>
          <CardTitle className="text-orange-800">Business Impact</CardTitle>
          <CardDescription className="text-orange-600">
            Optimize leasing team efficiency and improve lead conversion through intelligent prospect scoring
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <h4 className="font-semibold text-orange-700 mb-2">Sales Performance Benefits:</h4>
              <ul className="text-sm text-orange-600 space-y-1">
                <li>• Increase lead conversion rates by 40% through prioritized follow-up</li>
                <li>• Reduce time spent on unqualified leads by 60% with smart scoring</li>
                <li>• Improve leasing team productivity by focusing on high-value prospects</li>
                <li>• Accelerate deal closure through persona-based communication strategies</li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-red-700 mb-2">Revenue Optimization:</h4>
              <ul className="text-sm text-red-600 space-y-1">
                <li>• Maximize revenue per unit by targeting qualified prospects first</li>
                <li>• Reduce marketing spend waste through improved lead quality scoring</li>
                <li>• Increase average lease value by matching prospects to premium units</li>
                <li>• Optimize pricing strategies based on prospect urgency and budget</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>

      <p className="text-xs text-gray-500 text-center">
        <em>Lead qualification based on rule-based AI system for demonstration purposes. Real-world systems incorporate additional data sources and machine learning models.</em>
      </p>
    </div>
  );
}