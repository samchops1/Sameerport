import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { MapPin, MessageSquare, Camera, Home } from "lucide-react";

interface TourLocation {
  id: string;
  name: string;
  description: string;
  features: string[];
  aiInsights: string[];
}

interface ChatMessage {
  id: string;
  sender: 'user' | 'guide';
  message: string;
  timestamp: Date;
}

const TOUR_LOCATIONS: TourLocation[] = [
  {
    id: 'lobby',
    name: 'Grand Lobby',
    description: 'Welcome to our elegant two-story lobby featuring modern design elements and 24/7 concierge service.',
    features: ['24/7 Concierge', 'Package Receiving', 'Security Desk', 'Modern Seating Area'],
    aiInsights: [
      'This lobby design increases property value by 12-15% according to market analysis',
      'Concierge service correlates with 23% higher resident satisfaction scores',
      'Package receiving reduces delivery issues by 78%'
    ]
  },
  {
    id: 'fitness',
    name: 'State-of-the-Art Fitness Center',
    description: 'A fully equipped 2,500 sq ft fitness center with premium equipment and floor-to-ceiling windows.',
    features: ['Cardio Equipment', 'Free Weights', 'Yoga Studio', 'Locker Rooms'],
    aiInsights: [
      'On-site fitness amenities reduce churn rate by 18%',
      'Premium fitness centers command average rent premiums of $75-125/month',
      '89% of millennials prioritize fitness amenities when choosing apartments'
    ]
  },
  {
    id: 'rooftop',
    name: 'Rooftop Terrace & Pool',
    description: 'Stunning rooftop amenity space with heated pool, BBQ areas, and panoramic city views.',
    features: ['Heated Pool', 'BBQ Grills', 'Lounge Areas', 'City Views', 'Fire Pit'],
    aiInsights: [
      'Rooftop amenities increase lease renewal rates by 22%',
      'Pool access adds average $85/month rent premium in this market',
      'Outdoor spaces saw 45% increased usage post-pandemic'
    ]
  },
  {
    id: 'coworking',
    name: 'Co-working Lounge',
    description: 'Professional workspace with high-speed internet, private phone booths, and collaboration areas.',
    features: ['High-Speed WiFi', 'Private Booths', 'Conference Room', 'Printing Station'],
    aiInsights: [
      'Co-working spaces attract 67% more remote workers',
      'Work-from-home amenities increase resident satisfaction by 31%',
      'Business centers reduce resident turnover in professional demographics by 19%'
    ]
  },
  {
    id: 'apartment',
    name: 'Model Apartment',
    description: 'Spacious one-bedroom unit featuring modern finishes, in-unit laundry, and smart home technology.',
    features: ['Quartz Countertops', 'Smart Thermostat', 'In-Unit Laundry', 'Walk-in Closet'],
    aiInsights: [
      'Smart home features increase lease conversion rates by 15%',
      'In-unit laundry adds $65-85/month rent premium',
      'Quartz countertops rated as top 3 desired feature by 78% of prospects'
    ]
  }
];

const AI_RESPONSES = {
  greeting: "Welcome to the Loughlin Residence! I'm your AI tour guide. You can explore our real 3D virtual tour and I'll provide insights about our amenities and community. Where would you like to start?",
  amenities: "Our amenities include a state-of-the-art fitness center, rooftop pool, co-working spaces, and 24/7 concierge. Each amenity is designed based on resident feedback and market research. Use the virtual tour to explore each space in detail!",
  location: "We're located in a prime residential area with easy access to public transit, dining, and entertainment. Walk Score of 95 - everything you need is nearby!",
  pricing: "Our one-bedrooms start at $2,200/month and two-bedrooms at $2,800/month. These rates include premium amenities and are competitive with comparable properties in the area.",
  lease: "We offer 12-month leases with options for shorter terms. Our lease process is streamlined with digital applications and 24-hour approval for qualified applicants.",
  pets: "We're pet-friendly! We welcome cats and dogs with a $300 pet deposit and $35/month pet rent. Our rooftop includes a dedicated pet relief area.",
  parking: "Covered parking is available for $150/month. We also have guest parking and electric vehicle charging stations.",
  default: "That's a great question! I can provide information about our amenities, location, pricing, lease terms, pet policy, and parking. You can also explore our interactive 3D tour to see everything in detail!"
};

