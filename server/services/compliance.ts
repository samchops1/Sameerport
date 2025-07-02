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

export async function analyzeCompliance(description: string, area: string): Promise<ComplianceAnalysisResult> {
  try {
    const prompt = `You are a building safety and compliance expert. Analyze this description for potential safety violations or building code issues:

Area: ${area}
Description: "${description}"

Analyze for:
- Safety violations (fire, electrical, structural)
- Building code compliance
- Health and sanitation issues
- Accessibility concerns
- Emergency egress problems

Respond with JSON in this format:
{
  "status": "violation" | "compliant",
  "rule": "specific building code or safety rule if violation found",
  "severity": "High" | "Medium" | "Low",
  "actions": ["immediate action 1", "action 2"],
  "category": "safety category (fire, electrical, structural, etc.)",
  "confidence": 0.85,
  "reasoning": "detailed explanation of the assessment"
}`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      config: {
        systemInstruction: prompt,
        responseMimeType: "application/json",
        responseSchema: {
          type: "object",
          properties: {
            status: { type: "string", enum: ["violation", "compliant"] },
            rule: { type: "string" },
            severity: { type: "string", enum: ["High", "Medium", "Low"] },
            actions: { type: "array", items: { type: "string" } },
            category: { type: "string" },
            confidence: { type: "number" },
            reasoning: { type: "string" },
          },
          required: ["status", "confidence", "reasoning"],
        },
      },
      contents: description,
    });

    const rawJson = response.text;
    if (rawJson) {
      const result: ComplianceAnalysisResult = JSON.parse(rawJson);
      return result;
    } else {
      throw new Error("Empty response from model");
    }
  } catch (error) {
    console.error("Compliance analysis error:", error);
    return performBasicAnalysis(description);
  }
}

function performBasicAnalysis(description: string): ComplianceAnalysisResult {
  const lowerDesc = description.toLowerCase();
  
  // Basic keyword-based analysis as fallback
  if (lowerDesc.includes('fire') || lowerDesc.includes('smoke') || lowerDesc.includes('blocked exit')) {
    return {
      status: 'violation',
      rule: 'Fire Safety Code',
      severity: 'High',
      actions: ['Immediate evacuation', 'Contact fire department'],
      category: 'Fire Safety',
      confidence: 0.7,
      reasoning: 'Fire-related keywords detected in description'
    };
  }
  
  if (lowerDesc.includes('electrical') || lowerDesc.includes('wiring') || lowerDesc.includes('shock')) {
    return {
      status: 'violation',
      rule: 'Electrical Safety Code',
      severity: 'High',
      actions: ['Shut off power', 'Contact licensed electrician'],
      category: 'Electrical',
      confidence: 0.6,
      reasoning: 'Electrical safety concerns identified'
    };
  }
  
  return {
    status: 'compliant',
    confidence: 0.5,
    reasoning: 'No obvious safety violations detected in basic analysis'
  };
}