import { 
  users, 
  chatMessages, 
  contactForms,
  type User, 
  type InsertUser,
  type ChatMessage,
  type InsertChatMessage,
  type ContactForm,
  type InsertContactForm
} from "@shared/schema";

export interface IStorage {
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  saveChatMessage(message: InsertChatMessage): Promise<ChatMessage>;
  getChatHistory(sessionId: string): Promise<ChatMessage[]>;
  saveContactForm(form: InsertContactForm): Promise<ContactForm>;
}

export class MemStorage implements IStorage {
  private users: Map<number, User>;
  private chatMessages: Map<number, ChatMessage>;
  private contactForms: Map<number, ContactForm>;
  private currentUserId: number;
  private currentChatId: number;
  private currentContactId: number;

  constructor() {
    this.users = new Map();
    this.chatMessages = new Map();
    this.contactForms = new Map();
    this.currentUserId = 1;
    this.currentChatId = 1;
    this.currentContactId = 1;
  }

  async getUser(id: number): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = this.currentUserId++;
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async saveChatMessage(insertMessage: InsertChatMessage): Promise<ChatMessage> {
    const id = this.currentChatId++;
    const message: ChatMessage = { 
      ...insertMessage, 
      id, 
      timestamp: new Date() 
    };
    this.chatMessages.set(id, message);
    return message;
  }

  async getChatHistory(sessionId: string): Promise<ChatMessage[]> {
    return Array.from(this.chatMessages.values())
      .filter(msg => msg.sessionId === sessionId)
      .sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());
  }

  async saveContactForm(insertForm: InsertContactForm): Promise<ContactForm> {
    const id = this.currentContactId++;
    const form: ContactForm = { 
      ...insertForm, 
      id, 
      timestamp: new Date() 
    };
    this.contactForms.set(id, form);
    return form;
  }
}

export const storage = new MemStorage();