export default function VirtualTourDemo() {
  const [currentLocation, setCurrentLocation] = useState<TourLocation>(TOUR_LOCATIONS[0]);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      sender: 'guide',
      message: AI_RESPONSES.greeting,
      timestamp: new Date()
    }
  ]);
  const [userInput, setUserInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);

  const sendMessage = () => {
    if (!userInput.trim()) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      sender: 'user',
      message: userInput,
      timestamp: new Date()
    };

    setChatMessages(prev => [...prev, userMessage]);
    setUserInput("");
    setIsTyping(true);

    // Simulate AI processing
    setTimeout(() => {
      const response = generateAIResponse(userInput.toLowerCase());
      const aiMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        sender: 'guide',
        message: response,
        timestamp: new Date()
      };

      setChatMessages(prev => [...prev, aiMessage]);
      setIsTyping(false);
    }, 1500);
  };

  const generateAIResponse = (input: string): string => {
    if (input.includes('amenity') || input.includes('amenities')) {
      return AI_RESPONSES.amenities;
    } else if (input.includes('location') || input.includes('where') || input.includes('area')) {
      return AI_RESPONSES.location;
    } else if (input.includes('price') || input.includes('cost') || input.includes('rent')) {
      return AI_RESPONSES.pricing;
    } else if (input.includes('lease') || input.includes('term')) {
      return AI_RESPONSES.lease;
    } else if (input.includes('pet') || input.includes('dog') || input.includes('cat')) {
      return AI_RESPONSES.pets;
    } else if (input.includes('parking') || input.includes('car') || input.includes('garage')) {
      return AI_RESPONSES.parking;
    } else if (input.includes('tour') || input.includes('show')) {
      return `I'd be happy to guide you! Click on any location to the left to explore, and use the interactive 3D tour to walk through each space. Currently showing: ${currentLocation.name}. Each location has unique features and market insights.`;
    } else {
      return AI_RESPONSES.default;
    }
  };

  const selectLocation = (location: TourLocation) => {
    setCurrentLocation(location);
    
    const tourMessage: ChatMessage = {
      id: Date.now().toString(),
      sender: 'guide',
      message: `Now viewing: ${location.name}. ${location.description} This area features ${location.features.join(', ')}. Would you like to know more about any specific features?`,
      timestamp: new Date()
    };

    setChatMessages(prev => [...prev, tourMessage]);
  };

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h3 className="text-2xl font-bold mb-2">Virtual Property Tour Guide</h3>
        <p className="text-gray-600 mb-4">
          Experience a real 3D virtual tour powered by XR3D with AI-guided insights and personalized recommendations
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Tour Locations */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MapPin className="h-5 w-5" />
              Tour Locations
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {TOUR_LOCATIONS.map((location) => (
              <Button
                key={location.id}
                onClick={() => selectLocation(location)}
                variant={currentLocation.id === location.id ? "default" : "outline"}
                className="w-full justify-start text-left"
                size="sm"
              >
                <Camera className="h-4 w-4 mr-2" />
                {location.name}
              </Button>
            ))}
          </CardContent>
        </Card>

        {/* Current Location Details */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Home className="h-5 w-5" />
              {currentLocation.name}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-gray-700">{currentLocation.description}</p>
            
            <div>
              <strong className="text-sm">Features:</strong>
              <div className="flex flex-wrap gap-1 mt-2">
                {currentLocation.features.map((feature, index) => (
                  <Badge key={index} variant="outline">
                    {feature}
                  </Badge>
                ))}
              </div>
            </div>

            <div className="bg-blue-50 border-l-4 border-blue-400 p-3 rounded">
              <strong className="text-blue-800 text-sm">AI Market Insights:</strong>
              <ul className="mt-2 space-y-1">
                {currentLocation.aiInsights.map((insight, index) => (
                  <li key={index} className="text-blue-700 text-xs">
                    • {insight}
                  </li>
                ))}
              </ul>
            </div>

            {/* Real 360° Virtual Tour */}
            <div className="bg-gray-100 rounded-lg overflow-hidden">
              <iframe
                src="https://xr3d.com/tours/loughlin-residence/"
                className="w-full h-64 border-0"
                allow="accelerometer; gyroscope; xr-spatial-tracking; vr"
                allowFullScreen
                title={`Virtual Tour - ${currentLocation.name}`}
              />
            </div>
          </CardContent>
        </Card>

        {/* AI Chat Guide */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MessageSquare className="h-5 w-5" />
              AI Tour Guide
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="h-60 overflow-y-auto border rounded-lg p-3 space-y-3">
              {chatMessages.map((message) => (
                <div
                  key={message.id}
                  className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[80%] p-2 rounded-lg text-sm ${
                      message.sender === 'user'
                        ? 'bg-blue-600 text-white'
                        : 'bg-gray-100 text-gray-800'
                    }`}
                  >
                    {message.message}
                  </div>
                </div>
              ))}
              
              {isTyping && (
                <div className="flex justify-start">
                  <div className="bg-gray-100 text-gray-800 p-2 rounded-lg text-sm">
                    <div className="flex space-x-1">
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                value={userInput}
                onChange={(e) => setUserInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
                placeholder="Ask about amenities, pricing, location..."
                className="flex-1 p-2 border border-gray-300 rounded-lg text-sm"
              />
              <Button onClick={sendMessage} disabled={!userInput.trim() || isTyping} size="sm">
                Send
              </Button>
            </div>

            <div className="text-xs text-gray-500">
              <strong>Try asking about:</strong> amenities, pricing, location, lease terms, pet policy, parking
            </div>
          </CardContent>
        </Card>
      </div>

      <p className="text-xs text-gray-500 text-center">
        <em>Virtual tour powered by AI conversational interface for demonstration purposes. Real implementations would integrate with 360° cameras and VR systems.</em>
      </p>
    </div>
  );
}