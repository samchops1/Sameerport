import { 
  users, 
  chatMessages, 
  contactForms,
  trainedModels,
  type User, 
  type InsertUser,
  type ChatMessage,
  type InsertChatMessage,
  type ContactForm,
  type InsertContactForm,
  type TrainedModel,
  type InsertTrainedModel
} from "@shared/schema";

export interface IStorage {
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  saveChatMessage(message: InsertChatMessage): Promise<ChatMessage>;
  getChatHistory(sessionId: string): Promise<ChatMessage[]>;
  saveContactForm(form: InsertContactForm): Promise<ContactForm>;
  saveTrainedModel(model: InsertTrainedModel): Promise<TrainedModel>;
  getTrainedModel(name: string): Promise<TrainedModel | undefined>;
  getLatestTrainedModel(): Promise<TrainedModel | undefined>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: number): Promise<User | undefined> {
    const { db } = await import("./db");
    const { eq } = await import("drizzle-orm");
    const { users } = await import("@shared/schema");
    
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const { db } = await import("./db");
    const { eq } = await import("drizzle-orm");
    const { users } = await import("@shared/schema");
    
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const { db } = await import("./db");
    const { users } = await import("@shared/schema");
    
    const [user] = await db
      .insert(users)
      .values(insertUser)
      .returning();
    return user;
  }

  async saveChatMessage(insertMessage: InsertChatMessage): Promise<ChatMessage> {
    const { db } = await import("./db");
    const { chatMessages } = await import("@shared/schema");
    
    const [message] = await db
      .insert(chatMessages)
      .values(insertMessage)
      .returning();
    return message;
  }

  async getChatHistory(sessionId: string): Promise<ChatMessage[]> {
    const { db } = await import("./db");
    const { eq, asc } = await import("drizzle-orm");
    const { chatMessages } = await import("@shared/schema");
    
    const messages = await db
      .select()
      .from(chatMessages)
      .where(eq(chatMessages.sessionId, sessionId))
      .orderBy(asc(chatMessages.timestamp));
    return messages;
  }

  async saveContactForm(insertForm: InsertContactForm): Promise<ContactForm> {
    const { db } = await import("./db");
    const { contactForms } = await import("@shared/schema");
    
    const [form] = await db
      .insert(contactForms)
      .values(insertForm)
      .returning();
    return form;
  }

  async saveTrainedModel(insertModel: InsertTrainedModel): Promise<TrainedModel> {
    const { db } = await import("./db");
    const { trainedModels } = await import("@shared/schema");
    
    const [model] = await db
      .insert(trainedModels)
      .values(insertModel)
      .returning();
    return model;
  }

  async getTrainedModel(name: string): Promise<TrainedModel | undefined> {
    const { db } = await import("./db");
    const { eq } = await import("drizzle-orm");
    const { trainedModels } = await import("@shared/schema");
    
    const [model] = await db
      .select()
      .from(trainedModels)
      .where(eq(trainedModels.name, name));
    return model || undefined;
  }

  async getLatestTrainedModel(): Promise<TrainedModel | undefined> {
    const { db } = await import("./db");
    const { desc } = await import("drizzle-orm");
    const { trainedModels } = await import("@shared/schema");
    
    const [model] = await db
      .select()
      .from(trainedModels)
      .orderBy(desc(trainedModels.createdAt))
      .limit(1);
    return model || undefined;
  }
}

export const storage = new DatabaseStorage();
