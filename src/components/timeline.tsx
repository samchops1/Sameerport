import React from "react";
import { motion } from "framer-motion";
import { Card, CardContent } from "./ui/card";
import { Badge } from "./ui/badge";
import { GraduationCap } from "lucide-react";
import { experiences, education } from "../lib/resume-data";

export default function Timeline() {
  return (
    <section id="timeline" className="py-20 bg-gray-50">
      <div className="max-w-6xl mx-auto px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="font-serif text-4xl lg:text-5xl font-bold text-gray-800 mb-6">
            Professional Journey
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            From technical support to technology leadership - a story of continuous growth, 
            innovation, and transformative impact across industry-leading organizations.
          </p>
        </div>

        {/* Timeline Container */}
        <div className="relative">
          {/* Timeline Line */}
          <div className="absolute left-1/2 transform -translate-x-1/2 w-1 bg-blue-600 h-full hidden lg:block"></div>
          
          {/* Timeline Items */}
          <div className="space-y-12">
            {experiences.map((exp, index) => (
              <motion.div
                key={exp.id}
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                viewport={{ once: true }}
                className={`relative flex items-center ${
                  index % 2 === 0 ? "lg:justify-start" : "lg:justify-end"
                }`}
              >
                {/* Desktop Layout */}
                <div className="hidden lg:flex items-center w-full">
                  {index % 2 === 0 ? (
                    <>
                      <div className="w-5/12 pr-12 text-right">
                        <TimelineCard experience={exp} />
                      </div>
                      <div className="absolute left-1/2 transform -translate-x-1/2 w-4 h-4 bg-orange-600 rounded-full border-4 border-white z-10"></div>
                      <div className="w-5/12 pl-8"></div>
                    </>
                  ) : (
                    <>
                      <div className="w-5/12 pr-8"></div>
                      <div className="absolute left-1/2 transform -translate-x-1/2 w-4 h-4 bg-blue-600 rounded-full border-4 border-white z-10"></div>
                      <div className="w-5/12 pl-24">
                        <TimelineCard experience={exp} />
                      </div>
                    </>
                  )}
                </div>

                {/* Mobile Layout */}
                <div className="lg:hidden w-full">
                  <TimelineCard experience={exp} />
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Education Section */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
          className="mt-20 text-center"
        >
          <Card className="max-w-2xl mx-auto">
            <CardContent className="p-8">
              <div className="flex items-center justify-center mb-4">
                <GraduationCap className="h-8 w-8 text-blue-600 mr-3" />
                <h3 className="font-serif text-2xl font-semibold text-gray-800">Education</h3>
              </div>
              <h4 className="text-lg font-medium text-orange-600 mb-2">
                {education.institution}
              </h4>
              <p className="text-gray-600">
                {education.degree} in {education.field}
              </p>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </section>
  );
}

function TimelineCard({ experience }: { experience: typeof experiences[0] }) {
  return (
    <Card className="hover:shadow-xl transition-all duration-300">
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-3">
          <Badge variant="secondary" className="text-sm text-blue-600 bg-blue-100">
            {experience.startDate} - {experience.endDate}
          </Badge>
          {experience.isCurrentRole && (
            <Badge className="bg-orange-600 text-white">Current</Badge>
          )}
        </div>
        
        <h3 className="font-serif text-xl font-semibold text-gray-800 mb-2">
          {experience.title}
        </h3>
        <h4 className="text-orange-600 font-medium mb-4">
          {experience.company}
        </h4>
        
        <div className="space-y-2">
          {experience.achievements.map((achievement, idx) => (
            <div key={idx} className="flex items-start">
              <span className="text-blue-600 mr-1 mt-1">•</span>
              <span className="text-sm text-gray-600">{achievement}</span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
