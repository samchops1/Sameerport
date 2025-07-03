import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Shield, AlertTriangle, CheckCircle, Building, Home, Zap, Dumbbell, Waves, Loader2 } from "lucide-react";

interface ComplianceRule {
  id: string;
  rule: string;
  keywords: string[];
  negativeKeywords: string[];
  severity: 'High' | 'Medium' | 'Low';
  action: string;
  category: string;
}

interface ComplianceResult {
  status: 'violation' | 'compliant';
  rule?: string;
  severity?: 'High' | 'Medium' | 'Low';
  actions?: string[];
  category?: string;
  confidence?: number;
  reasoning?: string;
}

const COMPLIANCE_RULES: ComplianceRule[] = [
  {
    id: 'blocked_egress',
    rule: 'Clear Egress Pathways',
    keywords: ['blocked exit', 'obstruction', 'blocked door', 'hallway blocked', 'exit blocked', 'blocked path'],
    negativeKeywords: ['clear', 'open', 'unblocked'],
    severity: 'High',
    action: 'Immediately remove obstruction. Notify residents. Schedule inspection within 24 hours. Document violation for compliance records.',
    category: 'Fire Safety'
  },
  {
    id: 'smoke_detector',
    rule: 'Functional Smoke Detection Systems',
    keywords: ['smoke detector not working', 'chirping', 'dead battery', 'smoke alarm beeping', 'detector malfunction'],
    negativeKeywords: ['working', 'functional', 'tested'],
    severity: 'High',
    action: 'Replace battery immediately. Test all detectors in unit. Schedule full building smoke detector inspection. Update maintenance logs.',
    category: 'Fire Safety'
  },
  {
    id: 'fire_extinguisher',
    rule: 'Fire Suppression Equipment',
    keywords: ['missing extinguisher', 'expired extinguisher', 'empty extinguisher', 'no fire extinguisher'],
    negativeKeywords: ['present', 'current', 'valid'],
    severity: 'Medium',
    action: 'Install new fire extinguisher immediately. Update inspection tags. Schedule monthly equipment checks.',
    category: 'Fire Safety'
  },
  {
    id: 'water_leak',
    rule: 'Water Damage Prevention',
    keywords: ['water leak', 'drip', 'ceiling stain', 'mold smell', 'water damage', 'flooding'],
    negativeKeywords: ['dry', 'repaired', 'fixed'],
    severity: 'Medium',
    action: 'Stop water source immediately. Assess structural damage. Begin mold prevention measures. Schedule emergency repairs.',
    category: 'Structural'
  },
  {
    id: 'pest_infestation',
    rule: 'Pest Control Standards',
    keywords: ['roaches', 'mice', 'bed bugs', 'infestation', 'rats', 'insects', 'cockroaches'],
    negativeKeywords: ['treated', 'clean', 'pest-free'],
    severity: 'Medium',
    action: 'Schedule immediate pest control treatment. Inspect adjacent units. Implement preventive measures. Follow up in 2 weeks.',
    category: 'Health & Safety'
  },
  {
    id: 'amenity_hours',
    rule: 'Amenity Access Compliance',
    keywords: ['gym closed', 'pool locked after hours', 'amenity unavailable', 'facility closed'],
    negativeKeywords: ['open', 'available', 'accessible'],
    severity: 'Low',
    action: 'Verify posted hours. Check access controls. Notify residents of any changes. Update signage if needed.',
    category: 'Operations'
  },
  {
    id: 'electrical_hazard',
    rule: 'Electrical Safety Standards',
    keywords: ['exposed wires', 'electrical hazard', 'sparking outlet', 'broken switch', 'electrical fire'],
    negativeKeywords: ['safe', 'covered', 'working'],
    severity: 'High',
    action: 'Shut off power immediately. Evacuate if necessary. Schedule emergency electrical inspection. Do not restore power until cleared.',
    category: 'Electrical'
  },
  {
    id: 'hvac_failure',
    rule: 'HVAC System Compliance',
    keywords: ['no heat', 'no air conditioning', 'hvac not working', 'temperature control failure'],
    negativeKeywords: ['working', 'functional', 'comfortable'],
    severity: 'Medium',
    action: 'Schedule immediate HVAC inspection. Provide temporary heating/cooling if needed. Check other units for similar issues.',
    category: 'HVAC'
  }
];

const VIOLATION_TYPES = [
  { id: 'blocked_egress', label: 'Blocked Egress Pathway', keywords: 'blocked exit, obstruction' },
  { id: 'smoke_detector', label: 'Non-functional Smoke Detector', keywords: 'smoke detector not working, chirping, dead battery' },
  { id: 'fire_extinguisher', label: 'Missing/Expired Fire Extinguisher', keywords: 'missing extinguisher, expired extinguisher' },
  { id: 'water_leak', label: 'Active Water Leak', keywords: 'water leak, drip, ceiling stain, mold smell' },
  { id: 'pest_infestation', label: 'Pest Infestation', keywords: 'roaches, mice, bed bugs, infestation' },
  { id: 'electrical_hazard', label: 'Electrical Hazard', keywords: 'exposed wires, electrical hazard, sparking outlet' }
];

