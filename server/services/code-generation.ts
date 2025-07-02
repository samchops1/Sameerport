import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export interface GeneratedTool {
  name: string;
  description: string;
  html: string;
  css: string;
  js: string;
}

export async function generateTool(userRequest: string): Promise<GeneratedTool> {
  try {
    const prompt = `You are an expert web developer. Generate a complete, functional web application based on this user request:

"${userRequest}"

Generate the following:
1. A descriptive name for the tool
2. A brief description of what it does
3. Complete HTML structure
4. Complete CSS styling (modern, responsive design)
5. Complete JavaScript functionality (make it fully interactive)

Requirements:
- Create a modern, clean design with good UX/UI
- Make the application fully functional with JavaScript
- Use semantic HTML
- Include responsive design with CSS
- Add interactive features and animations where appropriate
- Generate self-contained code (no external dependencies)
- Use modern CSS features (flexbox, grid, animations)

Respond with valid JSON in this exact format:
{
  "name": "Tool Name",
  "description": "Brief description of the tool",
  "html": "Complete HTML structure without <html>, <head>, or <body> tags",
  "css": "Complete CSS styles",
  "js": "Complete JavaScript functionality"
}

Important: Ensure the JavaScript code is fully functional and the application works as intended. Include all necessary event listeners and interactive features.`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-pro",
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: "object",
          properties: {
            name: { type: "string" },
            description: { type: "string" },
            html: { type: "string" },
            css: { type: "string" },
            js: { type: "string" },
          },
          required: ["name", "description", "html", "css", "js"],
        },
      },
      contents: prompt,
    });

    const rawJson = response.text;
    if (!rawJson) {
      throw new Error("Empty response from AI model");
    }

    const result: GeneratedTool = JSON.parse(rawJson);
    
    // Validate the response
    if (!result.name || !result.html || !result.css || !result.js) {
      throw new Error("Incomplete response from AI model");
    }

    return result;
  } catch (error) {
    console.error("Code generation error:", error);
    throw new Error(`Failed to generate tool: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}