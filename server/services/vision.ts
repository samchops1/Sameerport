import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export interface DetectedAsset {
  name: string;
  confidence: number;
  category: string;
  condition?: string;
  details?: string;
  bbox?: [number, number, number, number];
}

export async function analyzePropertyImage(imageBase64: string): Promise<DetectedAsset[]> {
  try {
    const prompt = `You are a professional property inspector and asset auditor. Analyze this image and identify all visible equipment, appliances, fixtures, and property assets.

For each item you detect, provide:
1. Specific name (e.g., "Split System Air Conditioner", "Refrigerator", "Ceiling Fan")
2. Confidence level (0.0 to 1.0)
3. Category (HVAC, Appliance, Plumbing, Electrical, Furniture, Security, etc.)
4. Condition assessment if visible (Excellent, Good, Fair, Poor, Unknown)
5. Any notable details about model, age, or issues
6. Bounding box coordinates [x, y, width, height] as pixel coordinates relative to image size

Focus especially on:
- Major appliances (refrigerators, washers, dryers, ovens, microwaves)
- Plumbing fixtures (sinks, toilets, faucets, showers)
- Electrical components (outlets, switches, light fixtures)
- Security equipment (cameras, alarms, locks)
- Property features (windows, doors, flooring, walls)
- Furniture and fixtures (cabinets, countertops, lighting)

Respond with a JSON array of objects with this structure:
{
  "name": "specific item name",
  "confidence": 0.85,
  "category": "HVAC",
  "condition": "Good",
  "details": "additional observations",
  "bbox": [x, y, width, height]
}

Be specific and accurate. If you're uncertain about an item, use a lower confidence score.`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-pro",
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: "array",
          items: {
            type: "object",
            properties: {
              name: { type: "string" },
              confidence: { type: "number" },
              category: { type: "string" },
              condition: { type: "string" },
              details: { type: "string" },
              bbox: {
                type: "array",
                items: { type: "number" },
                minItems: 4,
                maxItems: 4
              }
            },
            required: ["name", "confidence", "category"]
          }
        }
      },
      contents: [
        {
          inlineData: {
            data: imageBase64,
            mimeType: "image/jpeg"
          }
        },
        prompt
      ]
    });

    const result = JSON.parse(response.text || "[]");
    
    // Validate and format the response
    return result.map((asset: any) => ({
      name: asset.name || "Unknown Asset",
      confidence: Math.min(1.0, Math.max(0.0, asset.confidence || 0.5)),
      category: asset.category || "General",
      condition: asset.condition || "Unknown",
      details: asset.details || "",
      bbox: Array.isArray(asset.bbox) && asset.bbox.length === 4 
        ? asset.bbox.map((coord: any) => Math.max(0, Number(coord) || 0))
        : undefined
    }));

  } catch (error) {
    console.error("Vision analysis error:", error);
    throw new Error("Failed to analyze image: " + (error as Error).message);
  }
}

export async function getAssetRecommendations(assets: DetectedAsset[]): Promise<string[]> {
  try {
    const assetsText = assets.map(asset => 
      `${asset.name} (${asset.category}, ${asset.condition})`
    ).join(", ");

    const prompt = `Based on these detected property assets: ${assetsText}

Provide 3-5 practical maintenance recommendations for a property manager. Focus on:
- Preventive maintenance schedules
- Potential issues to monitor
- Cost-saving opportunities
- Safety considerations
- Tenant satisfaction improvements

Return as a simple array of recommendation strings.`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: "array",
          items: { type: "string" }
        }
      },
      contents: prompt
    });

    return JSON.parse(response.text || "[]");
  } catch (error) {
    console.error("Recommendations error:", error);
    return [
      "Schedule regular maintenance inspections",
      "Monitor equipment performance indicators", 
      "Implement preventive maintenance schedules"
    ];
  }
}