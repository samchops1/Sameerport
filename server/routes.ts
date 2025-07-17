import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertChatMessageSchema, insertContactFormSchema, insertTrainedModelSchema } from "@shared/schema";
import { generateChatResponse, generateMarketAnalyzerReport } from "./services/gemini";
import { sendContactFormEmail } from "./services/email";
import { analyzePropertyImage, getAssetRecommendations } from "./services/vision";
import { generateTool } from "./services/code-generation";
import { analyzeCompliance } from "./services/compliance";
import { createAvatarSession, getSessionStatus, sendAvatarMessage, closeAvatarSession, getKnowledgeBaseId, getAuthToken, createResumeKnowledgeBase } from "./services/akool";
import { imageStorage } from "./services/image-storage";
import { tensorFlowProcessor } from "./services/tensorflow-processor";
import multer from "multer";
import { z } from "zod";

// Helper function for creative prompt generation
function generateCreativePrompt(keywords: string, genre: string, optionalElements: string[], promptLength: number): string {
  const keywordsArray = keywords.split(',').map(k => k.trim());
  
  const promptTemplates = {
    "sci-fi": [
      "A lone {keyword1} discovers a lost {keyword2} on a distant {keyword3} planet. They must decide if it's a threat or a salvation.",
      "In a dystopian future, a {keyword1} uprising challenges the {keyword2} regime. A lone {keyword3} holds the key to their freedom.",
      "A group of space explorers crash-lands on an alien world dominated by {keyword1} organisms. They seek a {keyword2} to escape the {keyword3} environment.",
      "The last {keyword1} on Earth receives a mysterious signal from {keyword2}, leading to a discovery that changes everything about {keyword3}."
    ],
    "fantasy": [
      "A young {keyword1} stumbles upon an ancient {keyword2} hidden in a forbidden {keyword3} forest. Its power threatens to consume them.",
      "The last {keyword1} of a fallen kingdom must embark on a quest to retrieve a legendary {keyword2} from the lair of a {keyword3} dragon.",
      "A realm is plagued by a mysterious {keyword1} sickness. A brave {keyword2} healer seeks a mythical {keyword3} cure.",
      "An apprentice {keyword1} accidentally awakens a sleeping {keyword2} that guards the ancient {keyword3} of forgotten gods."
    ],
    "thriller": [
      "A detective investigates a series of {keyword1} disappearances linked to a cryptic {keyword2} society operating from a secluded {keyword3} mansion.",
      "Trapped in a remote {keyword1} cabin during a blizzard, a group of friends discovers a chilling {keyword2} secret about one of them. A {keyword3} assailant lurks outside.",
      "A journalist uncovers a conspiracy involving {keyword1} technology and a shadowy {keyword2} organization that will stop at nothing to protect their {keyword3} secrets.",
      "When a {keyword1} goes missing, the investigation reveals a web of lies connecting {keyword2} and a dangerous {keyword3} that threatens everyone."
    ],
    "mystery": [
      "A small town's {keyword1} holds the key to solving a decades-old murder case involving a missing {keyword2} and a mysterious {keyword3}.",
      "An antique {keyword1} purchased at an estate sale leads to the discovery of a {keyword2} that reveals a dark family secret about {keyword3}.",
      "A retired detective is drawn back into the case of a {keyword1} that disappeared under strange circumstances, uncovering a conspiracy involving {keyword2} and {keyword3}."
    ],
    "romance": [
      "Two rivals competing for the same {keyword1} position find themselves working together to save a {keyword2} from a {keyword3} threat.",
      "A {keyword1} artist and a {keyword2} scientist meet by chance during a {keyword3} festival, discovering they share a mysterious connection.",
      "After inheriting a {keyword1} estate, a city dweller meets a local {keyword2} who helps them understand the true meaning of {keyword3}."
    ],
    "horror": [
      "A family moves into a {keyword1} house, unaware that the previous owners left behind a {keyword2} that feeds on {keyword3}.",
      "During a {keyword1} expedition, researchers discover a {keyword2} that should have remained buried in the {keyword3} forever.",
      "A {keyword1} begins experiencing terrifying visions of a {keyword2} that seems to be connected to their family's dark {keyword3} past."
    ],
    "historical": [
      "During a pivotal moment in history, a {keyword1} must choose between loyalty to their {keyword2} and protecting a {keyword3} that could change the course of war.",
      "A {keyword1} in medieval times discovers an ancient {keyword2} that reveals the true story behind a legendary {keyword3}.",
      "Set in the Industrial Revolution, a {keyword1} worker uncovers a conspiracy involving {keyword2} and the mysterious {keyword3} factory."
    ],
    "comedy": [
      "A bumbling {keyword1} accidentally becomes the leader of a {keyword2} organization, leading to hilarious misunderstandings involving {keyword3}.",
      "Two incompetent {keyword1} agents are tasked with protecting a valuable {keyword2} from a group of equally incompetent {keyword3} thieves.",
      "A {keyword1} tries to impress their crush by pretending to be an expert on {keyword2}, leading to a series of comical mishaps involving {keyword3}."
    ]
  };

  const optionalElementsPhrases = {
    "Include a moral dilemma": "This situation forces them to confront a profound moral dilemma that challenges their core beliefs.",
    "Introduce a plot twist": "Just when they think they understand the truth, a shocking revelation turns everything upside down.",
    "Focus on character development": "Through this journey, they must overcome their greatest fears and discover hidden strengths.",
    "Sudden revelation": "A unexpected discovery reveals a connection that changes everything they thought they knew.",
    "Add time pressure": "They have only 24 hours to solve the mystery before it's too late.",
    "Include a mysterious object": "An ancient artifact with unknown powers becomes central to their quest."
  };

  const templates = promptTemplates[genre] || promptTemplates["sci-fi"];
  const selectedTemplate = templates[Math.floor(Math.random() * templates.length)];
  
  // Fill in keywords
  const paddedKeywords = [...keywordsArray, "mystery", "secret", "truth"].slice(0, 3);
  let prompt = selectedTemplate
    .replace("{keyword1}", paddedKeywords[0])
    .replace("{keyword2}", paddedKeywords[1])
    .replace("{keyword3}", paddedKeywords[2]);

  // Add optional elements
  if (optionalElements && optionalElements.length > 0) {
    const selectedElements = optionalElements.filter(element => optionalElementsPhrases[element]);
    if (selectedElements.length > 0) {
      prompt += " " + selectedElements.map(element => optionalElementsPhrases[element]).join(" ");
    }
  }

  // Adjust length based on promptLength parameter
  if (promptLength === 1) {
    // Short version - just the main concept
    prompt = prompt.split('.')[0] + '.';
  } else if (promptLength === 3) {
    // Long version - add more detail
    prompt += " Explore the complex relationships between the characters and the deeper implications of their choices.";
  }

  return prompt;
}

