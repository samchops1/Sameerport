import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertChatMessageSchema, insertContactFormSchema } from "@shared/schema";
import { generateChatResponse } from "./services/gemini";
import { sendContactFormEmail } from "./services/email";
import { createAvatarSession, getSessionStatus, sendAvatarMessage, closeAvatarSession, getKnowledgeBaseId, getAuthToken } from "./services/akool";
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

  // Send message to avatar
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

  const httpServer = createServer(app);
  return httpServer;
}
