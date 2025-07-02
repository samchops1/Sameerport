import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export interface ComplianceAnalysisResult {
  status: 'violation' | 'compliant';
  rule?: string;
  severity?: 'High' | 'Medium' | 'Low';
  actions?: string[];
  category?: string;
  confidence?: number;
  reasoning?: string;
}

const COMPLIANCE_KNOWLEDGE_BASE = `
You are an expert building compliance and safety inspector specializing in multifamily residential properties. Your role is to analyze inspection reports and identify potential building code violations, safety hazards, and compliance issues.

COMPLIANCE CATEGORIES:
1. Fire Safety - smoke detectors, fire extinguishers, egress pathways, fire doors
2. Electrical - wiring, outlets, electrical panels, GFCI protection
3. HVAC - heating, ventilation, air conditioning systems
4. Structural - walls, ceilings, floors, water damage, foundation
5. Health & Safety - pest control, mold, lead paint, air quality
6. Plumbing - leaks, water pressure, sewage, hot water systems
7. Operations - amenity access, maintenance standards, accessibility

SEVERITY LEVELS:
- High: Immediate safety hazard requiring urgent action (fire, electrical, structural collapse risk)
- Medium: Code violation requiring prompt attention within days/weeks (water leaks, pest issues, HVAC failure)
- Low: Minor compliance issues requiring attention within normal maintenance cycles

COMMON VIOLATIONS:
- Blocked egress pathways: High severity, Fire Safety category
- Non-functional smoke detectors: High severity, Fire Safety category
- Exposed electrical wiring: High severity, Electrical category
- Water leaks/damage: Medium severity, Structural category
- HVAC system failure: Medium severity, HVAC category
- Pest infestation: Medium severity, Health & Safety category
- Missing fire extinguisher: Medium severity, Fire Safety category
- Amenity access issues: Low severity, Operations category

Always provide specific, actionable recommendations for addressing violations.
`;

export async function analyzeCompliance(description: string, area: string): Promise<ComplianceAnalysisResult> {
  try {
    const prompt = `${COMPLIANCE_KNOWLEDGE_BASE}

INSPECTION REPORT:
Area: ${area}
Description: ${description}

Analyze this inspection report and provide your assessment in the following JSON format:
{
  "status": "violation" or "compliant",
  "rule": "specific building code or safety rule violated (if any)",
  "severity": "High", "Medium", or "Low" (if violation detected),
  "category": "Fire Safety", "Electrical", "HVAC", "Structural", "Health & Safety", "Plumbing", or "Operations" (if violation detected),
  "actions": ["specific action 1", "specific action 2", "specific action 3"],
  "confidence": 0-100 (your confidence in this assessment),
  "reasoning": "brief explanation of your analysis and why you reached this conclusion"
}

If no clear violation is detected, set status to "compliant" and provide general maintenance recommendations in actions.
Be thorough but practical in your assessment.`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-pro",
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: "object",
          properties: {
            status: { type: "string", enum: ["violation", "compliant"] },
            rule: { type: "string" },
            severity: { type: "string", enum: ["High", "Medium", "Low"] },
            category: { type: "string" },
            actions: {
              type: "array",
              items: { type: "string" }
            },
            confidence: { type: "number" },
            reasoning: { type: "string" }
          },
          required: ["status", "actions", "confidence", "reasoning"]
        }
      },
      contents: prompt,
    });

    const rawJson = response.text;
    if (!rawJson) {
      throw new Error("Empty response from AI model");
    }

    const result: ComplianceAnalysisResult = JSON.parse(rawJson);
    
    // Validate and clean up the result
    if (!result.actions || result.actions.length === 0) {
      result.actions = ["No specific actions needed at this time. Continue regular inspections."];
    }

    return result;

  } catch (error) {
    console.error("Compliance analysis error:", error);
    
    // Return a basic rule-based fallback
    return performBasicAnalysis(description);
  }
}

function performBasicAnalysis(description: string): ComplianceAnalysisResult {
  const lowerDesc = description.toLowerCase();
  
  // Basic keyword matching for common issues
  if (lowerDesc.includes('smoke detector') && (lowerDesc.includes('not working') || lowerDesc.includes('chirping') || lowerDesc.includes('dead'))) {
    return {
      status: 'violation',
      rule: 'Functional Smoke Detection Systems',
      severity: 'High',
      category: 'Fire Safety',
      actions: [
        'Replace smoke detector battery immediately',
        'Test all smoke detectors in the unit',
        'Schedule building-wide smoke detector inspection',
        'Update maintenance logs and compliance records'
      ],
      confidence: 90,
      reasoning: 'Non-functional smoke detector detected - immediate safety concern requiring urgent attention.'
    };
  }

  if (lowerDesc.includes('blocked') && (lowerDesc.includes('exit') || lowerDesc.includes('door') || lowerDesc.includes('hallway'))) {
    return {
      status: 'violation',
      rule: 'Clear Egress Pathways',
      severity: 'High',
      category: 'Fire Safety',
      actions: [
        'Remove obstruction immediately',
        'Notify residents about egress requirements',
        'Inspect all emergency exits for compliance',
        'Document violation and corrective action'
      ],
      confidence: 95,
      reasoning: 'Blocked egress pathway is a critical fire safety violation requiring immediate action.'
    };
  }

  if (lowerDesc.includes('water') && (lowerDesc.includes('leak') || lowerDesc.includes('drip') || lowerDesc.includes('flooding'))) {
    return {
      status: 'violation',
      rule: 'Water Damage Prevention',
      severity: 'Medium',
      category: 'Structural',
      actions: [
        'Stop water source immediately',
        'Assess extent of water damage',
        'Begin mold prevention measures',
        'Schedule emergency plumbing repairs'
      ],
      confidence: 85,
      reasoning: 'Water leak detected - requires prompt attention to prevent structural damage and mold growth.'
    };
  }

  if (lowerDesc.includes('electrical') || lowerDesc.includes('wire') || lowerDesc.includes('outlet') || lowerDesc.includes('sparking')) {
    return {
      status: 'violation',
      rule: 'Electrical Safety Standards',
      severity: 'High',
      category: 'Electrical',
      actions: [
        'Shut off power to affected area immediately',
        'Evacuate if necessary for safety',
        'Schedule emergency electrical inspection',
        'Do not restore power until cleared by electrician'
      ],
      confidence: 88,
      reasoning: 'Electrical issue detected - potential fire hazard requiring immediate professional attention.'
    };
  }

  // No specific violation detected
  return {
    status: 'compliant',
    actions: [
      'No immediate violations detected',
      'Continue regular maintenance inspections',
      'Document current condition for records',
      'Monitor area for any changes or new issues'
    ],
    confidence: 75,
    reasoning: 'No clear building code violations identified in the provided description. Recommend continued monitoring.'
  };
}