import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Calendar, MapPin, Users, Clock, Star, Filter } from "lucide-react";

interface ResidentProfile {
  id: string;
  name: string;
  age: number;
  interests: string[];
  lifestyle: 'Active' | 'Social' | 'Family' | 'Professional' | 'Cultural';
  availableTime: 'Weekdays' | 'Weekends' | 'Evenings' | 'Flexible';
}

interface CommunityEvent {
  id: string;
  title: string;
  description: string;
  category: string;
  date: string;
  time: string;
  location: string;
  distance: string;
  attendees: number;
  rating: number;
  tags: string[];
  price: 'Free' | 'Low' | 'Medium' | 'High';
  ageGroup: string;
}

interface EventRecommendation extends CommunityEvent {
  matchScore: number;
  matchReasons: string[];
  priority: 'High' | 'Medium' | 'Low';
}

const RESIDENT_PROFILES: ResidentProfile[] = [
  {
    id: 'sarah_m',
    name: 'Sarah Martinez',
    age: 28,
    interests: ['fitness', 'networking', 'food', 'technology'],
    lifestyle: 'Professional',
    availableTime: 'Evenings'
  },
  {
    id: 'mike_j',
    name: 'Mike Johnson',
    age: 35,
    interests: ['family', 'sports', 'music', 'community'],
    lifestyle: 'Family',
    availableTime: 'Weekends'
  },
  {
    id: 'emma_c',
    name: 'Emma Chen',
    age: 24,
    interests: ['art', 'culture', 'social', 'photography'],
    lifestyle: 'Cultural',
    availableTime: 'Flexible'
  },
  {
    id: 'david_r',
    name: 'David Rodriguez',
    age: 42,
    interests: ['fitness', 'outdoors', 'health', 'adventure'],
    lifestyle: 'Active',
    availableTime: 'Weekends'
  }
];

const COMMUNITY_EVENTS: CommunityEvent[] = [
  {
    id: 'tech_meetup',
    title: 'Tech Professionals Networking',
    description: 'Monthly networking event for technology professionals in the area',
    category: 'Networking',
    date: 'Jan 15, 2025',
    time: '6:00 PM',
    location: 'Downtown Business Center',
    distance: '0.3 miles',
    attendees: 45,
    rating: 4.8,
    tags: ['networking', 'technology', 'professional'],
    price: 'Low',
    ageGroup: '25-40'
  },
  {
    id: 'family_festival',
    title: 'Community Family Festival',
    description: 'Annual festival with activities for all ages, food trucks, and live music',
    category: 'Family',
    date: 'Jan 18, 2025',
    time: '10:00 AM',
    location: 'Central Park',
    distance: '0.7 miles',
    attendees: 200,
    rating: 4.9,
    tags: ['family', 'music', 'food', 'community'],
    price: 'Free',
    ageGroup: 'All ages'
  },
  {
    id: 'art_gallery',
    title: 'Local Artists Showcase',
    description: 'Monthly exhibition featuring works by local artists and photographers',
    category: 'Arts & Culture',
    date: 'Jan 20, 2025',
    time: '7:00 PM',
    location: 'Gallery District',
    distance: '1.2 miles',
    attendees: 30,
    rating: 4.6,
    tags: ['art', 'culture', 'photography', 'social'],
    price: 'Free',
    ageGroup: '18-50'
  },
  {
    id: 'fitness_bootcamp',
    title: 'Outdoor Fitness Bootcamp',
    description: 'High-intensity workout session in the park with certified trainers',
    category: 'Fitness',
    date: 'Jan 16, 2025',
    time: '7:00 AM',
    location: 'Riverside Park',
    distance: '0.5 miles',
    attendees: 25,
    rating: 4.7,
    tags: ['fitness', 'outdoors', 'health', 'group'],
    price: 'Low',
    ageGroup: '20-45'
  },
  {
    id: 'cooking_class',
    title: 'Community Cooking Workshop',
    description: 'Learn to prepare local cuisine with neighbors and professional chefs',
    category: 'Food & Dining',
    date: 'Jan 22, 2025',
    time: '6:30 PM',
    location: 'Community Kitchen',
    distance: '0.4 miles',
    attendees: 20,
    rating: 4.8,
    tags: ['food', 'social', 'learning', 'community'],
    price: 'Medium',
    ageGroup: '25-60'
  },
  {
    id: 'music_concert',
    title: 'Jazz & Blues Evening',
    description: 'Live performance by local musicians in an intimate venue',
    category: 'Music',
    date: 'Jan 24, 2025',
    time: '8:00 PM',
    location: 'Historic Music Hall',
    distance: '1.0 miles',
    attendees: 60,
    rating: 4.9,
    tags: ['music', 'culture', 'evening', 'social'],
    price: 'Medium',
    ageGroup: '30-65'
  }
];

