import React from "react";
import { motion } from "framer-motion";
import { Card, CardContent } from "./ui/card";
import { 
  Users, 
  Cog, 
  Shield, 
  Bot, 
  Handshake, 
  Code,
  LucideIcon
} from "lucide-react";
import { skillCategories } from "../lib/resume-data";

const iconMap: Record<string, LucideIcon> = {
  users: Users,
  cogs: Cog,
  "shield-alt": Shield,
  robot: Bot,
  handshake: Handshake,
  code: Code
};

export default function SkillsSection() {
  return (
    <section id="skills" className="py-20">
      <div className="max-w-6xl mx-auto px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="font-serif text-4xl lg:text-5xl font-bold text-gray-800 mb-6">
            Technical Expertise
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            A comprehensive skill set developed through years of hands-on experience 
            and continuous learning in emerging technologies.
          </p>
        </div>

        {/* Skills Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {skillCategories.map((category, index) => {
            const IconComponent = iconMap[category.icon] || Code;
            
            return (
              <motion.div
                key={category.name}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                viewport={{ once: true }}
              >
                <Card className="h-full hover:shadow-xl transition-all duration-300">
                  <CardContent className="p-6">
                    <div className="flex items-center mb-4">
                      <IconComponent className={`h-8 w-8 mr-3 ${
                        index % 2 === 0 ? "text-blue-600" : "text-orange-600"
                      }`} />
                      <h3 className="font-serif text-xl font-semibold text-gray-800">
                        {category.name}
                      </h3>
                    </div>
                    <div className="space-y-2">
                      {category.skills.map((skill, skillIndex) => (
                        <div key={skillIndex} className="text-sm text-gray-600">
                          {skill}
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
