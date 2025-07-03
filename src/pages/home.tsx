import React, { useEffect } from "react";
import Navigation from "../components/navigation";
import HeroSection from "../components/hero-section";
import Timeline from "../components/timeline";
import SkillsSection from "../components/skills-section";

import AiChatSection from "../components/ai-chat-section";
import InterviewAvatarSection from "../components/interview-avatar-section";
import LinkedInSection from "../components/linkedin-section";
import ContactSection from "../components/contact-section";
import { contactInfo } from "../lib/resume-data";
import { Mail, Phone, Linkedin } from "lucide-react";

export default function Home() {
  useEffect(() => {
    // Force scroll to top immediately on mount
    window.scrollTo(0, 0);
    
    // Handle URL fragments when page loads (only if explicitly provided)
    const hash = window.location.hash.slice(1);
    if (hash) {
      setTimeout(() => {
        const element = document.getElementById(hash);
        if (element) {
          element.scrollIntoView({ behavior: "smooth" });
        }
      }, 500); // Longer delay to ensure scroll to top happens first
    }
  }, []);

  // Prevent any unwanted scrolling
  useEffect(() => {
    const preventAutoScroll = () => {
      if (window.location.pathname === "/" && !window.location.hash) {
        window.scrollTo(0, 0);
      }
    };
    
    // Set interval to aggressively maintain top position on mobile
    const interval = setInterval(preventAutoScroll, 100);
    
    // Clear after page is fully loaded
    setTimeout(() => clearInterval(interval), 2000);
    
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-white">
      <Navigation />
      <div id="home">
        <HeroSection />
      </div>
      <div id="timeline">
        <Timeline />
      </div>
      <div id="skills">
        <SkillsSection />
      </div>
      <div id="ai-chat">
        <AiChatSection />
      </div>
      <div id="live-avatar">
        <InterviewAvatarSection />
      </div>
      <div id="linkedin">
        <LinkedInSection />
      </div>
      <div id="contact">
        <ContactSection />
      </div>
      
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
