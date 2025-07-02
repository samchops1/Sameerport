import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Wrench, Clock, AlertTriangle, CheckCircle } from "lucide-react";

interface MaintenanceRequest {
  description: string;
  location: string;
  urgency: 'Emergency' | 'Urgent' | 'Standard' | 'Low';
  category: string;
  estimatedTime: string;
  assignedTo: string;
  priority: number;
  reasoning: string[];
}

const SAMPLE_REQUESTS = [
  "Water is leaking from the ceiling in my bathroom",
  "Air conditioning is not working, very hot in my apartment",
  "Kitchen faucet is dripping constantly",
  "Front door lock is jammed and won't open",
  "Light bulb is out in the hallway",
  "Garbage disposal is making loud noises",
  "Toilet is running continuously",
  "Heating unit is making strange noises",
  "Window screen is torn and needs replacement",
  "Internet connection is slow in my unit"
];

const CATEGORIES = {
  'Emergency Plumbing': { color: 'bg-red-500', priority: 95 },
  'HVAC': { color: 'bg-orange-500', priority: 80 },
  'Electrical': { color: 'bg-yellow-500', priority: 70 },
  'Appliance': { color: 'bg-blue-500', priority: 60 },
  'General Maintenance': { color: 'bg-green-500', priority: 40 },
  'Cosmetic': { color: 'bg-gray-500', priority: 20 }
};

const TECHNICIANS = [
  { name: 'Mike Rodriguez', specialty: 'Emergency Plumbing', availability: 'Available' },
  { name: 'Sarah Chen', specialty: 'HVAC', availability: 'Busy until 3 PM' },
  { name: 'David Johnson', specialty: 'Electrical', availability: 'Available' },
  { name: 'Lisa Park', specialty: 'Appliance', availability: 'Available' },
  { name: 'Tom Wilson', specialty: 'General Maintenance', availability: 'On-call' }
];

