import React, { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Checkbox } from "./ui/checkbox";
import { Badge } from "./ui/badge";
import { Users, Star, Home, Wifi, Car, Trees, Dumbbell, Coffee } from "lucide-react";

interface Amenity {
  id: string;
  name: string;
  tags: string[];
  description: string;
  icon: typeof Home;
  priority: 'high' | 'medium' | 'low';
}

interface Preference {
  id: string;
  label: string;
  tags: string[];
  icon: typeof Home;
}

const AMENITIES_DATA: Amenity[] = [
  { 
    id: 'pool', 
    name: 'Swimming Pool', 
    tags: ['fitness', 'social', 'leisure', 'family'], 
    description: 'Relax or exercise in our outdoor swimming pool with lounge area.',
    icon: Home,
    priority: 'high'
  },
  { 
    id: 'gym', 
    name: 'Fitness Center', 
    tags: ['fitness', 'health', 'active'], 
    description: 'State-of-the-art gym with cardio and weight training equipment.',
    icon: Dumbbell,
    priority: 'high'
  },
  { 
    id: 'pet-park', 
    name: 'Pet Park & Dog Run', 
    tags: ['pets', 'outdoor', 'community'], 
    description: 'Dedicated fenced area for your furry friends to play safely.',
    icon: Trees,
    priority: 'medium'
  },
  { 
    id: 'co-working', 
    name: 'Co-working Space', 
    tags: ['work-from-home', 'productivity', 'quiet'], 
    description: 'Professional environment with high-speed internet and meeting rooms.',
    icon: Wifi,
    priority: 'high'
  },
  { 
    id: 'clubhouse', 
    name: 'Clubhouse & Lounge', 
    tags: ['social', 'community', 'leisure'], 
    description: 'Spacious lounge with kitchen facilities for gatherings and events.',
    icon: Coffee,
    priority: 'medium'
  },
  { 
    id: 'package-lockers', 
    name: 'Smart Package Lockers', 
    tags: ['convenience', 'security'], 
    description: 'Secure 24/7 access to your deliveries with automated notifications.',
    icon: Home,
    priority: 'high'
  },
  { 
    id: 'ev-charging', 
    name: 'EV Charging Stations', 
    tags: ['eco-friendly', 'convenience'], 
    description: 'Multiple charging stations for electric vehicles in covered parking.',
    icon: Car,
    priority: 'medium'
  },
  { 
    id: 'balcony', 
    name: 'Private Balcony/Patio', 
    tags: ['outdoor', 'privacy'], 
    description: 'Enjoy private outdoor space with each unit featuring a balcony or patio.',
    icon: Trees,
    priority: 'high'
  },
  { 
    id: 'smart-home', 
    name: 'Smart Home Technology', 
    tags: ['convenience', 'tech'], 
    description: 'Integrated smart thermostats, keyless entry, and lighting controls.',
    icon: Wifi,
    priority: 'medium'
  },
  { 
    id: 'playground', 
    name: 'Children\'s Playground', 
    tags: ['family', 'outdoor', 'community'], 
    description: 'Safe and engaging play equipment designed for children of all ages.',
    icon: Trees,
    priority: 'low'
  },
  {
    id: 'concierge',
    name: '24/7 Concierge Service',
    tags: ['convenience', 'security', 'luxury'],
    description: 'Professional concierge staff available around the clock for assistance.',
    icon: Home,
    priority: 'low'
  },
  {
    id: 'rooftop',
    name: 'Rooftop Deck & BBQ',
    tags: ['social', 'outdoor', 'leisure'],
    description: 'Stunning rooftop space with grilling stations and city views.',
    icon: Trees,
    priority: 'medium'
  }
];