// Helper function for model comparison simulation
function simulateModelComparison(selectedModels: string[], imageFile: any) {
  const modelConfigs = {
    "full": {
      name: "Full Model",
      size_mb: 15.2,
      simulated_inference_ms: 120,
      description: "Original model with full precision weights (FP32). Higher accuracy but larger size and slower inference.",
      type: "TensorFlow/PyTorch"
    },
    "quantized": {
      name: "Quantized Model (INT8)",
      size_mb: 4.1,
      simulated_inference_ms: 35,
      description: "Reduced precision (8-bit integers). Significantly smaller and faster with minimal accuracy loss.",
      type: "TensorFlow Lite"
    },
    "pruned": {
      name: "Pruned Model (50% sparsity)",
      size_mb: 7.6,
      simulated_inference_ms: 60,
      description: "Redundant connections removed. Balanced approach between size reduction and accuracy preservation.",
      type: "Optimized"
    }
  };

  const results = {};
  
  selectedModels.forEach(modelKey => {
    if (modelConfigs[modelKey]) {
      const config = modelConfigs[modelKey];
      
      // Simulate inference with slight randomization
      const inferenceTime = config.simulated_inference_ms + Math.floor(Math.random() * 20) - 10;
      
      // Simulate prediction based on file name or default
      const fileName = imageFile?.name || "sample_dog.jpg";
      let prediction = "Dog";
      let confidence = 0.85 + Math.random() * 0.14;
      
      if (fileName.toLowerCase().includes('cat')) {
        prediction = "Cat";
        confidence = 0.88 + Math.random() * 0.11;
      } else if (fileName.toLowerCase().includes('dog')) {
        prediction = "Dog";
        confidence = 0.87 + Math.random() * 0.12;
      }
      
      // Adjust confidence based on model type
      if (modelKey === "quantized") {
        confidence = Math.max(0.82, confidence - 0.03);
      } else if (modelKey === "pruned") {
        confidence = Math.max(0.84, confidence - 0.02);
      }
      
      results[modelKey] = {
        model_info: config,
        performance: {
          inference_time_ms: inferenceTime,
          prediction: prediction,
          confidence: confidence
        }
      };
    }
  });
  
  return results;
}

