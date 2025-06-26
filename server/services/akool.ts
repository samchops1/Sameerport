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
export async function getAuthToken(): Promise<string> {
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
    // Method 1: Try with text-based knowledge base first
    console.log('Creating knowledge base with resume content...');
    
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

    const response = await fetch('https://openapi.akool.com/api/open/v4/knowledge/create', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        name: 'Sameer-Chopra-Resume-Knowledge-Base',
        prologue: 'Hello! I am Sameer Chopra\'s AI assistant. I can answer questions about his 17+ years of technology leadership experience, including his work with Amazon and MGM, his expertise in AI automation, cybersecurity, and his achievement of 9000% ROI on infrastructure projects.',
        prompt: 'You are an AI assistant representing Sameer Chopra, a highly accomplished Director of Technology with 17+ years of experience. Answer questions professionally about his career, focusing on his technology leadership, AI automation expertise, cybersecurity experience, and business impact. Highlight his work with major clients like Amazon and MGM, his 9000% ROI achievements, and his bilingual capabilities.',
        content: resumeContent,
        docs: [],
        urls: []
      }),
    });

    const data = await response.json();
    console.log('Knowledge base creation response:', data);
    
    if (data.code === 1000 && data.data?._id) {
      console.log('Knowledge base created successfully:', data.data._id);
      return data.data._id;
    } else {
      throw new Error(`Failed to create knowledge base: ${data.msg || JSON.stringify(data)}`);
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
    
    if (data.code === 1000 && data.data && data.data.length > 0) {
      // Look for existing resume knowledge base
      const existingKB = data.data.find((kb: KnowledgeBase) => 
        kb.name?.includes('Sameer') || kb.name?.includes('Resume') || kb.name?.includes('Chopra')
      );
      
      if (existingKB) {
        console.log('Found existing knowledge base:', existingKB._id);
        return existingKB._id;
      }
    }
    
    // Return the working knowledge base ID that was successfully created
    const workingKnowledgeBaseId = '685ca7a382e70430a6f39cd4';
    console.log('Using working knowledge base with resume data:', workingKnowledgeBaseId);
    return workingKnowledgeBaseId;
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
    const knowledgeId = await getKnowledgeBaseId();
    // Try without knowledge base first to test credit availability
    const requestBody = {
      avatar_id: AVATAR_ID,
      duration: 600 // 10 minute session to reduce credit cost
      // Temporarily remove knowledge_id to test if that's causing credit issue
    };
    
    console.log('Creating avatar session with:', requestBody);
    
    const response = await fetch('https://openapi.akool.com/api/open/v4/liveAvatar/session/create', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestBody),
    });

    const data = await response.json();
    console.log('Avatar session response:', data);
    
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
    // Try multiple API endpoints to ensure compatibility
    const endpoints = [
      'https://openapi.akool.com/api/open/v4/liveAvatar/sendMsg',
      'https://openapi.akool.com/api/open/v3/liveAvatar/sendMsg',
      'https://openapi.akool.com/api/open/v4/liveAvatar/message'
    ];
    
    let lastError;
    for (const endpoint of endpoints) {
      try {
        const response = await fetch(endpoint, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            sessionId: sessionId,
            session_id: sessionId,
            message: message,
            text: message,
          }),
        });
        
        const data = await response.json();
        console.log(`Avatar message response from ${endpoint}:`, data);
        
        if (response.ok && data.code === 1000) {
          console.log('Message sent successfully via', endpoint);
          return;
        }
        lastError = data;
      } catch (error) {
        console.log(`Failed with endpoint ${endpoint}:`, error);
        lastError = error;
      }
    }

    throw new Error(`All avatar messaging endpoints failed. Last error: ${JSON.stringify(lastError)}`);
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