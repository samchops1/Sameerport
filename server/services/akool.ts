import { fileURLToPath } from 'url';
import fs from 'fs';
import path from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const AKOOL_CLIENT_ID = 'VE00Yc+b1ZveefbEAf53bg==';
const AKOOL_CLIENT_SECRET = '1tJndAtSK9atykSxD63QNUprihflBRt8';
const AVATAR_ID = 'n1nD_6BDQenbjvXrcqBFG';

let authToken: string = "";
let tokenExpiresAt: number = 0;

interface KnowledgeBase {
  _id: string;
  name: string;
  docs: Array<{ name: string; url: string; size: number }>;
  urls: string[];
}

interface AvatarSession {
  _id: string;
  status: number;
  stream_type: string;
  credentials: {
    agora_uid: number;
    agora_app_id: string;
    agora_channel: string;
    agora_token: string;
  };
}

// Get authentication token
async function getAuthToken(): Promise<string> {
  if (authToken && Date.now() < tokenExpiresAt) {
    return authToken;
  }

  try {
    const response = await fetch('https://openapi.akool.com/api/open/v3/getToken', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        clientId: AKOOL_CLIENT_ID,
        clientSecret: AKOOL_CLIENT_SECRET,
      }),
    });

    const data = await response.json();
    
    if (data.code === 1000 && data.token) {
      authToken = data.token;
      // Tokens typically last 24 hours, set expiry for 23 hours
      tokenExpiresAt = Date.now() + (23 * 60 * 60 * 1000);
      console.log('Akool authentication successful');
      return authToken;
    } else {
      throw new Error(`Authentication failed: ${data.msg || data.message || 'Unknown error'}`);
    }
  } catch (error) {
    console.error('Failed to get Akool auth token:', error);
    throw error;
  }
}

// Create knowledge base with resume data
export async function createResumeKnowledgeBase(): Promise<string> {
  const token = await getAuthToken();
  
  try {
    // Create knowledge base with resume content  
    const response = await fetch('https://openapi.akool.com/api/open/v4/knowledge/create', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        name: 'Sameer Chopra Professional Resume',
        prologue: 'Hello! I am Sameer Chopra\'s AI assistant. I can answer questions about his 17+ years of technology leadership experience, skills, and career achievements.',
        prompt: 'You are an AI assistant representing Sameer Chopra, an accomplished technology executive with 17+ years of experience in software development, team leadership, and business growth. Answer questions professionally about his career based on his complete resume. Focus on his experience with enterprise software, team management, technical architecture, and business impact.',
        docs: [
          {
            name: 'Resume-Sameer-Chopra-Madison-Davis-LLC',
            url: 'https://firebasestorage.googleapis.com/v0/b/replit-assets.appspot.com/o/uploads%2FResume-Sameer-Chopra-Madison-Davis%2C-LLC_1750879767993.pdf?alt=media'
          }
        ],
        urls: []
      }),
    });

    const data = await response.json();
    
    if (data.code === 1000) {
      console.log('Knowledge base created successfully:', data.data._id);
      return data.data._id;
    } else {
      throw new Error(`Failed to create knowledge base: ${data.msg}`);
    }
  } catch (error) {
    console.error('Failed to create knowledge base:', error);
    throw error;
  }
}

// Get or create knowledge base
export async function getKnowledgeBaseId(): Promise<string> {
  const token = await getAuthToken();
  
  try {
    // First, try to find existing knowledge base
    const response = await fetch('https://openapi.akool.com/api/open/v4/knowledge/list?page=1&size=100', {
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });

    const data = await response.json();
    
    if (data.code === 1000) {
      // Look for existing resume knowledge base
      const existingKB = data.data.find((kb: KnowledgeBase) => 
        kb.name?.includes('Sameer Chopra') || kb.name?.includes('Resume')
      );
      
      if (existingKB) {
        console.log('Found existing knowledge base:', existingKB._id);
        return existingKB._id;
      }
    }
    
    // If no existing knowledge base found, create new one
    console.log('No existing knowledge base found, creating new one...');
    return await createResumeKnowledgeBase();
  } catch (error) {
    console.error('Failed to get knowledge base:', error);
    // Fallback to creating new knowledge base
    return await createResumeKnowledgeBase();
  }
}

// Create avatar session
export async function createAvatarSession(): Promise<AvatarSession> {
  const token = await getAuthToken();
  
  try {
    const response = await fetch('https://openapi.akool.com/api/open/v4/liveAvatar/session/create', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        avatar_id: AVATAR_ID,
        duration: 3600, // 1 hour session
        knowledge_id: await getKnowledgeBaseId() // Include resume knowledge base
      }),
    });

    const data = await response.json();
    
    if (data.code === 1000) {
      console.log('Avatar session created successfully:', data.data._id);
      return data.data;
    } else {
      throw new Error(`Failed to create avatar session: ${data.msg}`);
    }
  } catch (error) {
    console.error('Failed to create avatar session:', error);
    throw error;
  }
}

// Get session status
export async function getSessionStatus(sessionId: string): Promise<AvatarSession> {
  const token = await getAuthToken();
  
  try {
    const response = await fetch(`https://openapi.akool.com/api/open/v4/liveAvatar/session/detail?id=${sessionId}`, {
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });

    const data = await response.json();
    
    if (data.code === 1000) {
      return data.data;
    } else {
      throw new Error(`Failed to get session status: ${data.msg}`);
    }
  } catch (error) {
    console.error('Failed to get session status:', error);
    throw error;
  }
}

// Send message to avatar
export async function sendAvatarMessage(sessionId: string, message: string): Promise<void> {
  const token = await getAuthToken();
  
  try {
    const response = await fetch('https://openapi.akool.com/api/open/v3/liveAvatar/sendMsg', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        sessionId: sessionId,
        message: message,
      }),
    });

    const data = await response.json();
    console.log('Avatar message response:', data);
    
    if (data.code !== 1000) {
      throw new Error(`Failed to send message: ${data.msg || data.message || 'Unknown error'}`);
    }
  } catch (error) {
    console.error('Failed to send avatar message:', error);
    throw error;
  }
}

// Close avatar session
export async function closeAvatarSession(sessionId: string): Promise<void> {
  const token = await getAuthToken();
  
  try {
    const response = await fetch('https://openapi.akool.com/api/open/v4/liveAvatar/session/close', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        id: sessionId,
      }),
    });

    const data = await response.json();
    
    if (data.code === 1000) {
      console.log('Avatar session closed successfully');
    } else {
      console.error('Failed to close avatar session:', data.msg);
    }
  } catch (error) {
    console.error('Failed to close avatar session:', error);
  }
}