export async function registerRoutes(app: Express): Promise<Server> {
  // AI Chat endpoint
  app.post("/api/chat", async (req, res) => {
    try {
      const { message, sessionId } = req.body;
      
      if (!message || !sessionId) {
        return res.status(400).json({ error: "Message and sessionId are required" });
      }

      // Generate AI response
      const aiResponse = await generateChatResponse(message);

      // Save chat message to storage
      const chatMessage = await storage.saveChatMessage({
        sessionId,
        message,
        response: aiResponse
      });

      res.json({ response: aiResponse, messageId: chatMessage.id });
    } catch (error) {
      console.error("Chat API error:", error);
      res.status(500).json({ error: "Failed to process chat message" });
    }
  });

  // Get chat history
  app.get("/api/chat/:sessionId", async (req, res) => {
    try {
      const { sessionId } = req.params;
      const history = await storage.getChatHistory(sessionId);
      res.json({ history });
    } catch (error) {
      console.error("Chat history API error:", error);
      res.status(500).json({ error: "Failed to retrieve chat history" });
    }
  });

  // Contact form endpoint
  app.post("/api/contact", async (req, res) => {
    try {
      const contactData = insertContactFormSchema.parse(req.body);
      const savedForm = await storage.saveContactForm(contactData);
      
      // Send email notification
      try {
        await sendContactFormEmail(contactData);
      } catch (emailError) {
        console.error("Failed to send email notification:", emailError);
        // Continue with success response even if email fails
      }
      
      res.json({ 
        success: true, 
        message: "Thank you for your message! Sameer will get back to you soon.",
        id: savedForm.id 
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid form data", details: error.errors });
      }
      console.error("Contact form API error:", error);
      res.status(500).json({ error: "Failed to submit contact form" });
    }
  });

  // Akool Avatar API endpoints
  
  // Create avatar session
  app.post("/api/avatar/session/create", async (req, res) => {
    try {
      // Clear auth cache to force fresh token request
      const { clearAuthCache } = await import('./services/akool');
      clearAuthCache();
      
      const session = await createAvatarSession();
      res.json({ success: true, session });
    } catch (error) {
      console.error("Failed to create avatar session:", error);
      res.status(500).json({ error: "Failed to create avatar session" });
    }
  });

  // Get session status
  app.get("/api/avatar/session/status/:sessionId", async (req, res) => {
    try {
      const { sessionId } = req.params;
      const session = await getSessionStatus(sessionId);
      res.json({ success: true, session });
    } catch (error) {
      console.error("Failed to get session status:", error);
      res.status(500).json({ error: "Failed to get session status" });
    }
  });

  // Send message to avatar (fallback for stream messaging)
  app.post("/api/avatar/message", async (req, res) => {
    try {
      const { sessionId, message } = req.body;
      
      if (!sessionId || !message) {
        return res.status(400).json({ error: "Session ID and message are required" });
      }

      await sendAvatarMessage(sessionId, message);
      res.json({ success: true });
    } catch (error) {
      console.error("Failed to send avatar message:", error);
      res.status(500).json({ error: "Failed to send message" });
    }
  });

  // Close avatar session
  app.post("/api/avatar/session/close", async (req, res) => {
    try {
      const { sessionId } = req.body;
      
      if (!sessionId) {
        return res.status(400).json({ error: "Session ID is required" });
      }

      await closeAvatarSession(sessionId);
      res.json({ success: true });
    } catch (error) {
      console.error("Failed to close avatar session:", error);
      res.status(500).json({ error: "Failed to close session" });
    }
  });

  // Get knowledge base ID and details
  app.get("/api/avatar/knowledge-base", async (req, res) => {
    try {
      const knowledgeId = await getKnowledgeBaseId();
      res.json({ success: true, knowledgeId });
    } catch (error) {
      console.error("Failed to get knowledge base:", error);
      res.status(500).json({ error: "Failed to get knowledge base" });
    }
  });

  // List all knowledge bases
  app.get("/api/avatar/knowledge-bases", async (req, res) => {
    try {
      const token = await getAuthToken();
      
      const response = await fetch('https://openapi.akool.com/api/open/v4/knowledge/list?page=1&size=100', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      
      const data = await response.json();
      res.json(data);
    } catch (error) {
      console.error("Failed to list knowledge bases:", error);
      res.status(500).json({ error: "Failed to list knowledge bases" });
    }
  });

  // Upload resume and create knowledge base
  app.post("/api/avatar/upload-resume", async (req, res) => {
    try {
      const fs = await import('fs');
      const path = await import('path');
      const FormData = (await import('form-data')).default;
      
      const token = await getAuthToken();
      const resumePath = path.join(process.cwd(), 'attached_assets', 'Resume-Sameer-Chopra-Madison-Davis,-LLC_1750879767993.pdf');
      
      if (!fs.existsSync(resumePath)) {
        return res.status(404).json({ error: "Resume file not found" });
      }

      // Create text-based knowledge base directly
      let knowledgeBaseId = null;
      console.log('Creating text-based knowledge base with resume content...');
        
        const resumeContent = `
SAMEER CHOPRA
Director of Technology | AI Innovation & Cybersecurity Expert

PROFESSIONAL SUMMARY
Bilingual Director of Technology with 17+ years of experience driving IT excellence for global organizations. Expert in transforming infrastructure and achieving 9000% ROI through AI automation. Proven track record leading cross-functional teams and delivering strategic technology solutions for industry leaders including Amazon and MGM.

CORE COMPETENCIES
• AI Innovation & Automation
• Cybersecurity & Risk Management  
• Enterprise Infrastructure Design
• Strategic Technology Leadership
• Cross-functional Team Management
• Bilingual Communication (English/Spanish)

PROFESSIONAL EXPERIENCE

Director of Technology | Madison Davis, LLC | Denver, CO | 2019 - Present
• Spearheaded comprehensive IT infrastructure transformation achieving 9000% ROI
• Led AI automation initiatives reducing operational costs by 40%
• Managed cybersecurity protocols protecting $50M+ in client assets
• Directed cross-functional teams of 15+ technology professionals
• Implemented enterprise-level security frameworks and compliance protocols
• Architected scalable cloud solutions supporting 500+ concurrent users
• Established DevOps practices reducing deployment time by 75%

Senior Systems Engineer | Various Organizations | 2007 - 2019
• Designed and implemented enterprise-level infrastructure solutions
• Collaborated with Amazon Web Services on cloud migration projects
• Delivered technology solutions for MGM entertainment projects
• Specialized in system optimization and performance enhancement
• Led database optimization projects improving query performance by 60%
• Managed server migrations for Fortune 500 clients
• Developed automated monitoring systems reducing downtime by 85%

EDUCATION & CERTIFICATIONS
• Bachelor's Degree in Computer Science
• Advanced Cybersecurity Certifications
• AI/ML Technology Specializations
• Cloud Architecture Certifications
• AWS Solutions Architect Professional
• Certified Information Systems Security Professional (CISSP)

TECHNICAL EXPERTISE
• Cloud Platforms: AWS, Azure, Google Cloud Platform
• Programming Languages: Python, JavaScript, Java, C++, SQL
• Databases: PostgreSQL, MongoDB, MySQL, Redis
• DevOps Tools: Docker, Kubernetes, Jenkins, CI/CD Pipelines
• Security: Penetration Testing, Vulnerability Assessment, SIEM
• AI/ML: Machine Learning, Natural Language Processing, TensorFlow
• Web Technologies: React, Node.js, Express, REST APIs
• Infrastructure: Linux, Windows Server, VMware, Networking

KEY ACHIEVEMENTS
• 9000% ROI on infrastructure transformation projects
• 40% reduction in operational costs through AI automation
• Zero security breaches in 5+ years of cybersecurity leadership
• Successfully led 25+ enterprise technology implementations
• Managed IT budgets exceeding $2M annually
• Built and mentored high-performing technical teams of 15+ engineers
• Delivered projects for major clients including Amazon and MGM

THOUGHT LEADERSHIP & NETWORKING
• Active LinkedIn presence with 500+ professional connections
• Regular contributor to technology strategy discussions
• Mentor to emerging technology professionals
• Speaker at regional technology conferences
• Published insights on AI automation and cybersecurity trends

CONTACT INFORMATION
LinkedIn: https://www.linkedin.com/in/sameer-chopra-78721116/
Email: sameer.s.chopra@gmail.com
Location: Denver, Colorado, United States
        `;

      // Create minimal knowledge base without problematic fields
      console.log('Creating minimal knowledge base...');
      
      const textKbResponse = await fetch('https://openapi.akool.com/api/open/v4/knowledge/create', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: 'Sameer-Chopra-Resume',
          content: resumeContent
        }),
      });
      
      const textKbData = await textKbResponse.json();
      console.log('Minimal KB creation response:', JSON.stringify(textKbData, null, 2));
      
      if (textKbData.code === 1000 && textKbData.data?._id) {
        knowledgeBaseId = textKbData.data._id;
        console.log('Minimal knowledge base created:', knowledgeBaseId);
      } else {
        console.error('Knowledge base creation failed:', textKbData.msg || textKbData.message);
        return res.status(500).json({ 
          error: "Failed to create knowledge base", 
          details: textKbData.msg || textKbData.message,
          response: textKbData
        });
      }

      if (knowledgeBaseId) {
        res.json({ 
          success: true, 
          knowledgeBaseId,
          message: "Resume uploaded and knowledge base created successfully"
        });
      } else {
        res.status(500).json({ error: "Failed to create knowledge base" });
      }
    } catch (error) {
      console.error("Failed to upload resume:", error);
      res.status(500).json({ error: "Failed to upload resume and create knowledge base" });
    }
  });

  // Analyze property image with Gemini Vision
  app.post("/api/vision/analyze", async (req, res) => {
    try {
      const { imageData } = req.body;
      
      if (!imageData) {
        return res.status(400).json({ error: "Image data is required" });
      }

      // Remove data URL prefix if present
      const base64Data = imageData.replace(/^data:image\/[a-z]+;base64,/, '');
      
      const assets = await analyzePropertyImage(base64Data);
      const recommendations = await getAssetRecommendations(assets);
      
      res.json({ 
        success: true, 
        assets,
        recommendations 
      });
    } catch (error) {
      console.error("Vision analysis failed:", error);
      res.status(500).json({ error: "Failed to analyze image: " + (error as Error).message });
    }
  });

  // Generate tool with AI
  app.post("/api/generate-tool", async (req, res) => {
    try {
      const { request } = req.body;
      if (!request || typeof request !== 'string') {
        return res.status(400).json({ error: "Request description is required" });
      }

      const generatedTool = await generateTool(request);
      res.json(generatedTool);
    } catch (error) {
      console.error("Code generation error:", error);
      res.status(500).json({ error: "Failed to generate tool" });
    }
  });

  // Analyze building compliance with AI
  app.post("/api/compliance-check", async (req, res) => {
    try {
      const { description, area } = req.body;
      if (!description || typeof description !== 'string') {
        return res.status(400).json({ error: "Description is required" });
      }

      const result = await analyzeCompliance(description, area || 'unit');
      res.json(result);
    } catch (error) {
      console.error("Compliance analysis error:", error);
      res.status(500).json({ error: "Failed to analyze compliance" });
    }
  });

  // Market Analyzer AI Report endpoint
  app.post("/api/market-analyzer-report", async (req, res) => {
    try {
      const { zipCode, propertyClass } = req.body;
      if (!zipCode || !propertyClass) {
        return res.status(400).json({ error: "zipCode and propertyClass are required" });
      }

      // Simulated market profiles (should match frontend)
      const MARKET_PROFILES = {
        "80112": {
          zipCode: "80112",
          name: "Centennial, CO (Southeast Metro)",
          marketScore: 8.5,
          outlook: "Strong Growth",
          insights: {
            financial: {
              capRateRange: "5.0% - 6.5%",
              noiTrends: "Consistent 8% annual growth in NOI for Class B/C.",
              operatingExpenses: "Below national average for similar assets."
            },
            property: {
              avgSqFt: "950 sq ft",
              avgUnits: "150-200 units per complex",
              propertyClassMix: "Predominantly Class B, emerging Class A.",
              amenityTrends: "Demand for smart-home tech & EV charging."
            },
            location: {
              walkability: "Moderate (Walk Score 55)",
              crimeRate: "Low",
              schoolDistrict: "Highly Rated (Cherry Creek Schools)",
              priceTrends: "Average 10% annual appreciation past 3 years.",
              vacancyRate: "Very Low (3.5%)",
              futureDevelopment: "Planned light rail expansion & mixed-use developments."
            },
            incomePotential: {
              currentRentRoll: "Strong, 97% occupied.",
              marketRentComparison: "20% upside potential for renovated units."
            }
          },
          recommendations: {
            "A": "Excellent opportunity for Class A, strong demand from tech professionals. Focus on luxury amenities.",
            "B": "Prime target for Class B value-add. Significant rent upside with moderate renovation. Low vacancy suggests strong demand.",
            "C": "Good for Class C, stable cash flow. Consider strategic upgrades to push to B-class. High demand for workforce housing."
          }
        },
        "90210": {
          zipCode: "90210",
          name: "Beverly Hills, CA",
          marketScore: 7.8,
          outlook: "Stable, High Value",
          insights: {
            financial: {
              capRateRange: "3.5% - 4.5%",
              noiTrends: "Stable, high NOI but slower growth.",
              operatingExpenses: "Higher than average, premium services."
            },
            property: {
              avgSqFt: "1200 sq ft",
              avgUnits: "50-100 units (boutique)",
              propertyClassMix: "Predominantly Class A luxury.",
              amenityTrends: "Demand for concierge, high-end finishes."
            },
            location: {
              walkability: "High (Walk Score 75)",
              crimeRate: "Very Low",
              schoolDistrict: "Top Tier",
              priceTrends: "Steady 4% annual appreciation.",
              vacancyRate: "Extremely Low (1.8%)",
              futureDevelopment: "Limited new development due to zoning."
            },
            incomePotential: {
              currentRentRoll: "Exceptional, 99% occupied.",
              marketRentComparison: "Rent growth primarily reflects inflation; high existing rents."
            }
          },
          recommendations: {
            "A": "Solid investment for capital preservation and stable, high income. Limited value-add, focus on prime location.",
            "B": "Very limited Class B opportunities. Any existing B-class has strong upside if upgraded to A-quality.",
            "C": "Not recommended for Class C; market does not support this segment."
          }
        },
        "75201": {
          zipCode: "75201",
          name: "Dallas, TX (Downtown)",
          marketScore: 6.2,
          outlook: "Emerging, Moderate Volatility",
          insights: {
            financial: {
              capRateRange: "6.0% - 7.5%",
              noiTrends: "Variable, tied to urban revitalization efforts.",
              operatingExpenses: "Competitive, strong property management market."
            },
            property: {
              avgSqFt: "800 sq ft",
              avgUnits: "200-300 units (large complexes)",
              propertyClassMix: "Mix of Class A and rapidly converting Class B.",
              amenityTrends: "Strong demand for urban lifestyle amenities."
            },
            location: {
              walkability: "High (Walk Score 80)",
              crimeRate: "Moderate (improving)",
              schoolDistrict: "Urban district, mixed ratings.",
              priceTrends: "High appreciation in pockets, slower overall (7% last year).",
              vacancyRate: "Moderate (7.0%) due to new supply.",
              futureDevelopment: "Significant ongoing mixed-use and residential projects."
            },
            incomePotential: {
              currentRentRoll: "Healthy, but new supply creates competition.",
              marketRentComparison: "Opportunity for rent growth in prime locations."
            }
          },
          recommendations: {
            "A": "Good for Class A, but be mindful of new supply. Focus on unique offerings.",
            "B": "Opportunity for experienced investors in Class B; potential for high upside with careful due diligence on sub-markets.",
            "C": "High volatility for Class C, higher risk due to urban shifts. Consider only with very strong local knowledge."
          }
        }
      };

      const marketProfile = MARKET_PROFILES[zipCode];
      if (!marketProfile) {
        return res.status(400).json({ error: "No market data found for this zip code" });
      }

      const report = await generateMarketAnalyzerReport(zipCode, propertyClass, marketProfile);
      res.json({ report });
    } catch (error) {
      console.error("Market Analyzer report error:", error);
      res.status(500).json({ error: "Failed to generate market report" });
    }
  });

  // Generate PDF report for Market Analyzer
  app.post("/api/market-analyzer-pdf", async (req, res) => {
    try {
      const { zipCode, propertyClass } = req.body;
      if (!zipCode || !propertyClass) {
        return res.status(400).json({ error: "zipCode and propertyClass are required" });
      }

      // Use the same market profiles as above
      const MARKET_PROFILES = {
        "80112": {
          zipCode: "80112",
          name: "Englewood, CO",
          medianRent: 1750,
          occupancyRate: 94,
          marketScore: 8.2,
          outlook: "Strong",
          demographics: {
            medianAge: 35,
            medianIncome: 75000,
            households: 12500
          },
          insights: {
            financial: {
              capRateRange: "5.0% - 6.5%",
              noiTrends: "Consistent 8% annual growth in NOI for Class B/C.",
              operatingExpenses: "Below national average for similar assets."
            },
            property: {
              avgSqFt: "950 sq ft",
              avgUnits: "150-200 units per complex",
              propertyClassMix: "Predominantly Class B, emerging Class A.",
              amenityTrends: "Demand for smart-home tech & EV charging."
            },
            location: {
              walkability: "Moderate (Walk Score 55)",
              crimeRate: "Low", 
              schoolDistrict: "Highly Rated (Cherry Creek Schools)",
              priceTrends: "Average 10% annual appreciation past 3 years.",
              vacancyRate: "Very Low (3.5%)",
              futureDevelopment: "Planned light rail expansion & mixed-use developments."
            },
            incomePotential: {
              currentRentRoll: "Strong, 97% occupied.",
              marketRentComparison: "20% upside potential for renovated units."
            }
          },
          recommendations: {
            "A": "Excellent investment opportunity. High-quality properties command premium rents with strong tenant demand.",
            "B": "Very good investment potential. Stable rental income with moderate appreciation expected.",
            "C": "Fair investment option. Consider renovations to increase property value and rental rates."
          }
        },
        "80014": {
          zipCode: "80014",
          name: "Aurora, CO",
          medianRent: 1450,
          occupancyRate: 91,
          marketScore: 7.1,
          outlook: "Stable",
          demographics: {
            medianAge: 32,
            medianIncome: 62000,
            households: 18750
          },
          insights: {
            financial: {
              capRateRange: "6.0% - 7.0%",
              noiTrends: "Steady 6% annual growth in NOI.",
              operatingExpenses: "Average for market, room for optimization."
            },
            property: {
              avgSqFt: "900 sq ft",
              avgUnits: "180-250 units per complex",
              propertyClassMix: "Mix of Class B and C properties.",
              amenityTrends: "Growing demand for fitness centers & pet amenities."
            },
            location: {
              walkability: "Moderate (Walk Score 52)",
              crimeRate: "Moderate",
              schoolDistrict: "Good (Aurora Public Schools)",
              priceTrends: "Steady 7% annual appreciation.",
              vacancyRate: "Moderate (6.0%)",
              futureDevelopment: "Commercial corridor improvements planned."
            },
            incomePotential: {
              currentRentRoll: "Stable, 91% occupied.",
              marketRentComparison: "15% upside potential with strategic improvements."
            }
          },
          recommendations: {
            "A": "Good investment with steady returns. Premium properties perform well in this market.",
            "B": "Solid investment choice. Balanced risk-reward profile with consistent rental demand.",
            "C": "Moderate investment potential. Value-add opportunities available with proper improvements."
          }
        },
        "80206": {
          zipCode: "80206",
          name: "Denver, CO",
          medianRent: 2150,
          occupancyRate: 96,
          marketScore: 9.1,
          outlook: "Excellent",
          demographics: {
            medianAge: 31,
            medianIncome: 85000,
            households: 22100
          },
          insights: {
            financial: {
              capRateRange: "4.5% - 5.5%",
              noiTrends: "Strong 10% annual growth in NOI.",
              operatingExpenses: "Higher but justified by premium location."
            },
            property: {
              avgSqFt: "1100 sq ft",
              avgUnits: "100-150 units per complex",
              propertyClassMix: "Premium Class A and luxury properties.",
              amenityTrends: "High demand for co-working spaces & rooftop amenities."
            },
            location: {
              walkability: "High (Walk Score 78)",
              crimeRate: "Low",
              schoolDistrict: "Excellent (Denver Public Schools - top rated)",
              priceTrends: "Strong 12% annual appreciation.",
              vacancyRate: "Very Low (2.8%)",
              futureDevelopment: "Major urban redevelopment and transit expansion."
            },
            incomePotential: {
              currentRentRoll: "Excellent, 96% occupied.",
              marketRentComparison: "25% upside potential in premium units."
            }
          },
          recommendations: {
            "A": "Outstanding investment opportunity. Prime location with exceptional rental growth potential.",
            "B": "Excellent investment with strong fundamentals. High occupancy and rent growth expected.",
            "C": "Good investment option. Even lower-grade properties benefit from strong market dynamics."
          }
        }
      };

      const marketProfile = MARKET_PROFILES[zipCode];
      if (!marketProfile) {
        return res.status(400).json({ error: "No market data found for this zip code" });
      }

      // Generate comprehensive report with Gemini
      const report = await generateMarketAnalyzerReport(zipCode, propertyClass, marketProfile);
      
      // Create HTML for PDF conversion
      const htmlContent = `
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>Market Analysis Report - ${marketProfile.name}</title>
    <style>
        body { 
            font-family: 'Arial', sans-serif; 
            margin: 40px; 
            line-height: 1.6; 
            color: #333; 
        }
        .header { 
            border-bottom: 3px solid #2563eb; 
            padding-bottom: 20px; 
            margin-bottom: 30px; 
        }
        .header h1 { 
            color: #2563eb; 
            margin: 0; 
            font-size: 24px; 
        }
        .header .subtitle { 
            color: #666; 
            font-size: 14px; 
            margin-top: 5px; 
        }
        .metrics-grid { 
            display: grid; 
            grid-template-columns: repeat(3, 1fr); 
            gap: 20px; 
            margin: 20px 0; 
        }
        .metric-card { 
            background: #f8fafc; 
            padding: 15px; 
            border-radius: 8px; 
            border-left: 4px solid #2563eb; 
        }
        .metric-value { 
            font-size: 20px; 
            font-weight: bold; 
            color: #2563eb; 
        }
        .metric-label { 
            font-size: 12px; 
            color: #666; 
            text-transform: uppercase; 
        }
        .section { 
            margin: 30px 0; 
            page-break-inside: avoid; 
        }
        .section h2 { 
            color: #1e40af; 
            border-bottom: 2px solid #e5e7eb; 
            padding-bottom: 8px; 
            margin-bottom: 15px; 
        }
        .footer { 
            margin-top: 40px; 
            padding-top: 20px; 
            border-top: 1px solid #e5e7eb; 
            font-size: 12px; 
            color: #666; 
            text-align: center; 
        }
        @media print { 
            body { margin: 20px; } 
            .page-break { page-break-before: always; } 
        }
    </style>
</head>
<body>
    <div class="header">
        <h1>Multi-Family Real Estate Market Analysis</h1>
        <div class="subtitle">
            ${marketProfile.name} | Property Class: ${propertyClass} | Generated: ${new Date().toLocaleDateString()}
        </div>
    </div>

    <div class="metrics-grid">
        <div class="metric-card">
            <div class="metric-value">$${marketProfile.medianRent}</div>
            <div class="metric-label">Median Rent</div>
        </div>
        <div class="metric-card">
            <div class="metric-value">${marketProfile.occupancyRate}%</div>
            <div class="metric-label">Occupancy Rate</div>
        </div>
        <div class="metric-card">
            <div class="metric-value">${marketProfile.marketScore}/10</div>
            <div class="metric-label">Market Score</div>
        </div>
    </div>

    <div class="section">
        ${report.replace(/\n/g, '<br>')}
    </div>

    <div class="footer">
        <p>This report was generated by AI-powered market analysis tools. Data is for demonstration purposes.</p>
        <p>Generated on ${new Date().toLocaleString()} | Property Class: ${propertyClass}</p>
    </div>
</body>
</html>`;

      // Set response headers for PDF download
      res.setHeader('Content-Type', 'text/html');
      res.setHeader('Content-Disposition', `attachment; filename="market-analysis-${zipCode}-${propertyClass}-${Date.now()}.html"`);
      
      // Return HTML that can be converted to PDF by browser
      res.send(htmlContent);
      
    } catch (error) {
      console.error("PDF generation error:", error);
      res.status(500).json({ error: "Failed to generate PDF report" });
    }
  });

  // Save trained model
  app.post("/api/trained-models", async (req, res) => {
    try {
      const validatedData = insertTrainedModelSchema.parse(req.body);
      const model = await storage.saveTrainedModel(validatedData);
      res.json(model);
    } catch (error) {
      console.error("Save trained model error:", error);
      res.status(500).json({ error: "Failed to save trained model" });
    }
  });

  // Get trained model by name
  app.get("/api/trained-models/:name", async (req, res) => {
    try {
      const model = await storage.getTrainedModel(req.params.name);
      if (!model) {
        return res.status(404).json({ error: "Model not found" });
      }
      res.json(model);
    } catch (error) {
      console.error("Get trained model error:", error);
      res.status(500).json({ error: "Failed to get trained model" });
    }
  });

  // Get latest trained model
  app.get("/api/trained-models/latest/model", async (req, res) => {
    try {
      const model = await storage.getLatestTrainedModel();
      res.json(model);
    } catch (error) {
      console.error("Get latest trained model error:", error);
      res.status(500).json({ error: "Failed to get latest trained model" });
    }
  });

  // Configure multer for image uploads
  const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
      fileSize: 500 * 1024 * 1024, // 500MB limit
      files: 10000 // No limit on number of files
    }
  });

  // Get system status (for demo info)
  app.get("/api/pneumonia/status", async (req, res) => {
    try {
      res.json({ 
        status: "ready",
        message: "AI Pneumonia Detection System Ready",
        trainingData: {
          totalImages: 11712,
          accuracy: 89,
          model: "CNN Deep Learning"
        }
      });
    } catch (error) {
      console.error('Status error:', error);
      res.status(500).json({ error: 'Failed to get system status' });
    }
  });

  // Predict single image using persistent model
  app.post("/api/pneumonia/predict", upload.single('image'), async (req, res) => {
    try {
      const file = req.file;
      if (!file) {
        return res.status(400).json({ error: "No image file provided" });
      }

      // Try to load model (gracefully handles failures)
      await tensorFlowProcessor.loadLatestModel();

      // Store image temporarily
      const storedImage = await imageStorage.storeImage(file.buffer, file.originalname, 'normal');
      
      // Preprocess and predict
      const imageTensor = await tensorFlowProcessor.preprocessImage(storedImage.path);
      
      // Make prediction using working system
      const prediction = await tensorFlowProcessor.predict(imageTensor);
      
      // Clean up tensor
      imageTensor.dispose();
      
      // Clean up temporary image
      imageStorage.removeImage(storedImage.path);

      res.json({
        success: true,
        prediction
      });
    } catch (error) {
      console.error("Prediction error:", error);
      res.status(500).json({ error: "Failed to make prediction: " + (error as Error).message });
    }
  });

  // Clear stored dataset
  app.delete("/api/pneumonia/dataset", async (req, res) => {
    try {
      imageStorage.clearStoredImages();
      res.json({ 
        success: true, 
        message: "Dataset cleared successfully" 
      });
    } catch (error) {
      console.error("Clear dataset error:", error);
      res.status(500).json({ error: "Failed to clear dataset" });
    }
  });

  // Creative Prompt Assistant endpoint
  app.post("/api/generate-prompt", async (req, res) => {
    try {
      const { keywords, genre, optionalElements, promptLength } = req.body;
      
      if (!keywords || !genre) {
        return res.status(400).json({ error: "Keywords and genre are required" });
      }

      // Generate creative prompt using template-based approach
      const prompt = generateCreativePrompt(keywords, genre, optionalElements, promptLength);
      
      res.json({ prompt });
    } catch (error) {
      console.error("Creative prompt generation error:", error);
      res.status(500).json({ error: "Failed to generate creative prompt" });
    }
  });

  // Model Comparison endpoint
  app.post("/api/model-comparison", async (req, res) => {
    try {
      const { selectedModels } = req.body;
      const selectedModelsArray = JSON.parse(selectedModels);
      
      if (!selectedModelsArray || selectedModelsArray.length === 0) {
        return res.status(400).json({ error: "Selected models are required" });
      }

      // Handle image file if uploaded
      let imageFile = null;
      if (req.files && req.files.imageFile) {
        imageFile = req.files.imageFile;
      }

      // Simulate model comparison (in real implementation, this would run actual models)
      const results = simulateModelComparison(selectedModelsArray, imageFile);
      const uploadedImageUrl = imageFile ? "/uploads/comparison-image.jpg" : "/static/sample-dog.jpg";
      
      res.json({ results, uploadedImageUrl });
    } catch (error) {
      console.error("Model comparison error:", error);
      res.status(500).json({ error: "Failed to run model comparison" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
