import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { MessageSquare, Brain } from "lucide-react";

interface SentimentResult {
  sentiment: 'positive' | 'negative' | 'neutral';
  score: number;
  keywords: {
    positive: string[];
    negative: string[];
  };
  insight: string;
}

const POSITIVE_KEYWORDS = [
  'love', 'great', 'fantastic', 'excellent', 'friendly', 'fast', 'clean', 
  'happy', 'enjoy', 'wonderful', 'amazing', 'beautiful', 'perfect', 'satisfied',
  'impressed', 'outstanding', 'professional', 'helpful', 'responsive'
];

const NEGATIVE_KEYWORDS = [
  'noisy', 'broken', 'unacceptable', 'furious', 'messy', 'dirty', 'rude', 
  'slow', 'problem', 'issues', 'disappointed', 'terrible', 'worst', 'horrible',
  'frustrated', 'angry', 'disgusting', 'awful', 'incompetent', 'useless'
];

const SAMPLE_COMMENTS = [
  "The maintenance team was incredibly fast and friendly, fixed my leak in an hour!",
  "My upstairs neighbors are so noisy, I can't get any sleep. This is unacceptable.",
  "The common areas are clean and well-maintained, but the pool is often overcrowded.",
  "Overall, my experience here has been okay. Nothing too special, nothing too bad.",
  "Love the new gym equipment and the staff is always so helpful and professional!",
  "The rent increase is outrageous and the management doesn't care about residents."
];

