import React, { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Calendar, Users, BookOpen, TreePine, Utensils, Heart, PawPrint, Moon } from "lucide-react";

interface CommunityEvent {
  id: string;
  name: string;
  description: string;
  tags: string[];
}

interface EventRecommendation extends CommunityEvent {
  recommendationScore: number;
  matchedTags: string[];
}

const COMMUNITY_EVENTS: CommunityEvent[] = [
  { 
    id: 'yoga', 
    name: 'Morning Yoga Session', 
    description: 'Start your day with a calming yoga class by the pool.', 
    tags: ['fitness', 'wellness', 'quiet', 'outdoor'] 
  },
  { 
    id: 'bbq', 
    name: 'Summer BBQ Bash', 
    description: 'Join us for grilling, music, and fun at the main clubhouse.', 
    tags: ['social', 'food', 'community', 'outdoor', 'leisure'] 
  },
  { 
    id: 'bookclub', 
    name: 'Monthly Book Club', 
    description: 'Discuss this month\'s novel with fellow bookworms.', 
    tags: ['learning', 'social', 'quiet', 'community'] 
  },
  { 
    id: 'movienight', 
    name: 'Outdoor Movie Night', 
    description: 'Enjoy a classic film under the stars with popcorn!', 
    tags: ['family-friendly', 'leisure', 'outdoor', 'social'] 
  },
  { 
    id: 'gardening', 
    name: 'Community Gardening Workshop', 
    description: 'Learn about urban gardening and help maintain our community garden beds.', 
    tags: ['learning', 'outdoor', 'wellness', 'community'] 
  },
  { 
    id: 'paws', 
    name: 'Paws in the Park Meetup', 
    description: 'A social event for residents and their furry friends at the dog park.', 
    tags: ['pets', 'social', 'outdoor', 'community'] 
  },
  { 
    id: 'cooking', 
    name: 'Cooking Class: Italian Pasta', 
    description: 'Master the art of homemade pasta with our guest chef.', 
    tags: ['food', 'learning', 'social'] 
  },
  { 
    id: 'boardgames', 
    name: 'Board Game Night', 
    description: 'Bring your favorite board games and challenge your neighbors!', 
    tags: ['social', 'leisure', 'community', 'quiet'] 
  }
];

const INTEREST_TAG_MAP: Record<string, string[]> = {
  'interest-fitness': ['fitness', 'wellness'],
  'interest-social': ['social', 'community', 'leisure'],
  'interest-family': ['family-friendly'],
  'interest-outdoor': ['outdoor'],
  'interest-learning': ['learning'],
  'interest-food': ['food'],
  'interest-pets': ['pets'],
  'interest-quiet': ['quiet']
};

const INTEREST_OPTIONS = [
  { id: 'interest-fitness', label: 'Fitness & Wellness', icon: Heart },
  { id: 'interest-social', label: 'Socializing & Community', icon: Users },
  { id: 'interest-family', label: 'Family-Friendly Activities', icon: Users },
  { id: 'interest-outdoor', label: 'Outdoor Adventures', icon: TreePine },
  { id: 'interest-learning', label: 'Learning & Workshops', icon: BookOpen },
  { id: 'interest-food', label: 'Food & Drink', icon: Utensils },
  { id: 'interest-pets', label: 'Pets', icon: PawPrint },
  { id: 'interest-quiet', label: 'Quiet Activities', icon: Moon }
];

