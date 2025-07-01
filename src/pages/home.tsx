import React from "react";
import Navigation from "../components/navigation";
import HeroSection from "../components/hero-section";
import Timeline from "../components/timeline";
import SkillsSection from "../components/skills-section";
import AiShowcasesSection from "../components/ai-showcases-section";
import AiChatSection from "../components/ai-chat-section";
import LiveAvatarSection from "../components/live-avatar-section";
import LinkedInSection from "../components/linkedin-section";
import ContactSection from "../components/contact-section";
import { contactInfo } from "../lib/resume-data";
import { Mail, Phone, Linkedin } from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-screen bg-white">
      <Navigation />
      <HeroSection />
      <Timeline />
      <SkillsSection />
      <AiShowcasesSection />
      <AiChatSection />
      <LiveAvatarSection />
      <LinkedInSection />
      <ContactSection />
      
      {/* Footer */}
      <footer className="bg-gray-800 text-white py-12">
        <div className="max-w-6xl mx-auto px-6 lg:px-8 text-center">
          <div className="font-serif text-2xl font-semibold mb-4">Sameer Chopra</div>
          <p className="text-gray-300 mb-6">Director of Technology | AI Innovator | Cybersecurity Expert</p>
          <div className="flex justify-center space-x-6 mb-8">
            <a 
              href={`mailto:${contactInfo.email}`}
              className="text-gray-300 hover:text-white transition-colors"
            >
              <Mail className="h-6 w-6" />
            </a>
            <a 
              href={`tel:${contactInfo.phone}`}
              className="text-gray-300 hover:text-white transition-colors"
            >
              <Phone className="h-6 w-6" />
            </a>
            <a 
              href="https://www.linkedin.com/in/sameer-chopra-78721116/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-gray-300 hover:text-white transition-colors"
            >
              <Linkedin className="h-6 w-6" />
            </a>
          </div>
          <div className="pt-8 border-t border-gray-700 text-gray-400 text-sm">
            © 2024 Sameer Chopra. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}