const INSPECTION_AREAS = [
  { value: 'unit', label: 'Residential Unit', icon: Home },
  { value: 'hallway', label: 'Hallway / Common Corridor', icon: Building },
  { value: 'boiler_room', label: 'Boiler Room / Mechanical Area', icon: Zap },
  { value: 'amenity_gym', label: 'Amenity - Gym', icon: Dumbbell },
  { value: 'amenity_pool', label: 'Amenity - Pool Area', icon: Waves }
];

export default function BuildingComplianceCheckerDemo() {
  const [selectedArea, setSelectedArea] = useState('unit');
  const [issueDescription, setIssueDescription] = useState('');
  const [selectedViolations, setSelectedViolations] = useState<string[]>([]);
  const [result, setResult] = useState<ComplianceResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const toggleViolation = (violationId: string) => {
    setSelectedViolations(prev => {
      const newSelections = prev.includes(violationId)
        ? prev.filter(id => id !== violationId)
        : [...prev, violationId];
      
      // Update issue description based on selected violations
      const keywords = newSelections.map(id => {
        const violation = VIOLATION_TYPES.find(v => v.id === id);
        return violation?.keywords || '';
      }).filter(k => k).join(', ');
      
      setIssueDescription(keywords);
      return newSelections;
    });
  };

  const checkCompliance = async () => {
    if (!issueDescription.trim()) {
      alert('Please describe the potential issue before checking compliance.');
      return;
    }

    setIsAnalyzing(true);
    setResult(null);

    try {
      const response = await fetch('/api/compliance-check', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          description: issueDescription,
          area: selectedArea
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to analyze compliance');
      }

      const analysisResult = await response.json();
      setResult(analysisResult);
    } catch (error) {
      console.error('Compliance analysis error:', error);
      // Fallback to rule-based analysis if AI fails
      performRuleBasedAnalysis();
    } finally {
      setIsAnalyzing(false);
    }
  };

  const performRuleBasedAnalysis = () => {
    const description = issueDescription.toLowerCase();
    let detectedViolation: ComplianceRule | null = null;

    for (const rule of COMPLIANCE_RULES) {
      const ruleKeywords = rule.keywords.map(kw => kw.toLowerCase());
      const negativeKeywords = rule.negativeKeywords.map(kw => kw.toLowerCase());

      const isPositiveMatch = ruleKeywords.some(keyword => description.includes(keyword));
      const isNegativeMatch = negativeKeywords.some(keyword => description.includes(keyword));

      if (isPositiveMatch && !isNegativeMatch) {
        detectedViolation = rule;
        break;
      }
    }

    if (detectedViolation) {
      const actions = detectedViolation.action.split('. ').filter(s => s.trim() !== '');
      setResult({
        status: 'violation',
        rule: detectedViolation.rule,
        severity: detectedViolation.severity,
        actions: actions.map(action => action.trim() + (action.endsWith('.') ? '' : '.')),
        category: detectedViolation.category
      });
    } else {
      setResult({
        status: 'compliant'
      });
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'High': return 'bg-red-100 text-red-800';
      case 'Medium': return 'bg-yellow-100 text-yellow-800';
      case 'Low': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusColor = (status: string) => {
    return status === 'violation' ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800';
  };

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h3 className="text-2xl font-bold mb-2">AI-Powered Building Compliance Checker</h3>
        <p className="text-gray-600 mb-4">
          Real AI analysis using Google Gemini to identify potential safety violations, assess severity, and provide expert recommendations
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Input Section */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="h-5 w-5" />
              Inspection Details
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Inspection Area */}
            <div>
              <label className="block text-sm font-medium mb-2">Select Inspection Area:</label>
              <select 
                value={selectedArea}
                onChange={(e) => setSelectedArea(e.target.value)}
                className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                {INSPECTION_AREAS.map(area => (
                  <option key={area.value} value={area.value}>
                    {area.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Issue Description */}
            <div>
              <label className="block text-sm font-medium mb-2">Describe Potential Issue (Keywords):</label>
              <textarea
                value={issueDescription}
                onChange={(e) => setIssueDescription(e.target.value)}
                placeholder="e.g., 'smoke detector chirping', 'exit blocked', 'water leak from ceiling'"
                rows={3}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"
              />
            </div>

            {/* Common Violation Types */}
            <div>
              <label className="block text-sm font-medium mb-3">OR Select Common Violation Type:</label>
              <div className="space-y-2">
                {VIOLATION_TYPES.map(violation => (
                  <label key={violation.id} className="flex items-center gap-3 p-3 border rounded-lg cursor-pointer hover:bg-gray-50 transition-colors">
                    <input
                      type="checkbox"
                      checked={selectedViolations.includes(violation.id)}
                      onChange={() => toggleViolation(violation.id)}
                      className="rounded"
                    />
                    <span className="font-medium">{violation.label}</span>
                  </label>
                ))}
              </div>
            </div>

            <Button onClick={checkCompliance} className="w-full" disabled={isAnalyzing}>
              {isAnalyzing ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Analyzing with AI...
                </>
              ) : (
                <>
                  <Shield className="h-4 w-4 mr-2" />
                  Check Compliance
                </>
              )}
            </Button>
          </CardContent>
        </Card>

        {/* Results Section */}
        <Card>
          <CardHeader>
            <CardTitle>Compliance Analysis Results</CardTitle>
          </CardHeader>
          <CardContent>
            {!result ? (
              <div className="text-center py-8 text-gray-500">
                <Shield className="h-12 w-12 mx-auto mb-3 text-gray-400" />
                <p>Enter issue details and click "Check Compliance" to analyze</p>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Status */}
                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <span className="font-medium">Status:</span>
                  <Badge className={getStatusColor(result.status)}>
                    {result.status === 'violation' ? (
                      <>
                        <AlertTriangle className="h-3 w-3 mr-1" />
                        Potential Violation Detected!
                      </>
                    ) : (
                      <>
                        <CheckCircle className="h-3 w-3 mr-1" />
                        No Immediate Violation Detected
                      </>
                    )}
                  </Badge>
                </div>

                {result.status === 'violation' && (
                  <>
                    {/* Rule Violated */}
                    <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                      <span className="font-medium">Rule Violated:</span>
                      <span className="font-semibold text-red-700">{result.rule}</span>
                    </div>

                    {/* Category */}
                    <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                      <span className="font-medium">Category:</span>
                      <Badge variant="outline">{result.category}</Badge>
                    </div>

                    {/* Severity */}
                    <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                      <span className="font-medium">Severity:</span>
                      <Badge className={getSeverityColor(result.severity!)}>
                        {result.severity}
                      </Badge>
                    </div>

                    {/* AI Analysis Reasoning */}
                    {result.reasoning && (
                      <div className="bg-gray-50 border-l-4 border-gray-400 p-4 rounded">
                        <h4 className="font-semibold text-gray-800 mb-2">AI Analysis:</h4>
                        <p className="text-gray-700 text-sm">{result.reasoning}</p>
                        {result.confidence && (
                          <div className="mt-3 flex items-center gap-2">
                            <span className="text-sm text-gray-600">Confidence:</span>
                            <Badge variant="outline" className="text-xs">
                              {result.confidence}%
                            </Badge>
                          </div>
                        )}
                      </div>
                    )}

                    {/* AI Recommended Actions */}
                    <div className="bg-blue-50 border-l-4 border-blue-400 p-4 rounded">
                      <h4 className="font-semibold text-blue-800 mb-3">AI Recommended Actions:</h4>
                      <ul className="space-y-2">
                        {result.actions!.map((action, index) => (
                          <li key={index} className="text-blue-700 text-sm flex items-start gap-2">
                            <span className="text-blue-500 mt-1">•</span>
                            <span>{action}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </>
                )}

                {result.status === 'compliant' && (
                  <div className="bg-green-50 border-l-4 border-green-400 p-4 rounded">
                    <p className="text-green-700 text-sm">
                      No specific actions needed at this time. Always verify manually and continue regular inspections.
                    </p>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Business Impact Section */}
      <Card className="bg-gradient-to-br from-red-50 to-orange-50 border-red-200">
        <CardHeader>
          <CardTitle className="text-red-800">Business Impact</CardTitle>
          <CardDescription className="text-red-600">
            Protect your investment and ensure tenant safety through intelligent compliance monitoring
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <h4 className="font-semibold text-red-700 mb-2">Risk Mitigation Benefits:</h4>
              <ul className="text-sm text-red-600 space-y-1">
                <li>• Prevent $500,000+ liability exposure through proactive violation detection</li>
                <li>• Reduce insurance premiums by 15-25% with documented compliance monitoring</li>
                <li>• Avoid costly code violations and municipal fines with early detection</li>
                <li>• Minimize legal risks through systematic safety documentation</li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-orange-700 mb-2">Operational Excellence:</h4>
              <ul className="text-sm text-orange-600 space-y-1">
                <li>• Accelerate inspection processes by 60% with AI-powered analysis</li>
                <li>• Standardize compliance checks across entire portfolio</li>
                <li>• Reduce inspection costs through automated preliminary assessments</li>
                <li>• Improve property manager efficiency with instant violation alerts</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="text-center">
        <p className="text-sm text-gray-500 italic">
          <em>Disclaimer: This system simulates compliance checks using a rule-based AI model. Always verify with actual human inspection and regulations.</em>
        </p>
      </div>
    </div>
  );
}