export default function MaintenanceRouterDemo() {
  const [request, setRequest] = useState("");
  const [result, setResult] = useState<MaintenanceRequest | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const analyzeRequest = () => {
    if (!request.trim()) {
      alert('Please enter a maintenance request or select a sample.');
      return;
    }

    setIsAnalyzing(true);

    // Simulate AI processing delay
    setTimeout(() => {
      const analysis = classifyRequest(request.toLowerCase());
      setResult(analysis);
      setIsAnalyzing(false);
    }, 2000);
  };

  const classifyRequest = (description: string): MaintenanceRequest => {
    const reasoning: string[] = [];
    let category = 'General Maintenance';
    let urgency: MaintenanceRequest['urgency'] = 'Standard';
    let estimatedTime = '2-4 hours';
    let priority = 50;

    // Emergency keywords
    const emergencyKeywords = ['leak', 'flooding', 'water damage', 'electrical shock', 'gas smell', 'no heat', 'no ac'];
    const urgentKeywords = ['not working', 'broken', 'jammed', 'stuck', 'loud noise'];
    const hvacKeywords = ['ac', 'air conditioning', 'heat', 'heating', 'hvac', 'temperature', 'thermostat'];
    const plumbingKeywords = ['leak', 'water', 'toilet', 'sink', 'faucet', 'drain', 'pipe', 'flooding'];
    const electricalKeywords = ['electrical', 'power', 'outlet', 'light', 'bulb', 'switch', 'breaker'];
    const applianceKeywords = ['dishwasher', 'disposal', 'refrigerator', 'washer', 'dryer', 'microwave'];

    // Determine urgency
    if (emergencyKeywords.some(keyword => description.includes(keyword))) {
      urgency = 'Emergency';
      priority += 40;
      estimatedTime = '30 minutes - 1 hour';
      reasoning.push('Emergency keywords detected requiring immediate response');
    } else if (urgentKeywords.some(keyword => description.includes(keyword))) {
      urgency = 'Urgent';
      priority += 25;
      estimatedTime = '1-2 hours';
      reasoning.push('Urgent issue identified affecting resident comfort');
    } else if (description.includes('drip') || description.includes('slow')) {
      urgency = 'Low';
      priority -= 10;
      estimatedTime = '4-8 hours';
      reasoning.push('Non-critical issue with flexible timeline');
    }

    // Determine category
    if (plumbingKeywords.some(keyword => description.includes(keyword))) {
      if (urgency === 'Emergency') {
        category = 'Emergency Plumbing';
        priority = 95;
        reasoning.push('Water-related emergency requiring immediate plumber response');
      } else {
        category = 'Emergency Plumbing';
        priority = Math.max(priority, 70);
        reasoning.push('Plumbing issue identified');
      }
    } else if (hvacKeywords.some(keyword => description.includes(keyword))) {
      category = 'HVAC';
      priority = Math.max(priority, 75);
      reasoning.push('HVAC system issue affecting resident comfort');
    } else if (electricalKeywords.some(keyword => description.includes(keyword))) {
      category = 'Electrical';
      priority = Math.max(priority, 65);
      reasoning.push('Electrical issue requiring certified technician');
    } else if (applianceKeywords.some(keyword => description.includes(keyword))) {
      category = 'Appliance';
      priority = Math.max(priority, 55);
      reasoning.push('Appliance repair or maintenance needed');
    } else if (description.includes('cosmetic') || description.includes('paint') || description.includes('screen')) {
      category = 'Cosmetic';
      priority = 25;
      reasoning.push('Cosmetic improvement with low urgency');
    }

    // Find best technician
    const categoryTechs = TECHNICIANS.filter(tech => 
      tech.specialty === category || tech.specialty === 'General Maintenance'
    );
    
    const availableTech = categoryTechs.find(tech => tech.availability === 'Available') 
      || categoryTechs[0] 
      || TECHNICIANS[TECHNICIANS.length - 1];

    reasoning.push(`Assigned to ${availableTech.name} based on specialty: ${availableTech.specialty}`);

    // Time estimate adjustments
    if (urgency === 'Emergency') {
      estimatedTime = 'Immediate response - 30 min';
    } else if (category === 'HVAC' && urgency === 'Urgent') {
      estimatedTime = '1-2 hours (priority)';
    } else if (category === 'Cosmetic') {
      estimatedTime = 'Next available slot';
    }

    return {
      description: request,
      location: 'Unit determined from request context',
      urgency,
      category,
      estimatedTime,
      assignedTo: availableTech.name,
      priority,
      reasoning
    };
  };

  const getUrgencyColor = (urgency: string) => {
    switch (urgency) {
      case 'Emergency': return 'bg-red-500';
      case 'Urgent': return 'bg-orange-500';
      case 'Standard': return 'bg-blue-500';
      case 'Low': return 'bg-green-500';
      default: return 'bg-gray-500';
    }
  };

  const getUrgencyIcon = (urgency: string) => {
    switch (urgency) {
      case 'Emergency': return <AlertTriangle className="h-4 w-4" />;
      case 'Urgent': return <Clock className="h-4 w-4" />;
      case 'Standard': return <Wrench className="h-4 w-4" />;
      case 'Low': return <CheckCircle className="h-4 w-4" />;
      default: return <Wrench className="h-4 w-4" />;
    }
  };

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h3 className="text-2xl font-bold mb-2">Maintenance Request Router</h3>
        <p className="text-gray-600 mb-4">
          Intelligent categorization and routing of maintenance requests using AI classification
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Wrench className="h-5 w-5" />
              Maintenance Request Input
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">
                Describe the maintenance issue:
              </label>
              <textarea
                value={request}
                onChange={(e) => setRequest(e.target.value)}
                placeholder="e.g., 'Water is leaking from the ceiling in my bathroom'"
                className="w-full p-3 border border-gray-300 rounded-lg resize-vertical h-24"
                rows={4}
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Sample Requests:</label>
              <select
                onChange={(e) => setRequest(e.target.value)}
                className="w-full p-2 border border-gray-300 rounded-lg"
                value=""
              >
                <option value="">-- Select a sample request --</option>
                {SAMPLE_REQUESTS.map((sample, index) => (
                  <option key={index} value={sample}>
                    {sample}
                  </option>
                ))}
              </select>
            </div>

            <Button
              onClick={analyzeRequest}
              disabled={isAnalyzing || !request.trim()}
              className="w-full flex items-center gap-2"
            >
              <Wrench className="h-4 w-4" />
              {isAnalyzing ? 'Analyzing...' : 'Route Request'}
            </Button>

            {/* Technician Availability */}
            <div className="border-t pt-4">
              <h4 className="font-medium mb-2">Current Technician Status:</h4>
              <div className="space-y-2">
                {TECHNICIANS.map((tech, index) => (
                  <div key={index} className="flex justify-between items-center text-sm">
                    <span className="font-medium">{tech.name}</span>
                    <div className="flex items-center gap-2">
                      <span className="text-gray-600">{tech.specialty}</span>
                      <Badge 
                        variant="outline" 
                        className={tech.availability === 'Available' ? 'text-green-600 border-green-600' : 'text-yellow-600 border-yellow-600'}
                      >
                        {tech.availability}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Routing Analysis</CardTitle>
          </CardHeader>
          <CardContent>
            {result ? (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <strong>Urgency Level:</strong>
                    <Badge className={`ml-2 text-white flex items-center gap-1 ${getUrgencyColor(result.urgency)}`}>
                      {getUrgencyIcon(result.urgency)}
                      {result.urgency}
                    </Badge>
                  </div>
                  <div>
                    <strong>Priority Score:</strong>
                    <span className="ml-2 text-2xl font-bold text-purple-600">
                      {result.priority}/100
                    </span>
                  </div>
                </div>

                <div>
                  <strong>Category:</strong>
                  <Badge className={`ml-2 text-white ${CATEGORIES[result.category as keyof typeof CATEGORIES]?.color || 'bg-gray-500'}`}>
                    {result.category}
                  </Badge>
                </div>

                <div>
                  <strong>Assigned Technician:</strong>
                  <span className="ml-2 text-blue-600 font-medium">{result.assignedTo}</span>
                </div>

                <div>
                  <strong>Estimated Response Time:</strong>
                  <span className="ml-2 font-medium">{result.estimatedTime}</span>
                </div>

                <div className="space-y-2">
                  <strong>AI Routing Logic:</strong>
                  <ul className="list-disc list-inside space-y-1 text-sm">
                    {result.reasoning.map((reason, index) => (
                      <li key={index} className="text-gray-700">{reason}</li>
                    ))}
                  </ul>
                </div>

                <div className="bg-green-50 border-l-4 border-green-400 p-4 rounded">
                  <strong className="text-green-800">Next Steps:</strong>
                  <p className="text-green-700 mt-1">
                    {result.urgency === 'Emergency' 
                      ? 'Request has been escalated to emergency dispatch. Technician will be contacted immediately.'
                      : result.urgency === 'Urgent'
                      ? 'High-priority ticket created. Technician will be notified within 15 minutes.'
                      : 'Ticket added to work queue with appropriate priority scheduling.'}
                  </p>
                </div>

                <div className="grid grid-cols-3 gap-2 text-center text-xs">
                  <div className="p-2 bg-red-50 rounded">
                    <div className="font-medium text-red-600">Emergency</div>
                    <div className="text-red-500">0-30 min</div>
                  </div>
                  <div className="p-2 bg-orange-50 rounded">
                    <div className="font-medium text-orange-600">Urgent</div>
                    <div className="text-orange-500">1-2 hours</div>
                  </div>
                  <div className="p-2 bg-blue-50 rounded">
                    <div className="font-medium text-blue-600">Standard</div>
                    <div className="text-blue-500">2-4 hours</div>
                  </div>
                </div>
              </div>
            ) : (
              <p className="text-gray-500 text-center py-8">
                Enter a maintenance request and click "Route Request" to see AI analysis
              </p>
            )}

            {isAnalyzing && (
              <div className="flex items-center justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                <span className="ml-3 text-blue-600">Analyzing request...</span>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <p className="text-xs text-gray-500 text-center">
        <em>Request routing powered by natural language processing and rule-based classification for demonstration purposes. Real systems integrate with work order management platforms.</em>
      </p>
    </div>
  );
}