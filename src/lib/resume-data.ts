export interface Experience {
  id: string;
  company: string;
  title: string;
  location?: string;
  startDate: string;
  endDate: string;
  achievements: string[];
  isCurrentRole?: boolean;
}

export interface Education {
  institution: string;
  degree: string;
  field: string;
}

export interface SkillCategory {
  name: string;
  icon: string;
  skills: string[];
}

export const experiences: Experience[] = [
  {
    id: "avanti",
    company: "Avanti Residential",
    title: "Director of Technology",
    startDate: "Jan 2022",
    endDate: "Present",
    isCurrentRole: true,
    achievements: [
      "Achieved 25% increase in operational efficiency",
      "Improved security score from D+ to A",
      "Implemented AI automation with 9000% ROI",
      "Oversaw 32 physical sites",
      "Brought IT in-house from MSP for Corporate",
      "Automated onboarding/offboarding process"
    ]
  },
  {
    id: "fwi-manager",
    company: "Four Winds Interactive",
    title: "Manager of Systems Engineering",
    startDate: "Jan 2018",
    endDate: "Dec 2022",
    achievements: [
      "Enhanced team vision and company goals",
      "Created technical SOPs improving productivity",
      "Streamlined onboarding processes",
      "Increased project ROI through process improvement"
    ]
  },
  {
    id: "fwi-engineer",
    company: "Four Winds Interactive",
    title: "Systems Engineer II",
    startDate: "Jan 2017",
    endDate: "Dec 2018",
    achievements: [
      "Managed $5M budget for 20K+ Western Union locations",
      "Consulted with Amazon on digital signage implementation",
      "Assisted MGM project preventing churn",
      "Delivered technical training and presentations"
    ]
  },
  {
    id: "entrust",
    company: "Entrust DataCard",
    title: "Implementation Engineer",
    startDate: "Jan 2015",
    endDate: "Dec 2017",
    achievements: [
      "Implemented Ameritrade instant card printing system",
      "Provided worldwide consulting to other engineers",
      "Programmed EMV chips and created SOPs",
      "Ranked top engineer for customer satisfaction"
    ]
  },
  {
    id: "broe",
    company: "The Broe Group/OmniTRAX",
    title: "Infrastructure Support Analyst",
    startDate: "Jan 2013",
    endDate: "Dec 2015",
    achievements: [
      "Reduced response time by 30%",
      "Achieved 20% reduction in downtime",
      "Increased productivity by 25%",
      "Generated $500K annual cost savings"
    ]
  },
  {
    id: "protoflex",
    company: "Protoflex Corporation",
    title: "System Administrator",
    startDate: "Jan 2012",
    endDate: "Dec 2013",
    achievements: [
      "Reduced system downtime by 30%",
      "Improved operational efficiency",
      "Proactive monitoring and maintenance"
    ]
  },
  {
    id: "geeksquad",
    company: "Geek Squad",
    title: "System Administrator",
    startDate: "Jan 2008",
    endDate: "Dec 2012",
    achievements: [
      "Achieved Platinum Certification",
      "Lowest turnaround time among 50+ technicians",
      "Leading Innovation Award Q2 2013",
      "Foundation of technical expertise"
    ]
  }
];

export const education: Education = {
  institution: "Metropolitan State College of Denver",
  degree: "Bachelor's Degree",
  field: "Computer and Information Systems Security/Information Assurance"
};

export const skillCategories: SkillCategory[] = [
  {
    name: "Leadership",
    icon: "users",
    skills: ["Team Building & Leadership", "Project Management", "Stakeholder Management", "Training & Mentoring", "Strategic Planning"]
  },
  {
    name: "Strategy",
    icon: "cogs",
    skills: ["Technology Strategy", "System Architecture", "IT Management", "Solution Engineering", "Vendor Management"]
  },
  {
    name: "Security",
    icon: "shield-alt",
    skills: ["Cybersecurity Protocols", "Data Management", "Cloud Services", "IT Implementations", "System Administration"]
  },
  {
    name: "Innovation",
    icon: "robot",
    skills: ["Artificial Intelligence", "New Technologies", "API Integrations", "Analytics Systems", "Process Automation"]
  },
  {
    name: "Relations",
    icon: "handshake",
    skills: ["Customer Service", "Relationship Building", "Cross-functional Collaboration", "Communication", "Bilingual Capabilities"]
  },
  {
    name: "Implementation",
    icon: "code",
    skills: ["System Integration", "Software Solutions", "Quality Assurance", "Technical Documentation", "Troubleshooting"]
  }
];

export const keyStats = [
  { label: "Years Experience", value: "17+", color: "text-blue-600" },
  { label: "ROI Achievement", value: "9000%", color: "text-orange-600" },
  { label: "Budget Managed", value: "$5M+", color: "text-blue-600" }
];

export const contactInfo = {
  email: "sameer.s.chopra@gmail.com",
  phone: "+1 (303) 523-4453",
  location: "Denver, Colorado",
  linkedin: "https://www.linkedin.com/in/sameer-chopra-78721116/"
};
