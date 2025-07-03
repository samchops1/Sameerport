import React, { useState, useRef } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Camera, Upload, AlertCircle, CheckCircle2 } from "lucide-react";

interface DetectedAsset {
  name: string;
  confidence: number;
  category: string;
  condition?: string;
  details?: string;
  bbox?: [number, number, number, number];
}

export default function AssetAuditorDemo() {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [detectedAssets, setDetectedAssets] = useState<DetectedAsset[]>([]);
  const [recommendations, setRecommendations] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsAnalyzing(true);
    setError(null);
    setDetectedAssets([]);
    setRecommendations([]);

    try {
      // Create image preview
      const reader = new FileReader();
      reader.onload = (e) => {
        setSelectedImage(e.target?.result as string);
      };
      reader.readAsDataURL(file);

      // Convert to base64 for API
      const base64 = await new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onload = () => {
          const result = reader.result as string;
          resolve(result.split(',')[1]); // Remove data:image/jpeg;base64, prefix
        };
        reader.readAsDataURL(file);
      });

      // Call our existing vision API
      const response = await fetch('/api/vision/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ imageBase64: base64 }),
      });

      const data = await response.json();

      if (data.success) {
        setDetectedAssets(data.assets || []);
        setRecommendations(data.recommendations || []);
      } else {
        setError('Failed to analyze image. Please try again.');
      }
    } catch (err) {
      setError('Error analyzing image. Please try again.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const triggerImageUpload = () => {
    fileInputRef.current?.click();
  };

  const runSampleDetection = () => {
    setIsAnalyzing(true);
    setError(null);
    setSelectedImage('/api/placeholder/400/300'); // Placeholder image
    
    // Simulate detection after a delay
    setTimeout(() => {
      setDetectedAssets([
        {
          name: "HVAC Unit",
          confidence: 0.92,
          category: "HVAC",
          condition: "Good",
          details: "Central air conditioning unit appears to be in working condition"
        },
        {
          name: "Water Heater",
          confidence: 0.88,
          category: "Plumbing",
          condition: "Fair",
          details: "Standard water heater, may need maintenance soon"
        },
        {
          name: "Electrical Panel",
          confidence: 0.85,
          category: "Electrical",
          condition: "Good",
          details: "Main electrical panel appears properly labeled and maintained"
        }
      ]);
      
      setRecommendations([
        "Schedule routine HVAC filter replacement",
        "Monitor water heater performance and consider replacement in 2-3 years",
        "Verify electrical panel labeling is up to code",
        "Document all detected assets for maintenance tracking"
      ]);
      
      setIsAnalyzing(false);
    }, 2000);
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Camera className="h-5 w-5" />
            AI Asset Detection & Analysis
          </CardTitle>
          <CardDescription>
            Upload property images to detect and catalog assets automatically using AI vision analysis
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4 mb-6">
            <Button
              onClick={triggerImageUpload}
              disabled={isAnalyzing}
              className="flex items-center gap-2"
            >
              <Upload className="h-4 w-4" />
              {isAnalyzing ? "Analyzing..." : "Upload Image"}
            </Button>
            
            <Button
              variant="outline"
              onClick={runSampleDetection}
              disabled={isAnalyzing}
              className="flex items-center gap-2"
            >
              <CheckCircle2 className="h-4 w-4" />
              Try Sample Detection
            </Button>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleImageUpload}
            className="hidden"
          />

          {error && (
            <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-lg mb-4">
              <AlertCircle className="h-5 w-5 text-red-600" />
              <span className="text-red-800 text-sm">{error}</span>
            </div>
          )}

          {selectedImage && (
            <div className="mb-6">
              <h4 className="font-medium mb-2">Uploaded Image:</h4>
              <img 
                src={selectedImage} 
                alt="Uploaded for analysis" 
                className="max-w-full h-auto max-h-64 rounded-lg border"
              />
            </div>
          )}
        </CardContent>
      </Card>

      {/* Detection Results */}
      {detectedAssets.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Detected Assets</CardTitle>
            <CardDescription>
              AI has identified {detectedAssets.length} assets in the image
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {detectedAssets.map((asset, index) => (
                <div key={index} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-semibold text-lg">{asset.name}</h4>
                    <Badge variant="secondary">
                      {(asset.confidence * 100).toFixed(0)}% confidence
                    </Badge>
                  </div>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="font-medium">Category:</span> {asset.category}
                    </div>
                    {asset.condition && (
                      <div>
                        <span className="font-medium">Condition:</span> {asset.condition}
                      </div>
                    )}
                  </div>
                  {asset.details && (
                    <p className="text-gray-600 text-sm mt-2">{asset.details}</p>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Recommendations */}
      {recommendations.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>AI Maintenance Recommendations</CardTitle>
            <CardDescription>
              Suggested actions based on detected assets
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {recommendations.map((rec, index) => (
                <li key={index} className="text-sm text-gray-600 flex items-start gap-2">
                  <span className="text-blue-500 mt-1">•</span>
                  {rec}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      {/* Business Impact Section */}
      <Card className="bg-gradient-to-br from-green-50 to-blue-50 border-green-200">
        <CardHeader>
          <CardTitle className="text-green-800">Business Impact</CardTitle>
          <CardDescription className="text-green-600">
            Revolutionize property inspections with AI-powered asset detection and automated maintenance recommendations
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <h4 className="font-semibold text-green-700 mb-2">Inspection Efficiency Benefits:</h4>
              <ul className="text-sm text-green-600 space-y-1">
                <li>• Reduce inspection time by 70% with automated asset detection</li>
                <li>• Eliminate human error in asset identification and condition assessment</li>
                <li>• Generate detailed inspection reports instantly with AI analysis</li>
                <li>• Scale inspections across entire portfolios without additional staff</li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-blue-700 mb-2">Maintenance & Cost Savings:</h4>
              <ul className="text-sm text-blue-600 space-y-1">
                <li>• Prevent costly breakdowns with predictive maintenance recommendations</li>
                <li>• Reduce maintenance costs by 40% through early problem detection</li>
                <li>• Automate compliance documentation for insurance and regulatory requirements</li>
                <li>• Optimize capital expenditure planning with asset condition tracking</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="text-center">
        <p className="text-sm text-gray-500 italic">
          <em>Demo uses AI vision analysis for asset detection. Sample detection shows simulated results for demonstration purposes.</em>
        </p>
      </div>
    </div>
  );
}