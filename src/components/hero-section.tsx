import { motion } from "framer-motion";
import React from "react";
import { Button } from "./ui/button";
import { Card, CardContent } from "./ui/card";
import { Badge } from "./ui/badge";
import { keyStats } from "../lib/resume-data";

export default function HeroSection() {
  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <section id="home" className="min-h-screen flex items-center justify-center relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 z-0">
        <div className="w-full h-full bg-gradient-to-br from-blue-50 to-orange-50 opacity-30" />
      </div>
      
      <div className="relative z-10 max-w-6xl mx-auto px-6 lg:px-8 text-center">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="mb-8"
        >
          <Badge variant="secondary" className="mb-6 text-blue-600 bg-blue-100">
            Director of Technology
          </Badge>
          
          <h1 className="font-serif text-5xl lg:text-7xl font-bold text-gray-800 mb-6 leading-tight">
            Driving IT Excellence<br/>
            <span className="text-blue-600">Through Innovation</span>
          </h1>
          
          <p className="text-xl lg:text-2xl text-gray-600 mb-8 max-w-3xl mx-auto leading-relaxed">
            Bilingual technology leader with 17 years of experience transforming infrastructure 
            and team dynamics for global leaders like Amazon and MGM. <strong>Pioneer in AI Tool Maker technology</strong> - creating any custom application from natural language.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-12"
        >
          <Button 
            size="lg"
            onClick={() => scrollToSection("timeline")}
            className="bg-gray-800 hover:bg-gray-700 text-white px-8 py-4 text-lg"
          >
            Explore My Journey
          </Button>
          <Button 
            variant="outline"
            size="lg"
            onClick={() => window.location.href = '/showcase'}
            className="border-green-600 text-green-600 hover:bg-green-600 hover:text-white px-8 py-4 text-lg"
          >
            <span className="mr-2">🚀</span>
            AI Showcases
          </Button>
          <Button 
            variant="outline"
            size="lg"
            onClick={() => scrollToSection("ai-chat")}
            className="border-blue-600 text-blue-600 hover:bg-blue-600 hover:text-white px-8 py-4 text-lg"
          >
            <span className="mr-2">🤖</span>
            Ask AI About Me
          </Button>
        </motion.div>

        {/* Key Stats */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto"
        >
          {keyStats.map((stat, index) => (
            <Card key={index} className="bg-white/80 backdrop-blur-sm border-gray-200">
              <CardContent className="p-6 text-center">
                <div className={`text-3xl font-bold ${stat.color} mb-2`}>
                  {stat.value}
                </div>
                <div className="text-gray-600">{stat.label}</div>
              </CardContent>
            </Card>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