export default function CommunityEventRecommenderDemo() {
  const [selectedResident, setSelectedResident] = useState<ResidentProfile>(RESIDENT_PROFILES[0]);
  const [recommendations, setRecommendations] = useState<EventRecommendation[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);

  const generateRecommendations = () => {
    setIsGenerating(true);

    setTimeout(() => {
      const scored = COMMUNITY_EVENTS.map(event => {
        const recommendation = calculateEventMatch(selectedResident, event);
        return recommendation;
      }).sort((a, b) => b.matchScore - a.matchScore);

      setRecommendations(scored);
      setIsGenerating(false);
    }, 1500);
  };

  const calculateEventMatch = (resident: ResidentProfile, event: CommunityEvent): EventRecommendation => {
    let score = 0;
    const reasons: string[] = [];

    // Interest matching
    const interestMatches = resident.interests.filter(interest => 
      event.tags.some(tag => tag.toLowerCase().includes(interest.toLowerCase()))
    );
    score += interestMatches.length * 25;
    if (interestMatches.length > 0) {
      reasons.push(`Matches interests: ${interestMatches.join(', ')}`);
    }

    // Lifestyle compatibility
    const lifestyleMap: Record<string, string[]> = {
      'Professional': ['networking', 'technology', 'professional'],
      'Family': ['family', 'community', 'all ages'],
      'Cultural': ['art', 'culture', 'photography', 'music'],
      'Active': ['fitness', 'outdoors', 'health', 'sports'],
      'Social': ['social', 'community', 'networking']
    };

    const lifestyleMatches = lifestyleMap[resident.lifestyle]?.filter(trait =>
      event.tags.some(tag => tag.toLowerCase().includes(trait.toLowerCase()))
    ) || [];
    
    score += lifestyleMatches.length * 20;
    if (lifestyleMatches.length > 0) {
      reasons.push(`Fits ${resident.lifestyle.toLowerCase()} lifestyle`);
    }

    // Time availability
    const eventTime = event.time;
    const isEvening = eventTime.includes('PM') && (parseInt(eventTime) >= 6 || eventTime.includes('7:') || eventTime.includes('8:'));
    const isWeekend = event.date.includes('18') || event.date.includes('24'); // Simplified weekend check

    if (resident.availableTime === 'Evenings' && isEvening) {
      score += 15;
      reasons.push('Available during evening hours');
    } else if (resident.availableTime === 'Weekends' && isWeekend) {
      score += 15;
      reasons.push('Available on weekends');
    } else if (resident.availableTime === 'Flexible') {
      score += 10;
      reasons.push('Flexible schedule works');
    }

    // Age appropriateness
    if (event.ageGroup === 'All ages' || 
        (event.ageGroup.includes('25-40') && resident.age >= 25 && resident.age <= 40) ||
        (event.ageGroup.includes('20-45') && resident.age >= 20 && resident.age <= 45) ||
        (event.ageGroup.includes('30-65') && resident.age >= 30 && resident.age <= 65)) {
      score += 10;
      reasons.push('Age-appropriate event');
    }

    // Proximity bonus
    const distance = parseFloat(event.distance);
    if (distance <= 0.5) {
      score += 15;
      reasons.push('Very close to home');
    } else if (distance <= 1.0) {
      score += 10;
      reasons.push('Walking distance');
    }

    // Popular events bonus
    if (event.rating >= 4.8) {
      score += 5;
      reasons.push('Highly rated by community');
    }

    // Free events bonus
    if (event.price === 'Free') {
      score += 5;
      reasons.push('Free to attend');
    }

    const priority: 'High' | 'Medium' | 'Low' = score >= 70 ? 'High' : score >= 40 ? 'Medium' : 'Low';

    return {
      ...event,
      matchScore: Math.min(score, 100),
      matchReasons: reasons,
      priority
    };
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'High': return 'bg-green-100 text-green-800';
      case 'Medium': return 'bg-yellow-100 text-yellow-800';
      case 'Low': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getPriceColor = (price: string) => {
    switch (price) {
      case 'Free': return 'bg-green-100 text-green-700';
      case 'Low': return 'bg-blue-100 text-blue-700';
      case 'Medium': return 'bg-orange-100 text-orange-700';
      case 'High': return 'bg-red-100 text-red-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h3 className="text-2xl font-bold mb-2">Community Event Recommender</h3>
        <p className="text-gray-600 mb-4">
          AI-powered personalized event recommendations based on resident preferences and lifestyle
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Resident Selection */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              Select Resident
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {RESIDENT_PROFILES.map((resident) => (
              <Button
                key={resident.id}
                onClick={() => setSelectedResident(resident)}
                variant={selectedResident.id === resident.id ? "default" : "outline"}
                className="w-full justify-start text-left"
                size="sm"
              >
                <div className="text-left">
                  <div className="font-medium">{resident.name}</div>
                  <div className="text-xs text-gray-500">Age {resident.age}, {resident.lifestyle}</div>
                </div>
              </Button>
            ))}
            
            <div className="pt-3 border-t">
              <Button 
                onClick={generateRecommendations}
                disabled={isGenerating}
                className="w-full"
                size="sm"
              >
                <Filter className="h-4 w-4 mr-2" />
                {isGenerating ? 'Analyzing...' : 'Get Recommendations'}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Selected Resident Profile */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">{selectedResident.name}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <div className="text-sm font-medium text-gray-700 mb-2">Demographics</div>
              <div className="text-sm text-gray-600">
                <div>Age: {selectedResident.age}</div>
                <div>Lifestyle: {selectedResident.lifestyle}</div>
                <div>Available: {selectedResident.availableTime}</div>
              </div>
            </div>

            <div>
              <div className="text-sm font-medium text-gray-700 mb-2">Interests</div>
              <div className="flex flex-wrap gap-1">
                {selectedResident.interests.map((interest) => (
                  <Badge key={interest} variant="outline" className="text-xs">
                    {interest}
                  </Badge>
                ))}
              </div>
            </div>

            <div className="bg-blue-50 border-l-4 border-blue-400 p-3 rounded">
              <div className="text-blue-800 text-sm font-medium">AI Profile Analysis</div>
              <div className="text-blue-700 text-xs mt-1">
                Preferences indicate {selectedResident.lifestyle.toLowerCase()} lifestyle with focus on {selectedResident.interests.slice(0, 2).join(' and ')} activities during {selectedResident.availableTime.toLowerCase()}.
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Event Recommendations */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5" />
                Personalized Recommendations
              </CardTitle>
            </CardHeader>
            <CardContent>
              {recommendations.length === 0 ? (
                <div className="text-center py-8">
                  <Calendar className="h-12 w-12 mx-auto mb-3 text-gray-400" />
                  <p className="text-gray-500">Select "Get Recommendations" to see personalized events</p>
                </div>
              ) : (
                <div className="space-y-4 max-h-96 overflow-y-auto">
                  {recommendations.map((event, index) => (
                    <div key={event.id} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-sm font-bold text-gray-500">#{index + 1}</span>
                            <h4 className="font-semibold text-gray-900">{event.title}</h4>
                            <Badge className={getPriorityColor(event.priority)}>
                              {event.priority} Match
                            </Badge>
                          </div>
                          <p className="text-sm text-gray-600 mb-2">{event.description}</p>
                        </div>
                        <div className="text-right">
                          <div className="text-lg font-bold text-blue-600">{event.matchScore}%</div>
                          <div className="text-xs text-gray-500">Match Score</div>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4 mb-3">
                        <div className="space-y-1">
                          <div className="flex items-center gap-1 text-sm text-gray-600">
                            <Calendar className="h-3 w-3" />
                            {event.date} at {event.time}
                          </div>
                          <div className="flex items-center gap-1 text-sm text-gray-600">
                            <MapPin className="h-3 w-3" />
                            {event.location} ({event.distance})
                          </div>
                        </div>
                        <div className="space-y-1">
                          <div className="flex items-center gap-1 text-sm text-gray-600">
                            <Users className="h-3 w-3" />
                            {event.attendees} attending
                          </div>
                          <div className="flex items-center gap-1 text-sm text-gray-600">
                            <Star className="h-3 w-3 text-yellow-500" />
                            {event.rating}/5.0 rating
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Badge variant="outline">{event.category}</Badge>
                          <Badge className={getPriceColor(event.price)}>
                            {event.price === 'Free' ? 'Free' : `${event.price} Cost`}
                          </Badge>
                        </div>
                      </div>

                      <div className="mt-3 p-2 bg-gray-50 rounded text-xs">
                        <div className="font-medium text-gray-700 mb-1">Why this matches:</div>
                        <ul className="text-gray-600 space-y-0.5">
                          {event.matchReasons.map((reason, idx) => (
                            <li key={idx}>• {reason}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="text-center">
          <CardContent className="pt-6">
            <div className="text-2xl font-bold text-blue-600 mb-1">89%</div>
            <div className="text-sm text-gray-600">Recommendation Accuracy</div>
          </CardContent>
        </Card>
        <Card className="text-center">
          <CardContent className="pt-6">
            <div className="text-2xl font-bold text-green-600 mb-1">45%</div>
            <div className="text-sm text-gray-600">Increased Event Attendance</div>
          </CardContent>
        </Card>
        <Card className="text-center">
          <CardContent className="pt-6">
            <div className="text-2xl font-bold text-purple-600 mb-1">92%</div>
            <div className="text-sm text-gray-600">Resident Satisfaction</div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}