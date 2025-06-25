import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertChatMessageSchema, insertContactFormSchema } from "@shared/schema";
import { generateChatResponse } from "./services/gemini";
import { sendContactFormEmail } from "./services/email";
import { createAvatarSession, getSessionStatus, sendAvatarMessage, closeAvatarSession, getKnowledgeBaseId } from "./services/akool";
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

  const httpServer = createServer(app);
  return httpServer;
}