export default function SentimentAnalyzerDemo() {
  const [comment, setComment] = useState("");
  const [result, setResult] = useState<SentimentResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const analyzeSentiment = () => {
    if (!comment.trim()) {
      alert('Please enter a comment or select a sample.');
      return;
    }

    setIsAnalyzing(true);
    
    // Simulate API processing delay
    setTimeout(() => {
      const text = comment.toLowerCase();
      let positiveScore = 0;
      let negativeScore = 0;
      const detectedPositive: string[] = [];
      const detectedNegative: string[] = [];

      // Tokenize and analyze
      const words = text.split(/\s+/)
        .map(word => word.replace(/[.,!?;:]/g, ''))
        .filter(word => word.length > 0);

      words.forEach(word => {
        if (POSITIVE_KEYWORDS.includes(word)) {
          positiveScore += 1;
          if (!detectedPositive.includes(word)) {
            detectedPositive.push(word);
          }
        }
        if (NEGATIVE_KEYWORDS.includes(word)) {
          negativeScore += 1;
          if (!detectedNegative.includes(word)) {
            detectedNegative.push(word);
          }
        }
      });

      // Check for phrases
      POSITIVE_KEYWORDS.forEach(keyword => {
        if (text.includes(keyword) && !detectedPositive.includes(keyword)) {
          positiveScore += 0.5;
          detectedPositive.push(keyword);
        }
      });

      NEGATIVE_KEYWORDS.forEach(keyword => {
        if (text.includes(keyword) && !detectedNegative.includes(keyword)) {
          negativeScore += 0.5;
          detectedNegative.push(keyword);
        }
      });

      const netSentiment = positiveScore - negativeScore;
      let sentiment: 'positive' | 'negative' | 'neutral' = 'neutral';
      let insight = '';

      if (netSentiment > 0) {
        sentiment = 'positive';
        insight = 'This comment expresses positive sentiment, likely due to good experiences with property staff or amenities. This indicates a satisfied resident.';
      } else if (netSentiment < 0) {
        sentiment = 'negative';
        insight = 'This comment expresses negative sentiment, indicating dissatisfaction. Urgent investigation into the mentioned issues or areas of concern is recommended.';
      } else {
        sentiment = 'neutral';
        insight = 'This comment appears neutral or mixed. Further engagement might be needed to understand specific feelings or subtle issues.';
      }

      // Normalize score between -1 and 1
      const maxScore = Math.max(POSITIVE_KEYWORDS.length, NEGATIVE_KEYWORDS.length);
      const normalizedScore = maxScore > 0 ? Math.max(-1, Math.min(1, netSentiment / maxScore)) : 0;

      setResult({
        sentiment,
        score: normalizedScore,
        keywords: {
          positive: detectedPositive,
          negative: detectedNegative
        },
        insight
      });

      setIsAnalyzing(false);
    }, 1500);
  };

  const getSentimentColor = (sentiment: string) => {
    switch (sentiment) {
      case 'positive': return 'bg-green-500';
      case 'negative': return 'bg-red-500';
      default: return 'bg-yellow-500';
    }
  };

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h3 className="text-2xl font-bold mb-2">Resident Feedback Sentiment Analyzer</h3>
        <p className="text-gray-600 mb-4">
          Understand your residents' true feelings from text feedback using NLP-powered sentiment analysis
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MessageSquare className="h-5 w-5" />
              Resident Comment Input
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">
                Enter resident comment or select a sample:
              </label>
              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="e.g., 'The new gym equipment is fantastic!'"
                className="w-full p-3 border border-gray-300 rounded-lg resize-vertical h-24"
                rows={4}
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Sample Comments:</label>
              <select
                onChange={(e) => setComment(e.target.value)}
                className="w-full p-2 border border-gray-300 rounded-lg"
                value=""
              >
                <option value="">-- Select a sample comment --</option>
                {SAMPLE_COMMENTS.map((sample, index) => (
                  <option key={index} value={sample}>
                    {sample.length > 50 ? sample.substring(0, 50) + '...' : sample}
                  </option>
                ))}
              </select>
            </div>

            <Button
              onClick={analyzeSentiment}
              disabled={isAnalyzing || !comment.trim()}
              className="w-full flex items-center gap-2"
            >
              <Brain className="h-4 w-4" />
              {isAnalyzing ? 'Analyzing...' : 'Analyze Sentiment'}
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Analysis Results</CardTitle>
          </CardHeader>
          <CardContent>
            {result ? (
              <div className="space-y-4">
                <div>
                  <strong>Overall Sentiment:</strong>
                  <Badge className={`ml-2 text-white ${getSentimentColor(result.sentiment)}`}>
                    {result.sentiment.charAt(0).toUpperCase() + result.sentiment.slice(1)}
                  </Badge>
                </div>

                <div>
                  <strong>Sentiment Score:</strong>
                  <span className="ml-2 font-mono">
                    {result.score.toFixed(2)} (Scale: -1.0 to +1.0)
                  </span>
                </div>

                <div className="space-y-2">
                  <strong>Key Influencing Terms:</strong>
                  {result.keywords.positive.length > 0 && (
                    <div className="space-y-1">
                      <div className="text-sm text-green-600 font-medium">Positive:</div>
                      <div className="flex flex-wrap gap-1">
                        {result.keywords.positive.map((keyword, index) => (
                          <Badge key={index} variant="outline" className="text-green-600 border-green-600">
                            {keyword}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}
                  {result.keywords.negative.length > 0 && (
                    <div className="space-y-1">
                      <div className="text-sm text-red-600 font-medium">Negative:</div>
                      <div className="flex flex-wrap gap-1">
                        {result.keywords.negative.map((keyword, index) => (
                          <Badge key={index} variant="outline" className="text-red-600 border-red-600">
                            {keyword}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}
                  {result.keywords.positive.length === 0 && result.keywords.negative.length === 0 && (
                    <p className="text-gray-500 text-sm italic">
                      No specific keywords detected based on our model.
                    </p>
                  )}
                </div>

                <div className="bg-blue-50 border-l-4 border-blue-400 p-4 rounded">
                  <strong className="text-blue-800">AI Insight:</strong>
                  <p className="text-blue-700 mt-1 italic">{result.insight}</p>
                </div>
              </div>
            ) : (
              <p className="text-gray-500 text-center py-8">
                Enter a comment and click "Analyze Sentiment" to see results
              </p>
            )}

            {isAnalyzing && (
              <div className="flex items-center justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                <span className="ml-3 text-blue-600">Analyzing sentiment...</span>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <p className="text-xs text-gray-500 text-center">
        <em>Analysis based on a rule-based NLP model for demonstration purposes. Real-world sentiment analysis systems use more sophisticated machine learning approaches.</em>
      </p>
    </div>
  );
}