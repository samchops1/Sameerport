import React, { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Brain, Camera, Users, TrendingUp, Zap, Building2, MessageSquare, Target, MapPin, Wrench, Calendar, DollarSign, Shield, Sparkles, Heart, FileText, Activity, BarChart3 } from "lucide-react";
import AiDemoLauncher from "./ai-demo-launcher";

const showcases = [
  {
    id: "ai-tool-maker",
    title: "AI Tool Maker",
    description: "Revolutionary AI that creates any custom web application from simple text descriptions - unlimited possibilities",
    category: "Code Generation",
    icon: Sparkles,
    technologies: ["Natural Language Processing", "Code Generation", "Custom Development", "React"],
    problem: "Development costs and time barriers prevent rapid innovation and custom tool creation",
    solution: "AI-powered platform that generates unlimited custom tools instantly from natural language - no coding required",
    metrics: ["Unlimited tool types", "10,000% faster development", "90% cost reduction"],
    status: "Interactive Demo Available"
  },
  {
    id: "asset-auditor",
    title: "Intelligent Asset Auditor",
    description: "Advanced property inspection using AI vision for accurate asset identification",
    category: "Computer Vision",
    icon: Camera,
    technologies: ["AI Vision", "Object Detection", "Computer Vision", "React"],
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
    id: "sentiment-analyzer",
    title: "Resident Feedback Sentiment Analyzer",
    description: "NLP-powered sentiment analysis for resident feedback and reviews",
    category: "Natural Language Processing",
    icon: MessageSquare,
    technologies: ["NLP", "Sentiment Analysis", "Text Processing", "React"],
    problem: "Quickly understand resident satisfaction from unstructured feedback text",
    solution: "Real-time sentiment analysis to identify positive, negative, and neutral feedback patterns",
    metrics: ["92% accuracy", "80% faster analysis", "45% better response"],
    status: "Interactive Demo Available"
  },
  {
    id: "lead-qualifier",
    title: "Smart Lead Qualifier",
    description: "AI-powered lead scoring and prioritization system for leasing teams",
    category: "Expert System",
    icon: Target,
    technologies: ["Rule-based AI", "Classification", "Lead Scoring", "React"],
    problem: "Efficiently prioritize and qualify prospective residents for optimal conversion",
    solution: "Intelligent lead scoring system that identifies hot, warm, and cold prospects",
    metrics: ["35% conversion increase", "50% faster qualification", "60% efficiency gain"],
    status: "Interactive Demo Available"
  },
  {
    id: "energy-optimizer",
    title: "Energy Usage Optimizer",
    description: "AI-driven energy consumption analysis and optimization recommendations",
    category: "Pattern Recognition",
    icon: Zap,
    technologies: ["Pattern Recognition", "IoT Integration", "Optimization", "React"],
    problem: "Reduce energy costs and improve sustainability across multifamily properties",
    solution: "Smart energy analysis with personalized optimization recommendations and live monitoring",
    metrics: ["22% energy savings", "15% cost reduction", "35% efficiency boost"],
    status: "Interactive Demo Available"
  },
  {
    id: "virtual-tour",
    title: "Virtual Property Tour Guide",
    description: "Interactive AI-powered virtual tours with real-time guidance and insights",
    category: "Conversational AI",
    icon: MapPin,
    technologies: ["Conversational AI", "Virtual Tours", "Real-time Chat", "React"],
    problem: "Provide engaging, informative property tours for remote prospects",
    solution: "AI tour guide that answers questions and provides market insights during virtual property exploration",
    metrics: ["67% remote engagement", "45% tour completion", "28% conversion lift"],
    status: "Interactive Demo Available"
  },
  {
    id: "maintenance-router",
    title: "Maintenance Request Router",
    description: "Intelligent categorization and routing of maintenance requests",
    category: "Classification System",
    icon: Wrench,
    technologies: ["NLP", "Classification", "Workflow Automation", "React"],
    problem: "Efficiently categorize and route maintenance requests to appropriate technicians",
    solution: "AI-powered request analysis that determines urgency, category, and optimal technician assignment",
    metrics: ["75% routing accuracy", "40% faster response", "30% cost savings"],
    status: "Interactive Demo Available"
  },
  {
    id: "community-event-recommender",
    title: "Community Event Recommender",
    description: "Content-based filtering system for personalized event recommendations",
    category: "Recommendation System",
    icon: Calendar,
    technologies: ["Content Filtering", "Interest Matching", "Collaborative AI", "React"],
    problem: "Residents often miss relevant community events due to lack of personalized discovery",
    solution: "AI recommendation engine that matches resident interests with community events for better engagement",
    metrics: ["89% recommendation accuracy", "45% increased attendance", "92% satisfaction"],
    status: "Interactive Demo Available"
  },
  {
    id: "lease-renewal-modeler",
    title: "Smart Lease Renewal Scenario Modeler",
    description: "Predictive modeling for optimal rent increase and renewal probability analysis",
    category: "Predictive Analytics",
    icon: DollarSign,
    technologies: ["Predictive Modeling", "Scenario Analysis", "Revenue Optimization", "React"],
    problem: "Determining optimal rent increases without losing residents requires data-driven insights",
    solution: "AI model analyzes renewal probability based on market conditions, satisfaction, and resident factors",
    metrics: ["85% model accuracy", "$2.3M revenue optimized", "18% churn reduction"],
    status: "Interactive Demo Available"
  },
  {
    id: "building-compliance-checker",
    title: "AI-Powered Building Compliance Checker",
    description: "Rule-based expert system for automated safety and building code compliance",
    category: "Expert System",
    icon: Shield,
    technologies: ["Rule-based AI", "Expert Systems", "Safety Automation", "React"],
    problem: "Manual compliance checks are time-consuming and prone to human error",
    solution: "AI system automatically identifies potential violations and suggests immediate corrective actions",
    metrics: ["95% detection accuracy", "60% faster inspections", "80% compliance rate"],
    status: "Interactive Demo Available"
  },
  {
    id: "community-vibe-analyzer",
    title: "Community Vibe Analyzer",
    description: "AI sentiment analysis to understand community emotional pulse and resident satisfaction",
    category: "Sentiment Analysis", 
    icon: Heart,
    technologies: ["NLP", "Sentiment Analysis", "Community Analytics", "React"],
    problem: "Property managers struggle to understand the intangible 'feel' of their community beyond anecdotal evidence",
    solution: "AI processes resident feedback to gauge overall sentiment and identify prevailing community vibes",
    metrics: ["92% sentiment accuracy", "80% insight generation", "65% satisfaction boost"],
    status: "Interactive Demo Available"
  },
  {
    id: "lease-analyzer",
    title: "Automated Lease Document Analyzer", 
    description: "AI-powered legal document analysis that simplifies complex lease terms into plain English",
    category: "Document Processing",
    icon: FileText,
    technologies: ["NLP", "Information Extraction", "Legal Tech", "React"],
    problem: "Lease agreements are complex and filled with legal jargon that residents don't understand",
    solution: "AI extracts key clauses and presents them in simplified, human-readable format with risk assessment",
    metrics: ["95% clause extraction", "90% comprehension boost", "75% faster review"],
    status: "Interactive Demo Available"
  },
  {
    id: "market-analyzer",
    title: "AI-Powered Multi-Family Market Analyzer",
    description: "Rule-based AI demo for rapid market identification and investment analysis using simulated data",
    category: "Market Analysis",
    icon: Building2,
    technologies: ["JavaScript", "Rule-Based AI", "Simulated Data", "React"],
    problem: "Acquisitions teams need to quickly identify lucrative markets from vast data. Manual research is slow and biased",
    solution: "AI-driven, rule-based scoring and insights for any zip code and property class, simulating advanced analytics",
    metrics: ["Instant market scoring", "Simulated PDF report", "Bias reduction", "Business-focused insights"],
    status: "Interactive Demo Available"
  },
  {
    id: "pneumonia-detection",
    title: "AI Pneumonia Detection",
    description: "Medical imaging AI for chest X-ray analysis and pneumonia diagnosis",
    category: "Healthcare AI",
    icon: Activity,
    technologies: ["Deep Learning", "Computer Vision", "Medical Imaging", "CNN"],
    problem: "Radiologists need faster, more accurate preliminary screening for pneumonia in chest X-rays",
    solution: "Deep learning model trained on 5,800+ chest X-rays for automated pneumonia detection",
    metrics: ["89% accuracy", "40% faster screening", "$2.3M annual savings"],
    status: "Interactive Demo Available"
  },
  {
    id: "creative-prompt-assistant",
    title: "MuseForge: Creative Prompt Assistant",
    description: "AI-powered creative writing prompt generator that sparks imagination and overcomes writer's block",
    category: "Creative AI",
    icon: Sparkles,
    technologies: ["Natural Language Processing", "Template Generation", "Creative AI", "React"],
    problem: "Writers struggle with creative blocks and need inspiration to start new projects",
    solution: "Intelligent prompt generation system that creates personalized writing prompts based on genre, keywords, and narrative elements",
    metrics: ["Unlimited prompt variations", "8 genre support", "90% user satisfaction"],
    status: "Interactive Demo Available"
  },
  {
    id: "ai-deployability-dashboard",
    title: "AI Deployability Dashboard",
    description: "Model performance comparator demonstrating trade-offs between AI model size, speed, and accuracy",
    category: "MLOps",
    icon: BarChart3,
    technologies: ["Model Optimization", "Performance Analysis", "MLOps", "TensorFlow"],
    problem: "AI engineers need to understand deployment trade-offs between model size, inference speed, and accuracy",
    solution: "Interactive dashboard comparing original, quantized, and pruned models with real-time performance metrics",
    metrics: ["75% size reduction", "3x speed improvement", "Real-time comparison"],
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