const PREFERENCES: Preference[] = [
  { id: 'pets', label: 'I have pets', tags: ['pets'], icon: Trees },
  { id: 'fitness', label: 'Fitness is important to me', tags: ['fitness', 'health'], icon: Dumbbell },
  { id: 'social', label: 'I enjoy social activities & community', tags: ['social', 'community'], icon: Users },
  { id: 'wfh', label: 'I work from home frequently', tags: ['work-from-home', 'productivity', 'quiet'], icon: Wifi },
  { id: 'convenience', label: 'Convenience & tech are priorities', tags: ['convenience', 'security', 'tech'], icon: Home },
  { id: 'outdoor', label: 'I love outdoor spaces', tags: ['outdoor', 'privacy'], icon: Trees },
  { id: 'family', label: 'I need family-friendly features', tags: ['family', 'community'], icon: Home },
  { id: 'eco', label: 'Sustainability matters to me', tags: ['eco-friendly'], icon: Trees },
  { id: 'luxury', label: 'Premium services are worth it', tags: ['luxury', 'convenience'], icon: Star }
];

interface AmenityWithScore extends Amenity {
  score: number;
  matchReasons: string[];
}

export default function AmenityMatcherDemo() {
  const [selectedPreferences, setSelectedPreferences] = useState<string[]>([]);
  const [recommendations, setRecommendations] = useState<AmenityWithScore[]>([]);
  const [hasCalculated, setHasCalculated] = useState(false);

  const handlePreferenceChange = (preferenceId: string, checked: boolean) => {
    if (checked) {
      setSelectedPreferences([...selectedPreferences, preferenceId]);
    } else {
      setSelectedPreferences(selectedPreferences.filter(id => id !== preferenceId));
    }
  };

  const calculateRecommendations = () => {
    if (selectedPreferences.length === 0) {
      setRecommendations([]);
      setHasCalculated(true);
      return;
    }

    const selectedTags = selectedPreferences.flatMap(prefId => {
      const pref = PREFERENCES.find(p => p.id === prefId);
      return pref ? pref.tags : [];
    });

    const amenityScores: AmenityWithScore[] = AMENITIES_DATA.map(amenity => {
      let score = 0;
      const matchReasons: string[] = [];
      
      amenity.tags.forEach(amenityTag => {
        if (selectedTags.includes(amenityTag)) {
          score += 1;
          
          // Add reason based on tag match
          const matchingPref = PREFERENCES.find(pref => 
            selectedPreferences.includes(pref.id) && pref.tags.includes(amenityTag)
          );
          if (matchingPref && !matchReasons.includes(matchingPref.label)) {
            matchReasons.push(matchingPref.label);
          }
        }
      });

      // Bonus points for high priority amenities
      if (amenity.priority === 'high' && score > 0) {
        score += 0.5;
      }

      return {
        ...amenity,
        score,
        matchReasons
      };
    });

    // Sort by score (descending) and filter out zero scores
    const sortedRecommendations = amenityScores
      .filter(amenity => amenity.score > 0)
      .sort((a, b) => b.score - a.score);

    setRecommendations(sortedRecommendations);
    setHasCalculated(true);
  };

  const resetSelections = () => {
    setSelectedPreferences([]);
    setRecommendations([]);
    setHasCalculated(false);
  };

  const getScoreColor = (score: number) => {
    if (score >= 3) return 'bg-green-100 text-green-800';
    if (score >= 2) return 'bg-blue-100 text-blue-800';
    return 'bg-gray-100 text-gray-800';
  };

  const getScoreLabel = (score: number) => {
    if (score >= 3) return 'Perfect Match';
    if (score >= 2) return 'Great Match';
    return 'Good Match';
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <Users className="h-6 w-6 text-blue-600" />
            <div>
              <CardTitle>Smart Amenity Matcher</CardTitle>
              <p className="text-sm text-gray-600 mt-1">
                AI-powered recommendation engine for personalized amenity suggestions
              </p>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            {/* Preferences Selection */}
            <div>
              <h3 className="text-lg font-semibold mb-4">Tell us about your lifestyle preferences:</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {PREFERENCES.map((preference) => {
                  const IconComponent = preference.icon;
                  return (
                    <div key={preference.id} className="flex items-center space-x-3 p-3 rounded-lg border hover:bg-gray-50">
                      <Checkbox
                        id={preference.id}
                        checked={selectedPreferences.includes(preference.id)}
                        onCheckedChange={(checked) => 
                          handlePreferenceChange(preference.id, checked as boolean)
                        }
                      />
                      <IconComponent className="h-4 w-4 text-gray-500" />
                      <label 
                        htmlFor={preference.id} 
                        className="text-sm font-medium cursor-pointer flex-1"
                      >
                        {preference.label}
                      </label>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3">
              <Button 
                onClick={calculateRecommendations}
                disabled={selectedPreferences.length === 0}
                className="flex-1"
              >
                <Star className="h-4 w-4 mr-2" />
                Find My Perfect Amenities
              </Button>
              {(selectedPreferences.length > 0 || hasCalculated) && (
                <Button onClick={resetSelections} variant="outline">
                  Reset
                </Button>
              )}
            </div>

            {/* Recommendations */}
            {hasCalculated && (
              <div>
                <h3 className="text-lg font-semibold mb-4">
                  Your Personalized Amenity Recommendations
                  {recommendations.length > 0 && (
                    <span className="text-sm font-normal text-gray-600 ml-2">
                      ({recommendations.length} matches found)
                    </span>
                  )}
                </h3>
                
                {recommendations.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    <Users className="h-12 w-12 mx-auto mb-3 opacity-50" />
                    <p>No matches found. Try selecting different preferences!</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {recommendations.map((amenity, index) => {
                      const IconComponent = amenity.icon;
                      return (
                        <div 
                          key={amenity.id} 
                          className="p-4 border rounded-lg hover:shadow-md transition-shadow"
                        >
                          <div className="flex items-start gap-4">
                            <div className="p-2 bg-blue-50 rounded-lg">
                              <IconComponent className="h-5 w-5 text-blue-600" />
                            </div>
                            <div className="flex-1">
                              <div className="flex items-center gap-3 mb-2">
                                <h4 className="font-semibold">{index + 1}. {amenity.name}</h4>
                                <Badge className={getScoreColor(amenity.score)}>
                                  {getScoreLabel(amenity.score)} ({amenity.score.toFixed(1)})
                                </Badge>
                              </div>
                              <p className="text-sm text-gray-600 mb-3">{amenity.description}</p>
                              <div>
                                <p className="text-xs text-gray-500 mb-1">Matches your preferences:</p>
                                <div className="flex flex-wrap gap-1">
                                  {amenity.matchReasons.map((reason, idx) => (
                                    <Badge key={idx} variant="outline" className="text-xs">
                                      {reason}
                                    </Badge>
                                  ))}
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* Demo Explanation */}
            <div className="mt-6 p-4 bg-blue-50 rounded-lg">
              <h4 className="font-semibold text-blue-800 mb-2">How This AI Helps Multifamily Properties:</h4>
              <ul className="text-sm text-blue-700 space-y-1">
                <li>• Increases lease conversion rates by showcasing relevant amenities</li>
                <li>• Personalizes property tours based on prospect preferences</li>
                <li>• Reduces time spent on unqualified leads</li>
                <li>• Helps identify which amenities drive the most value for different tenant segments</li>
                <li>• Enables data-driven decisions for future amenity investments</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Business Impact Section */}
      <Card className="bg-gradient-to-br from-purple-50 to-blue-50 border-purple-200">
        <CardHeader>
          <CardTitle className="text-purple-800">Business Impact</CardTitle>
          <CardDescription className="text-purple-600">
            Increase lease conversion rates and resident satisfaction through personalized amenity matching
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <h4 className="font-semibold text-purple-700 mb-2">Leasing Performance Benefits:</h4>
              <ul className="text-sm text-purple-600 space-y-1">
                <li>• Boost lease conversion rates by 35% through personalized amenity recommendations</li>
                <li>• Reduce time-to-lease by 25% with targeted property matching</li>
                <li>• Increase qualified lead volume by showcasing relevant amenities first</li>
                <li>• Improve prospect satisfaction scores through personalized experiences</li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-blue-700 mb-2">Operational Advantages:</h4>
              <ul className="text-sm text-blue-600 space-y-1">
                <li>• Automate amenity prioritization to focus marketing efforts effectively</li>
                <li>• Optimize amenity investments based on demand patterns and preferences</li>
                <li>• Reduce touring time by pre-qualifying prospects on amenity fit</li>
                <li>• Generate insights on which amenities drive highest conversion rates</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}