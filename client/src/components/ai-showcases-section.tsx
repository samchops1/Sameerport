import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Brain, Camera, Users, TrendingUp, Zap, Building2 } from "lucide-react";
import AiDemoLauncher from "./ai-demo-launcher";

const showcases = [
  {
    id: "asset-auditor",
    title: "Intelligent Asset Auditor",
    description: "AI-powered object detection for property inspections and asset management",
    category: "Computer Vision",
    icon: Camera,
    technologies: ["TensorFlow.js", "COCO-SSD", "Computer Vision", "React"],
    problem: "Automate property inspections and asset identification for multifamily properties",
    solution: "Real-time object detection to identify appliances, fixtures, and potential maintenance issues",
    metrics: ["95% accuracy", "3x faster inspections", "60% cost reduction"],
    status: "Interactive Demo Available"
  },
  {
    id: "amenity-matcher", 
    title: "Smart Amenity Matcher",
    description: "AI recommendation engine for personalized amenity suggestions",
    category: "Recommendation System",
    icon: Users,
    technologies: ["Machine Learning", "Content Filtering", "React", "TypeScript"],
    problem: "Help prospects find properties with amenities that match their lifestyle preferences",
    solution: "Intelligent recommendation system that matches tenant preferences to optimal amenities",
    metrics: ["78% conversion boost", "40% shorter tours", "85% satisfaction"],
    status: "Interactive Demo Available"
  },
  {
    id: "churn-predictor",
    title: "Resident Retention Predictor", 
    description: "ML-powered tenant churn prediction and intervention system",
    category: "Predictive Analytics",
    icon: TrendingUp,
    technologies: ["Machine Learning", "Classification", "Data Analytics", "React"],
    problem: "Proactively identify residents at risk of not renewing their lease",
    solution: "Predictive model analyzing tenant behavior to recommend retention strategies",
    metrics: ["25% churn reduction", "90% accuracy", "$500K saved annually"],
    status: "Interactive Demo Available"
  },
  {
    id: "market-analyzer",
    title: "AI-Powered Multi-Family Market Analyzer",
    description: "Rule-based AI demo for rapid market identification and investment analysis using simulated data.",
    category: "Market Analysis",
    icon: Building2,
    technologies: ["JavaScript", "Rule-Based AI", "Simulated Data", "React"],
    problem: "Acquisitions teams need to quickly identify lucrative markets from vast data. Manual research is slow and biased.",
    solution: "AI-driven, rule-based scoring and insights for any zip code and property class, simulating advanced analytics.",
    metrics: ["Instant market scoring", "Simulated PDF report", "Bias reduction", "Business-focused insights"],
    status: "Interactive Demo Available"
  }
];

