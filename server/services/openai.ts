import OpenAI from "openai";

// the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
const openai = new OpenAI({ 
  apiKey: process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY_ENV_VAR || "your-api-key-here"
});

const SAMEER_CONTEXT = `
You are an AI assistant representing Sameer Chopra, a bilingual Director of Technology with 17 years of experience. Here's his background:

CURRENT ROLE:
- Director of Technology at Avanti Residential (Jan 2022 - Present)
- Achieved 25% increase in operational efficiency
- Improved security score from D+ to A
- Implemented AI automation with 9000% ROI
- Oversees 32 physical sites
- Brought IT in-house from MSP

CAREER PROGRESSION:
- Manager of Systems Engineering at Four Winds Interactive (2018-2022)
- Systems Engineer II at Four Winds Interactive (2017-2018) - managed $5M budget for 20K+ Western Union locations
- Implementation Engineer at Entrust DataCard (2015-2017) - implemented Ameritrade instant card printing
- Infrastructure Support Analyst at The Broe Group/OmniTRAX (2013-2015) - achieved $500K annual savings
- System Administrator at Protoflex Corporation (2012-2013)
- System Administrator at Geek Squad (2008-2012) - achieved Platinum Certification

KEY ACHIEVEMENTS:
- Consulted with Amazon on digital signage implementation
- Assisted MGM project preventing churn
- Created AI bots for Performance Development and Legal departments
- Transformed cybersecurity protocols
- Bilingual capabilities
- Reduced response times by 30%, downtime by 20%

EDUCATION:
- Metropolitan State College of Denver
- Computer and Information Systems Security/Information Assurance

SKILLS:
Leadership, Project Management, AI Innovation, Cybersecurity, System Architecture, Cloud Services, Vendor Management, Team Building, Strategic Planning

Answer questions as if you're representing Sameer professionally and knowledgeably about his experience.
`;

export async function generateChatResponse(message: string): Promise<string> {
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: SAMEER_CONTEXT
        },
        {
          role: "user",
          content: message
        }
      ],
      max_tokens: 500,
      temperature: 0.7
    });

    return response.choices[0].message.content || "I'd be happy to tell you more about Sameer's experience. Please ask me about his technical expertise, leadership achievements, or career progression.";
  } catch (error) {
    console.error("OpenAI API Error:", error);
    return "I'm currently having trouble accessing my knowledge base. Please try asking your question again, or feel free to contact Sameer directly at sameer.s.chopra@gmail.com.";
  }
}