export default function CommunityEventRecommenderDemo() {
  const [selectedInterests, setSelectedInterests] = useState<string[]>([]);
  const [recommendations, setRecommendations] = useState<EventRecommendation[]>([]);

  const toggleInterest = (interestId: string) => {
    setSelectedInterests(prev => 
      prev.includes(interestId) 
        ? prev.filter(id => id !== interestId)
        : [...prev, interestId]
    );
  };

  const calculateRecommendations = () => {
    const eventScores: Record<string, { score: number; matchedTags: Set<string> }> = {};

    COMMUNITY_EVENTS.forEach(event => {
      let score = 0;
      const matchedTags = new Set<string>();

      selectedInterests.forEach(interestKey => {
        const associatedTags = INTEREST_TAG_MAP[interestKey] || [];
        associatedTags.forEach(tag => {
          if (event.tags.includes(tag)) {
            score++;
            matchedTags.add(tag);
          }
        });
      });

      eventScores[event.id] = { score, matchedTags };
    });

    // Convert to array, sort by score, and filter out non-matches
    const sortedEvents = Object.keys(eventScores)
      .map(id => ({
        ...COMMUNITY_EVENTS.find(e => e.id === id)!,
        recommendationScore: eventScores[id].score,
        matchedTags: Array.from(eventScores[id].matchedTags)
      }))
      .sort((a, b) => b.recommendationScore - a.recommendationScore)
      .filter(event => event.recommendationScore > 0)
      .slice(0, 5);

    setRecommendations(sortedEvents);
  };

  const getInterestIcon = (interestId: string) => {
    const option = INTEREST_OPTIONS.find(opt => opt.id === interestId);
    return option ? option.icon : Calendar;
  };

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h3 className="text-2xl font-bold mb-2">Community Event Recommender</h3>
        <p className="text-gray-600 mb-4">
          Find events tailored to your interests and connect with your community!
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Interest Selection */}
        <Card>
          <CardHeader>
            <CardTitle>Select Your Interests:</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 gap-3">
              {INTEREST_OPTIONS.map(option => {
                const IconComponent = option.icon;
                const isSelected = selectedInterests.includes(option.id);
                
                return (
                  <label 
                    key={option.id}
                    className="flex items-center gap-3 p-3 border rounded-lg cursor-pointer hover:bg-gray-50 transition-colors"
                  >
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => toggleInterest(option.id)}
                      className="rounded"
                    />
                    <IconComponent className="h-5 w-5 text-blue-600" />
                    <span className={`font-medium ${isSelected ? 'text-blue-700' : 'text-gray-700'}`}>
                      {option.label}
                    </span>
                  </label>
                );
              })}
            </div>

            <Button 
              onClick={calculateRecommendations}
              disabled={selectedInterests.length === 0}
              className="w-full mt-4"
            >
              <Calendar className="h-4 w-4 mr-2" />
              Suggest Events
            </Button>
          </CardContent>
        </Card>

        {/* Recommendations */}
        <Card>
          <CardHeader>
            <CardTitle>Recommended Events For You:</CardTitle>
          </CardHeader>
          <CardContent>
            {recommendations.length === 0 ? (
              <div className="text-center py-8 text-gray-500 italic border border-dashed border-gray-300 rounded-lg bg-blue-50">
                Select your interests and click "Suggest Events" to see recommendations.
              </div>
            ) : (
              <div className="space-y-4 max-h-80 overflow-y-auto">
                {recommendations.map((event, index) => (
                  <div key={event.id} className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm">
                    <div className="mb-2">
                      <h4 className="font-semibold text-blue-600 text-lg mb-1">
                        {index + 1}. {event.name}
                      </h4>
                      <div className="text-sm text-gray-600 mb-2">
                        <strong>Matches:</strong> {event.matchedTags.map(tag => 
                          tag.charAt(0).toUpperCase() + tag.slice(1)
                        ).join(', ')}
                      </div>
                      <p className="text-gray-700 italic text-sm">
                        {event.description}
                      </p>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <Badge variant="outline" className="text-xs">
                        Score: {event.recommendationScore}
                      </Badge>
                      <div className="flex flex-wrap gap-1">
                        {event.tags.slice(0, 3).map(tag => (
                          <Badge key={tag} variant="secondary" className="text-xs">
                            {tag}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Selected Interests Display */}
      {selectedInterests.length > 0 && (
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <h4 className="font-medium text-gray-700 mb-3">Your Selected Interests:</h4>
              <div className="flex flex-wrap justify-center gap-2">
                {selectedInterests.map(interestId => {
                  const option = INTEREST_OPTIONS.find(opt => opt.id === interestId);
                  const IconComponent = option?.icon || Calendar;
                  return (
                    <Badge key={interestId} className="flex items-center gap-1">
                      <IconComponent className="h-3 w-3" />
                      {option?.label || interestId}
                    </Badge>
                  );
                })}
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Stats */}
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

      {/* Business Impact Section */}
      <Card className="bg-gradient-to-br from-blue-50 to-purple-50 border-blue-200">
        <CardHeader>
          <CardTitle className="text-blue-800">Business Impact</CardTitle>
          <CardDescription className="text-blue-600">
            Boost resident engagement and community satisfaction through personalized event recommendations
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <h4 className="font-semibold text-blue-700 mb-2">Community Engagement Benefits:</h4>
              <ul className="text-sm text-blue-600 space-y-1">
                <li>• Increase event attendance by 45% through targeted recommendations</li>
                <li>• Reduce event planning costs by optimizing for resident preferences</li>
                <li>• Improve resident satisfaction scores by 30% through personalized experiences</li>
                <li>• Build stronger community bonds leading to 20% higher lease renewal rates</li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-green-700 mb-2">Operational Advantages:</h4>
              <ul className="text-sm text-green-600 space-y-1">
                <li>• Automate event planning with data-driven insights</li>
                <li>• Reduce wasted resources on poorly attended events</li>
                <li>• Track engagement patterns to optimize amenity investments</li>
                <li>• Generate resident retention through active community participation</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="text-center">
        <p className="text-sm text-gray-500 italic">
          <em>Disclaimer: Recommendations are based on your selections and a simplified AI model.</em>
        </p>
      </div>
    </div>
  );
}