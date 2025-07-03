import React, { useState } from "react";
import { Button } from "./ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { Heart, TrendingUp, Users, MessageSquare, Zap, AlertCircle } from "lucide-react";

const COMMUNITY_FEEDBACK = [
  // Social Events
  { type: 'event', name: 'Summer BBQ Bash', feedback: 'Loved the BBQ! Great food and music. Very social!', rating: 5, tags: ['positive', 'social', 'food', 'music'] },
  { type: 'event', name: 'Summer BBQ Bash', feedback: 'A bit too crowded, but overall fun.', rating: 4, tags: ['mixed', 'crowded', 'fun'] },
  { type: 'event', name: 'Yoga in the Park', feedback: 'Very relaxing and peaceful. Great instructor!', rating: 5, tags: ['positive', 'relaxing', 'peaceful', 'fitness'] },
  { type: 'event', name: 'Yoga in the Park', feedback: 'Too many people, hard to focus.', rating: 2, tags: ['negative', 'crowded', 'fitness'] },
  { type: 'event', name: 'Book Club Meetup', feedback: 'Quiet, intellectual discussion. Perfect.', rating: 5, tags: ['positive', 'quiet', 'intellectual'] },
  { type: 'event', name: 'Book Club Meetup', feedback: 'Was okay, wished there were more people.', rating: 3, tags: ['neutral', 'social'] },

  // Amenities
  { type: 'amenity', name: 'Fitness Center', feedback: 'Always clean and good equipment. Can get busy evenings.', rating: 4, tags: ['positive', 'clean', 'equipment', 'busy', 'fitness'] },
  { type: 'amenity', name: 'Fitness Center', feedback: 'Too crowded after work, impossible to use machines.', rating: 2, tags: ['negative', 'crowded', 'busy', 'fitness'] },
  { type: 'amenity', name: 'Co-working Space', feedback: 'Great for focused work, quiet and good wifi.', rating: 5, tags: ['positive', 'quiet', 'productive', 'wifi'] },
  { type: 'amenity', name: 'Co-working Space', feedback: 'Good concept but sometimes people are too loud on calls.', rating: 3, tags: ['mixed', 'noisy', 'productive'] },
  { type: 'amenity', name: 'Pet Park', feedback: 'Our dog loves it! A great place for pets and owners to socialize.', rating: 5, tags: ['positive', 'pets', 'social'] },
  { type: 'amenity', name: 'Swimming Pool', feedback: 'Lovely pool, but often too many kids screaming.', rating: 3, tags: ['mixed', 'noisy', 'kids', 'family'] },

  // General Community
  { type: 'general', name: 'Overall Community Feeling', feedback: 'Love living here, feels very friendly and welcoming.', rating: 5, tags: ['positive', 'friendly', 'welcoming'] },
  { type: 'general', name: 'Overall Community Feeling', feedback: 'Sometimes it feels a bit isolated, wish there were more impromptu gatherings.', rating: 3, tags: ['neutral', 'isolated', 'social'] },
  { type: 'general', name: 'Overall Community Feeling', feedback: 'Great place for families.', rating: 4, tags: ['positive', 'family'] },
];

const POSITIVE_KEYWORDS = ['love', 'loved', 'great', 'excellent', 'fantastic', 'amazing', 'fun', 'happy', 'good', 'clean', 'peaceful', 'relaxing', 'friendly', 'welcoming', 'perfect', 'awesome'];
const NEGATIVE_KEYWORDS = ['too noisy', 'noisy', 'crowded', 'loud', 'boring', 'bad', 'difficult', 'isolated', 'struggle', 'impossible'];

interface AnalysisResult {
  overallSentiment: 'positive' | 'mixed' | 'negative';
  overallScore: number;
  categories: {
    name: string;
    sentiment: 'positive' | 'mixed' | 'negative';
    score: number;
    topKeywords: string[];
    recommendation: string;
    feedbackCount: number;
  }[];
  themes: string[];
}