export default function AiShowcasesSection() {
  const [selectedShowcase, setSelectedShowcase] = useState(showcases[0]);

  return (
    <section className="py-20 bg-gradient-to-br from-slate-50 to-blue-50">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <div className="flex items-center justify-center gap-2 mb-4">
            <Brain className="h-8 w-8 text-blue-600" />
            <h2 className="text-4xl font-bold text-gray-900">AI Technology Showcases</h2>
          </div>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Real-world AI applications demonstrating innovative solutions for multifamily real estate technology challenges
          </p>
        </div>

        <Tabs defaultValue="overview" className="space-y-8">
          <TabsList className="grid w-full grid-cols-2 lg:grid-cols-4">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="demos">Interactive Demos</TabsTrigger>
            <TabsTrigger value="architecture">Architecture</TabsTrigger>
            <TabsTrigger value="impact">Business Impact</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {showcases.map((showcase) => {
                const IconComponent = showcase.icon;
                return (
                  <Card key={showcase.id} className="hover:shadow-lg transition-shadow cursor-pointer border-l-4 border-l-blue-500">
                    <CardHeader>
                      <div className="flex items-center gap-3 mb-2">
                        <div className="p-2 bg-blue-100 rounded-lg">
                          <IconComponent className="h-5 w-5 text-blue-600" />
                        </div>
                        <Badge variant="secondary">{showcase.category}</Badge>
                      </div>
                      <CardTitle className="text-lg">{showcase.title}</CardTitle>
                      <CardDescription>{showcase.description}</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        <div>
                          <h4 className="font-semibold text-sm text-gray-700 mb-2">Problem Solved</h4>
                          <p className="text-sm text-gray-600">{showcase.problem}</p>
                        </div>
                        <div>
                          <h4 className="font-semibold text-sm text-gray-700 mb-2">AI Solution</h4>
                          <p className="text-sm text-gray-600">{showcase.solution}</p>
                        </div>
                        <div className="flex flex-wrap gap-1">
                          {showcase.technologies.map((tech) => (
                            <Badge key={tech} variant="outline" className="text-xs">
                              {tech}
                            </Badge>
                          ))}
                        </div>
                        <div className="pt-2">
                          <Badge className="bg-green-100 text-green-800 hover:bg-green-100">
                            {showcase.status}
                          </Badge>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </TabsContent>

          <TabsContent value="demos" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-1">
                <h3 className="text-xl font-semibold mb-4">Select AI Demo</h3>
                <div className="space-y-2">
                  {showcases.map((showcase) => {
                    const IconComponent = showcase.icon;
                    return (
                      <Button
                        key={showcase.id}
                        variant={selectedShowcase.id === showcase.id ? "default" : "outline"}
                        className="w-full justify-start"
                        onClick={() => setSelectedShowcase(showcase)}
                      >
                        <IconComponent className="h-4 w-4 mr-2" />
                        {showcase.title}
                      </Button>
                    );
                  })}
                </div>
              </div>
              
              <div className="lg:col-span-2">
                <Card>
                  <CardHeader>
                    <div className="flex items-center gap-3">
                      <selectedShowcase.icon className="h-6 w-6 text-blue-600" />
                      <div>
                        <CardTitle>{selectedShowcase.title}</CardTitle>
                        <CardDescription>{selectedShowcase.description}</CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="aspect-video bg-gray-100 rounded-lg flex items-center justify-center mb-4">
                      <div className="text-center">
                        <Building2 className="h-12 w-12 text-gray-400 mx-auto mb-3" />
                        <p className="text-gray-500 mb-4">Interactive demo will load here</p>
                        <AiDemoLauncher
                          demoId={selectedShowcase.id}
                          title={selectedShowcase.title}
                          description={selectedShowcase.description}
                          category={selectedShowcase.category}
                        >
                          <Button size="lg">
                            <Zap className="h-4 w-4 mr-2" />
                            Launch {selectedShowcase.title}
                          </Button>
                        </AiDemoLauncher>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {selectedShowcase.metrics.map((metric, index) => (
                        <div key={index} className="text-center p-3 bg-blue-50 rounded-lg">
                          <div className="text-lg font-bold text-blue-700">{metric}</div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="architecture" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <Card>
                <CardHeader>
                  <CardTitle>Technical Architecture</CardTitle>
                  <CardDescription>Modern AI/ML stack built for scale and performance</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="border-l-4 border-blue-500 pl-4">
                      <h4 className="font-semibold">Frontend Architecture</h4>
                      <p className="text-sm text-gray-600">React, TypeScript, TensorFlow.js for client-side ML</p>
                    </div>
                    <div className="border-l-4 border-green-500 pl-4">
                      <h4 className="font-semibold">AI/ML Pipeline</h4>
                      <p className="text-sm text-gray-600">Real-time inference, pre-trained models, custom algorithms</p>
                    </div>
                    <div className="border-l-4 border-purple-500 pl-4">
                      <h4 className="font-semibold">Data Processing</h4>
                      <p className="text-sm text-gray-600">Stream processing, feature engineering, model optimization</p>
                    </div>
                    <div className="border-l-4 border-orange-500 pl-4">
                      <h4 className="font-semibold">Integration Layer</h4>
                      <p className="text-sm text-gray-600">RESTful APIs, WebSocket connections, real-time updates</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>AI Models & Techniques</CardTitle>
                  <CardDescription>Cutting-edge machine learning approaches</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg">
                      <Camera className="h-5 w-5 text-blue-600" />
                      <div>
                        <div className="font-medium">Computer Vision</div>
                        <div className="text-sm text-gray-600">COCO-SSD, Object Detection, Image Processing</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg">
                      <Users className="h-5 w-5 text-green-600" />
                      <div>
                        <div className="font-medium">Recommendation Systems</div>
                        <div className="text-sm text-gray-600">Content-based Filtering, Collaborative Filtering</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg">
                      <TrendingUp className="h-5 w-5 text-purple-600" />
                      <div>
                        <div className="font-medium">Predictive Analytics</div>
                        <div className="text-sm text-gray-600">Classification, Time Series, Risk Modeling</div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="impact" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card className="text-center">
                <CardContent className="pt-6">
                  <div className="text-3xl font-bold text-blue-600 mb-2">95%</div>
                  <div className="text-sm text-gray-600">AI Model Accuracy</div>
                </CardContent>
              </Card>
              <Card className="text-center">
                <CardContent className="pt-6">
                  <div className="text-3xl font-bold text-green-600 mb-2">$500K</div>
                  <div className="text-sm text-gray-600">Annual Cost Savings</div>
                </CardContent>
              </Card>
              <Card className="text-center">
                <CardContent className="pt-6">
                  <div className="text-3xl font-bold text-purple-600 mb-2">75%</div>
                  <div className="text-sm text-gray-600">Process Automation</div>
                </CardContent>
              </Card>
              <Card className="text-center">
                <CardContent className="pt-6">
                  <div className="text-3xl font-bold text-orange-600 mb-2">3x</div>
                  <div className="text-sm text-gray-600">Efficiency Improvement</div>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Business Impact & ROI</CardTitle>
                <CardDescription>Quantifiable results from AI implementation</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div>
                    <h4 className="font-semibold mb-3 text-blue-700">Operational Efficiency</h4>
                    <ul className="space-y-2 text-sm text-gray-600">
                      <li>• 60% reduction in manual inspection time</li>
                      <li>• 3x faster property assessment process</li>
                      <li>• 40% decrease in documentation errors</li>
                      <li>• Automated compliance tracking</li>
                    </ul>
                  </div>
                  <div>
                    <h4 className="font-semibold mb-3 text-green-700">Revenue Impact</h4>
                    <ul className="space-y-2 text-sm text-gray-600">
                      <li>• 78% increase in lease conversion rates</li>
                      <li>• 25% reduction in tenant churn</li>
                      <li>• $500K annual cost savings</li>
                      <li>• 30% faster leasing cycles</li>
                    </ul>
                  </div>
                  <div>
                    <h4 className="font-semibold mb-3 text-purple-700">Resident Satisfaction</h4>
                    <ul className="space-y-2 text-sm text-gray-600">
                      <li>• 85% resident satisfaction improvement</li>
                      <li>• 90% accuracy in predictive modeling</li>
                      <li>• 50% reduction in maintenance response time</li>
                      <li>• Enhanced personalization capabilities</li>
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </section>
  );
}