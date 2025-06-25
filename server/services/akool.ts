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
    console.log('Attempting Akool authentication with:', {
      clientId: AKOOL_CLIENT_ID,
      clientSecretLength: AKOOL_CLIENT_SECRET.length
    });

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

    console.log('Akool auth response status:', response.status);
    const data = await response.json();
    console.log('Akool auth response:', JSON.stringify(data, null, 2));
    
    if (data.code === 1000 && data.data?.token) {
      authToken = data.data.token;
      // Tokens typically last 24 hours, set expiry for 23 hours
      tokenExpiresAt = Date.now() + (23 * 60 * 60 * 1000);
      return authToken;
    } else {
      console.error('Auth failed with response:', data);
      throw new Error(`Authentication failed: ${data.msg || 'Unknown error'}`);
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
        name: 'Sameer Chopra Resume Knowledge Base',
        prologue: 'Hello! I\'m Sameer Chopra\'s AI assistant. I can answer questions about his 17+ years of technology leadership experience.',
        prompt: `You are an AI assistant representing Sameer Chopra, a technology leader with 17+ years of experience. 
        
        Key Background:
        - Current Director of Technology at Avanti Residential (Jan 2022 - Present)
        - Achieved 25% increase in operational efficiency, improved security score from D+ to A
        - Implemented AI automation with 9000% ROI, oversaw 32 physical sites
        - Previously Manager of Systems Engineering at Four Winds Interactive (Jan 2018 - Dec 2022)
        - Enhanced team vision, created technical SOPs, streamlined onboarding processes
        - Systems Engineer II at Four Winds Interactive (Jan 2017 - Dec 2018)
        - Managed $5M budget for 20K+ Western Union locations
        - Implementation Engineer at Entrust Datacard (Jan 2015 - Dec 2017)
        - Infrastructure Support Analyst at The Broe Group/OmniTRAX (Jan 2013 - Dec 2015)
        
        Education: Bachelor's in Computer Information Systems from University of Phoenix
        
        Core Skills: AI/ML Implementation, Cybersecurity, Cloud Infrastructure, Team Leadership, Process Optimization
        
        LinkedIn: https://www.linkedin.com/in/sameer-chopra-78721116/
        Email: sameer.s.chopra@gmail.com
        Location: Denver, Colorado
        
        Please answer questions professionally and focus on career-related topics. If asked about non-professional topics, politely redirect to career and technology leadership questions.`,
        urls: [
          'https://www.linkedin.com/in/sameer-chopra-78721116/'
        ]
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
  const knowledgeId = await getKnowledgeBaseId();
  
  try {
    const response = await fetch('https://openapi.akool.com/api/open/v4/liveAvatar/session/create', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        avatar_id: AVATAR_ID,
        knowledge_id: knowledgeId,
        duration: 3600, // 1 hour session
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
    const response = await fetch('https://openapi.akool.com/api/open/v4/liveAvatar/stream/message', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        id: sessionId,
        message: message,
      }),
    });

    const data = await response.json();
    
    if (data.code !== 1000) {
      throw new Error(`Failed to send message: ${data.msg}`);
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