export default function CommunityVibeAnalyzerDemo() {
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const analyzeSentiment = (text: string): number => {
    const lowerText = text.toLowerCase();
    let score = 0;
    
    POSITIVE_KEYWORDS.forEach(keyword => {
      if (lowerText.includes(keyword)) score += 1;
    });
    
    NEGATIVE_KEYWORDS.forEach(keyword => {
      if (lowerText.includes(keyword)) score -= 1;
    });
    
    return score;
  };

  const analyzeVibes = async () => {
    setIsAnalyzing(true);
    
    // Simulate AI processing delay
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    const categoryMap = new Map();
    
    // Group by category and analyze
    COMMUNITY_FEEDBACK.forEach(item => {
      const category = item.type === 'event' ? 'Social Events' : 
                      item.type === 'amenity' ? 'Amenities' : 'General Community';
      
      if (!categoryMap.has(category)) {
        categoryMap.set(category, {
          feedback: [],
          ratings: [],
          keywords: new Set()
        });
      }
      
      const categoryData = categoryMap.get(category);
      categoryData.feedback.push(item.feedback);
      categoryData.ratings.push(item.rating);
      item.tags.forEach(tag => categoryData.keywords.add(tag));
    });

    // Calculate scores and create analysis
    const categories = Array.from(categoryMap.entries()).map(([name, data]) => {
      const avgRating = data.ratings.reduce((a, b) => a + b, 0) / data.ratings.length;
      const sentimentScore = data.feedback.reduce((total, feedback) => total + analyzeSentiment(feedback), 0);
      
      let sentiment: 'positive' | 'mixed' | 'negative' = 'mixed';
      if (avgRating >= 4) sentiment = 'positive';
      else if (avgRating < 3) sentiment = 'negative';
      
      const topKeywords = Array.from(data.keywords).slice(0, 4);
      
      let recommendation = '';
      if (name === 'Social Events') {
        recommendation = avgRating >= 4 ? 'Continue hosting similar social events. Great community engagement!' : 
                        'Consider adjusting event format or capacity to improve experience.';
      } else if (name === 'Amenities') {
        recommendation = avgRating >= 4 ? 'Amenities are well-received. Consider highlighting in marketing.' :
                        'Address crowding issues and consider expanding popular amenities.';
      } else {
        recommendation = avgRating >= 4 ? 'Strong community foundation. Maintain current initiatives.' :
                        'Focus on creating more opportunities for resident connection.';
      }
      
      return {
        name,
        sentiment,
        score: Math.round(avgRating * 10) / 10,
        topKeywords,
        recommendation,
        feedbackCount: data.feedback.length
      };
    });

    const overallScore = categories.reduce((sum, cat) => sum + cat.score, 0) / categories.length;
    const overallSentiment = overallScore >= 4 ? 'positive' : overallScore >= 3 ? 'mixed' : 'negative';
    
    const themes = [
      '#FamilyFriendly: High positive mentions',
      '#PetOwners: Strong engagement',
      '#ActiveLifestyle: Fitness-focused community',
      '#QuietSpacesNeeded: Recurring theme in feedback'
    ];

    setAnalysis({
      overallSentiment,
      overallScore: Math.round(overallScore * 10) / 10,
      categories,
      themes
    });
    
    setIsAnalyzing(false);
  };

  const getSentimentEmoji = (sentiment: string) => {
    switch (sentiment) {
      case 'positive': return '😊';
      case 'mixed': return '😐';
      case 'negative': return '😟';
      default: return '🤔';
    }
  };

  const getSentimentColor = (sentiment: string) => {
    switch (sentiment) {
      case 'positive': return 'text-green-600 bg-green-50 border-green-200';
      case 'mixed': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'negative': return 'text-red-600 bg-red-50 border-red-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      <div className="text-center space-y-4">
        <div className="flex items-center justify-center space-x-2">
          <Heart className="h-8 w-8 text-pink-600" />
          <h1 className="text-3xl font-bold text-gray-900">Community Vibe Analyzer</h1>
        </div>
        <p className="text-lg text-gray-600 max-w-2xl mx-auto">
          Uncover the true pulse of your community through AI sentiment analysis. Transform resident feedback 
          into actionable insights for better community management.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <MessageSquare className="h-5 w-5" />
            <span>AI-Powered Community Analysis</span>
          </CardTitle>
          <CardDescription>
            Our AI analyzes resident feedback, event participation, and amenity usage to identify community sentiment patterns 
            and provide data-driven recommendations for improved resident satisfaction.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button 
            onClick={analyzeVibes}
            disabled={isAnalyzing}
            className="w-full md:w-auto flex items-center space-x-2 bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-700 hover:to-purple-700 text-white font-semibold px-8 py-3 rounded-lg shadow-lg hover:shadow-xl transition-all duration-200"
            size="lg"
          >
            {isAnalyzing ? (
              <>
                <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></div>
                <span>Analyzing Community Vibes...</span>
              </>
            ) : (
              <>
                <Zap className="h-5 w-5" />
                <span>Analyze Community Feedback</span>
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {analysis && (
        <div className="space-y-6">
          {/* Overall Sentiment */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <TrendingUp className="h-5 w-5" />
                <span>Overall Community Vibe</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center space-y-4">
                <div className="text-6xl">{getSentimentEmoji(analysis.overallSentiment)}</div>
                <div className="space-y-2">
                  <Badge 
                    variant="outline" 
                    className={`text-lg px-4 py-2 ${getSentimentColor(analysis.overallSentiment)}`}
                  >
                    {analysis.overallSentiment === 'positive' ? 'Positive & Engaged!' : 
                     analysis.overallSentiment === 'mixed' ? 'Mixed Feelings' : 'Needs Attention'}
                  </Badge>
                  <p className="text-gray-600">Average Community Score: {analysis.overallScore}/5.0</p>
                  <p className="text-sm text-gray-500">Based on {COMMUNITY_FEEDBACK.length} pieces of resident feedback</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Category Breakdown */}
          <Card>
            <CardHeader>
              <CardTitle>Vibe Breakdown by Category</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {analysis.categories.map((category, index) => (
                <div key={index} className="border rounded-lg p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-semibold">{category.name}</h3>
                    <Badge 
                      variant="outline" 
                      className={getSentimentColor(category.sentiment)}
                    >
                      {category.sentiment === 'positive' ? '🟢 Positive' :
                       category.sentiment === 'mixed' ? '🟡 Mixed' : '🔴 Negative'} 
                      ({category.score}/5)
                    </Badge>
                  </div>
                  
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm font-medium text-gray-700 mb-2">Top Keywords:</p>
                      <div className="flex flex-wrap gap-1">
                        {category.topKeywords.map((keyword, i) => (
                          <Badge key={i} variant="secondary" className="text-xs">
                            {keyword}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    
                    <div>
                      <p className="text-sm font-medium text-gray-700 mb-2">AI Recommendation:</p>
                      <p className="text-sm text-gray-600">{category.recommendation}</p>
                    </div>
                  </div>
                  
                  <div className="text-xs text-gray-500">
                    Based on {category.feedbackCount} feedback responses
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Emerging Themes */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Users className="h-5 w-5" />
                <span>Emerging Community Themes</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {analysis.themes.map((theme, index) => (
                  <div key={index} className="flex items-center space-x-3 p-3 bg-blue-50 rounded-lg border border-blue-200">
                    <TrendingUp className="h-4 w-4 text-blue-600" />
                    <span className="text-blue-900">{theme}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Business Impact Section */}
          <Card className="bg-gradient-to-br from-green-50 to-blue-50 border-green-200">
            <CardHeader>
              <CardTitle className="text-green-800">Business Impact</CardTitle>
              <CardDescription className="text-green-600">
                Transform resident feedback into actionable insights that drive community satisfaction and retention
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <h4 className="font-semibold text-green-700 mb-2">Resident Satisfaction Benefits:</h4>
                  <ul className="text-sm text-green-600 space-y-1">
                    <li>• Identify satisfaction issues 75% faster than traditional surveys</li>
                    <li>• Proactive issue resolution leading to 40% improvement in resident ratings</li>
                    <li>• Real-time sentiment tracking across all community touchpoints</li>
                    <li>• Personalized response strategies based on feedback patterns</li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-semibold text-blue-700 mb-2">Operational Intelligence:</h4>
                  <ul className="text-sm text-blue-600 space-y-1">
                    <li>• Reduce churn by 25% through early intervention on negative sentiment</li>
                    <li>• Optimize amenity investments based on resident feedback trends</li>
                    <li>• Automate reputation management with sentiment-driven responses</li>
                    <li>• Benchmark community satisfaction against portfolio averages</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Disclaimer */}
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 flex items-start space-x-2">
            <AlertCircle className="h-5 w-5 text-amber-600 mt-0.5" />
            <div className="text-sm text-amber-800">
              <p className="font-medium">Demo Disclaimer</p>
              <p>This demonstration uses simulated resident feedback and basic sentiment analysis for portfolio purposes. 
              In a real implementation, this would connect to actual resident surveys, feedback forms, and community engagement data.</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}