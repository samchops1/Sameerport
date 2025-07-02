import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertChatMessageSchema, insertContactFormSchema } from "@shared/schema";
import { generateChatResponse } from "./services/gemini";
import { sendContactFormEmail } from "./services/email";
import { analyzePropertyImage, getAssetRecommendations } from "./services/vision";
import { generateTool } from "./services/code-generation";
import { analyzeCompliance } from "./services/compliance";
import { createAvatarSession, getSessionStatus, sendAvatarMessage, closeAvatarSession, getKnowledgeBaseId, getAuthToken, createResumeKnowledgeBase } from "./services/akool";
import { z } from "zod";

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

  const httpServer = createServer(app);
  return httpServer;
}
