import React, { useState, useRef, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Camera, Upload, StopCircle, AlertCircle } from "lucide-react";

interface DetectedObject {
  class: string;
  score: number;
  bbox: [number, number, number, number];
}

interface DetectedAsset {
  name: string;
  confidence: number;
  category: string;
  condition?: string;
  details?: string;
  bbox?: [number, number, number, number];
}

declare global {
  interface Window {
    tf: any;
    cocoSsd: any;
  }
}

export default function AssetAuditorDemo() {
  const [detectedAssets, setDetectedAssets] = useState<DetectedAsset[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isLiveMode, setIsLiveMode] = useState(false);
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [model, setModel] = useState<any>(null);
  const [modelLoading, setModelLoading] = useState(false);
  const [recommendations, setRecommendations] = useState<string[]>([]);

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const animationRef = useRef<number | null>(null);
  const modelRef = useRef<any>(null);
  const isLiveModeRef = useRef<boolean>(false);
  const streamRef = useRef<MediaStream | null>(null);
  const lastUpdateRef = useRef<number>(0);
  const stableDetectionsRef = useRef<any[]>([]);
  const detectionHistoryRef = useRef<any[][]>([]);

  // Load TensorFlow.js and COCO-SSD model on demand
  const loadModelOnDemand = async () => {
    if (modelRef.current || modelLoading) return modelRef.current;
    
    try {
      setModelLoading(true);
      
      // Load TensorFlow.js
      if (!window.tf) {
        const script1 = document.createElement('script');
        script1.src = 'https://cdn.jsdelivr.net/npm/@tensorflow/tfjs@3.18.0/dist/tf.min.js';
        document.head.appendChild(script1);
        await new Promise(resolve => script1.onload = resolve);
      }

      // Load COCO-SSD model
      if (!window.cocoSsd) {
        const script2 = document.createElement('script');
        script2.src = 'https://cdn.jsdelivr.net/npm/@tensorflow-models/coco-ssd@2.2.2/dist/coco-ssd.min.js';
        document.head.appendChild(script2);
        await new Promise(resolve => script2.onload = resolve);
      }

      // Initialize model only when needed
      if (!modelRef.current) {
        modelRef.current = await window.cocoSsd.load();
        setModel(modelRef.current);
        console.log('TensorFlow.js and COCO-SSD model loaded successfully');
      }
      
      return modelRef.current;
    } catch (error) {
      console.error('Failed to load model:', error);
      setError('Failed to load AI model for live detection.');
      return null;
    } finally {
      setModelLoading(false);
    }
  };

  const mapClassToAsset = (className: string): string => {
    const mapping: { [key: string]: string } = {
      "person": "Resident/Staff",
      "chair": "Furniture",
      "couch": "Furniture", 
      "potted plant": "Decor",
      "bed": "Furniture",
      "dining table": "Furniture",
      "toilet": "Plumbing Fixture",
      "tv": "Electronics",
      "laptop": "Electronics",
      "mouse": "Electronics",
      "remote": "Electronics",
      "keyboard": "Electronics",
      "cell phone": "Electronics",
      "microwave": "Kitchen Appliance",
      "oven": "Kitchen Appliance",
      "toaster": "Kitchen Appliance", 
      "sink": "Plumbing Fixture",
      "refrigerator": "Kitchen Appliance",
      "book": "Personal Item",
      "clock": "Decor"
    };
    return mapping[className] || className;
  };

  const getCategoryForAsset = (asset: string): string => {
    const categories: { [key: string]: string } = {
      "Kitchen Appliance": "Kitchen",
      "Plumbing Fixture": "Plumbing", 
      "Electronics": "Technology",
      "Furniture": "Interior",
      "Decor": "Amenities",
      "Personal Item": "General"
    };
    return categories[asset] || "General";
  }

  // Stabilize detections by tracking objects over multiple frames
  const stabilizeDetections = (currentPredictions: any[]): any[] => {
    // Add current predictions to history
    detectionHistoryRef.current.push(currentPredictions);
    
    // Keep only last 5 frames for stability analysis
    if (detectionHistoryRef.current.length > 5) {
      detectionHistoryRef.current.shift();
    }
    
    // Need at least 3 frames to stabilize
    if (detectionHistoryRef.current.length < 3) {
      return stableDetectionsRef.current;
    }
    
    // Find objects that appear consistently across frames
    const stableObjects: any[] = [];
    
    currentPredictions.forEach(pred => {
      // Count how many recent frames contain this object type
      const appearances = detectionHistoryRef.current.reduce((count, frame) => {
        return count + (frame.some((p: any) => p.class === pred.class && p.score > 0.4) ? 1 : 0);
      }, 0);
      
      // Object must appear in at least 60% of recent frames with good confidence
      if (appearances >= Math.ceil(detectionHistoryRef.current.length * 0.6) && pred.score > 0.5) {
        stableObjects.push(pred);
      }
    });
    
    // Update stable detections
    stableDetectionsRef.current = stableObjects;
    return stableObjects;
  };

  const getCategoryForObject = (objectName: string): string => {
    const categories: Record<string, string> = {
      // Electronics
      'laptop': 'Electronics',
      'cell phone': 'Electronics',
      'tv': 'Electronics',
      'remote': 'Electronics',
      'keyboard': 'Electronics',
      'mouse': 'Electronics',
      
      // Furniture
      'chair': 'Furniture',
      'couch': 'Furniture',
      'bed': 'Furniture',
      'dining table': 'Furniture',
      
      // Appliances
      'microwave': 'Appliances',
      'oven': 'Appliances',
      'toaster': 'Appliances',
      'refrigerator': 'Appliances',
      
      // Plumbing
      'sink': 'Plumbing',
      'toilet': 'Plumbing',
      
      // Personal Items
      'bottle': 'Personal Items',
      'cup': 'Personal Items',
      'book': 'Personal Items',
      'handbag': 'Personal Items',
      'backpack': 'Personal Items',
      
      // Food & Drinks
      'banana': 'Food & Drinks',
      'apple': 'Food & Drinks',
      'orange': 'Food & Drinks',
      'sandwich': 'Food & Drinks',
      'pizza': 'Food & Drinks',
      'wine glass': 'Food & Drinks',
      
      // Transportation
      'car': 'Transportation',
      'bicycle': 'Transportation',
      'motorcycle': 'Transportation',
      'bus': 'Transportation',
      
      // Animals
      'person': 'People',
      'cat': 'Animals',
      'dog': 'Animals',
      'bird': 'Animals',
      
      // Sports
      'sports ball': 'Sports',
      'tennis racket': 'Sports',
      'baseball bat': 'Sports',
      'skateboard': 'Sports',
      
      // Tools
      'scissors': 'Tools',
      'hair drier': 'Tools',
      'toothbrush': 'Tools'
    };
    return categories[objectName] || 'Objects';
  };

  const drawBoundingBoxes = (predictions: DetectedObject[]) => {
    if (!canvasRef.current || !videoRef.current) {
      console.log('Missing canvas or video ref for drawing');
      return;
    }

    const canvas = canvasRef.current;
    const video = videoRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      console.log('No canvas context available');
      return;
    }

    // Get video element's current display dimensions
    const videoRect = video.getBoundingClientRect();
    const displayWidth = Math.floor(videoRect.width);
    const displayHeight = Math.floor(videoRect.height);
    
    // Set canvas dimensions to match video display
    canvas.width = displayWidth;
    canvas.height = displayHeight;
    
    // Position canvas exactly over video
    canvas.style.position = 'absolute';
    canvas.style.top = '0';
    canvas.style.left = '0';
    canvas.style.width = displayWidth + 'px';
    canvas.style.height = displayHeight + 'px';
    canvas.style.pointerEvents = 'none';
    canvas.style.zIndex = '10';

    // Clear previous drawings
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    console.log(`Drawing ${predictions.length} bounding boxes on canvas ${canvas.width}x${canvas.height}`);
    
    // Calculate scaling factors from video stream to display
    const scaleX = displayWidth / video.videoWidth;
    const scaleY = displayHeight / video.videoHeight;

    // Draw bounding boxes
    predictions.forEach((prediction, index) => {
      const [x, y, width, height] = prediction.bbox;
      
      // Scale coordinates to match canvas size
      const scaledX = x * scaleX;
      const scaledY = y * scaleY;
      const scaledWidth = width * scaleX;
      const scaledHeight = height * scaleY;

      console.log(`Box ${index}: ${scaledX},${scaledY} ${scaledWidth}x${scaledHeight}`);

      // Draw bright green bounding box
      ctx.strokeStyle = '#00FF00';
      ctx.lineWidth = 3;
      ctx.strokeRect(scaledX, scaledY, scaledWidth, scaledHeight);

      // Draw label background
      const label = `${mapClassToAsset(prediction.class)} (${Math.round(prediction.score * 100)}%)`;
      ctx.font = '14px Arial';
      const textWidth = ctx.measureText(label).width;
      
      ctx.fillStyle = '#00FF00';
      ctx.fillRect(scaledX, scaledY - 25, textWidth + 10, 25);

      // Draw label text
      ctx.fillStyle = '#000000';
      ctx.fillText(label, scaledX + 5, scaledY - 7);
    });
  };

  const detectObjectsInVideo = async () => {
    console.log('🔄 Detection loop running - live mode:', isLiveModeRef.current, 'video ready:', videoRef.current?.readyState, 'canvas:', !!canvasRef.current);
    
    if (!videoRef.current || !canvasRef.current || !isLiveModeRef.current || !streamRef.current) {
      console.log('❌ Missing requirements - video:', !!videoRef.current, 'canvas:', !!canvasRef.current, 'live:', isLiveModeRef.current, 'stream:', !!streamRef.current);
      return;
    }

    // Ensure model is loaded
    const model = modelRef.current || await loadModelOnDemand();
    if (!model) {
      console.log('Model not available, skipping detection');
      if (isLiveMode) {
        animationRef.current = requestAnimationFrame(detectObjectsInVideo);
      }
      return;
    }

    if (videoRef.current.readyState === videoRef.current.HAVE_ENOUGH_DATA) {
      try {
        console.log('🔍 Running TensorFlow.js detection...');
        // Perform detection using TensorFlow.js
        const predictions = await model.detect(videoRef.current);
        console.log('✅ Raw TensorFlow.js predictions:', predictions.length, predictions.map(p => `${p.class} (${Math.round(p.score*100)}%)`));
        
        // Show ALL predictions first, then filter
        if (predictions.length > 0) {
          console.log('🎯 All detected objects:');
          predictions.forEach((pred: any, i: number) => {
            console.log(`  ${i}: ${pred.class} - ${Math.round(pred.score*100)}% confidence`);
          });
        }
        
        // Stabilize detections across multiple frames
        const stablePredictions = stabilizeDetections(predictions);

        console.log('🔍 Raw detections:', predictions.length, 'Stable detections:', stablePredictions.length);

        // Always draw current predictions for real-time feedback
        if (predictions.length > 0) {
          drawBoundingBoxes(predictions);
        }

        // Update assets list with stable detections only
        if (stablePredictions.length > 0) {
          const now = Date.now();
          if (now - lastUpdateRef.current > 2000) { // Update list every 2 seconds for stability
            const assets = stablePredictions.map((pred: any) => ({
              name: pred.class,
              confidence: Math.round(pred.score * 100),
              category: getCategoryForObject(pred.class),
              condition: "Detected",
              details: `Stable detection: ${pred.class} with ${Math.round(pred.score * 100)}% confidence`,
              bbox: pred.bbox
            }));
            
            setDetectedAssets(assets);
            lastUpdateRef.current = now;
            console.log('📋 Updated stable assets list with', assets.length, 'items');
          }
        } else {
          // Clear canvas if nothing detected
          if (canvasRef.current) {
            const ctx = canvasRef.current.getContext('2d');
            if (ctx) {
              ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
            }
          }
          setDetectedAssets([]);
        }
      } catch (error) {
        console.error('❌ Detection error:', error);
      }
    } else {
      console.log('⏳ Video not ready yet, readyState:', videoRef.current.readyState);
    }

    // Continue detection loop
    if (isLiveModeRef.current) {
      animationRef.current = requestAnimationFrame(detectObjectsInVideo);
    }
  };

  const startLiveDetection = async () => {
    try {
      setError(null);
      
      // Load model first (on demand)
      console.log('Loading TensorFlow.js model for live detection...');
      const model = await loadModelOnDemand();
      if (!model) {
        setError('Failed to load AI model for live detection.');
        return;
      }

      setIsLiveMode(true);
      isLiveModeRef.current = true;

      const mediaStream = await navigator.mediaDevices.getUserMedia({ 
        video: { 
          width: { ideal: 640 }, 
          height: { ideal: 480 },
          facingMode: 'environment'
        } 
      });

      console.log('📹 Media stream obtained:', !!mediaStream);
      setStream(mediaStream);
      streamRef.current = mediaStream;
      
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
        videoRef.current.onloadeddata = () => {
          console.log('Video stream started - beginning TensorFlow.js detection');
          console.log('✅ Live mode ref set to:', isLiveModeRef.current);
          console.log('✅ Stream ref set to:', !!streamRef.current);
          detectObjectsInVideo();
        };
      }
    } catch (err) {
      console.error('Error accessing camera:', err);
      setError('Failed to access camera. Please ensure camera permissions are granted.');
      setIsLiveMode(false);
    }
  };

  const stopLiveDetection = () => {
    setIsLiveMode(false);
    isLiveModeRef.current = false;
    
    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
    }
    
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      setStream(null);
      streamRef.current = null;
    }
    
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }

    // Clear canvas
    if (canvasRef.current) {
      const ctx = canvasRef.current.getContext('2d');
      if (ctx) {
        ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
      }
    }

    // Clear detection history for fresh start
    detectionHistoryRef.current = [];
    stableDetectionsRef.current = [];
    setDetectedAssets([]);
    setRecommendations([]);
  };

  const analyzeImage = async (imageData: string) => {
    try {
      setIsAnalyzing(true);
      setError(null);

      console.log('Using Gemini Vision API for uploaded image analysis...');
      const response = await fetch('/api/analyze-image', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ imageData }),
      });

      if (response.ok) {
        const result = await response.json();
        if (result.success && result.assets) {
          console.log('Gemini analysis completed, detected', result.assets.length, 'assets');
          setDetectedAssets(result.assets);
          setRecommendations(result.recommendations || []);
        } else {
          throw new Error('Analysis failed');
        }
      } else {
        throw new Error('Server error');
      }
    } catch (error) {
      console.error('Gemini analysis error:', error);
      setError('Image analysis failed. Please try again.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (e) => {
      const imageData = e.target?.result as string;
      setUploadedImage(imageData);
      await analyzeImage(imageData);
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Camera className="h-5 w-5" />
            Intelligent Object Detector
          </CardTitle>
          <CardDescription>
            AI-powered object detection using computer vision to identify and catalog objects in real-time
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4 mb-4">
            <Button
              onClick={() => fileInputRef.current?.click()}
              disabled={isAnalyzing || isLiveMode}
              className="flex items-center gap-2"
            >
              <Upload className="h-4 w-4" />
              Upload Image
            </Button>

            {!isLiveMode ? (
              <Button
                onClick={startLiveDetection}
                disabled={isAnalyzing || modelLoading}
                className="flex items-center gap-2"
                variant="outline"
              >
                <Camera className="h-4 w-4" />
                {modelLoading ? 'Loading Model...' : 'Start Live Detection'}
              </Button>
            ) : (
              <Button
                onClick={stopLiveDetection}
                variant="destructive"
                className="flex items-center gap-2"
              >
                <StopCircle className="h-4 w-4" />
                Stop Detection
              </Button>
            )}
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileUpload}
            className="hidden"
          />

          {error && (
            <div className="flex items-center gap-2 p-3 bg-yellow-50 border border-yellow-200 rounded-lg mb-4">
              <AlertCircle className="h-5 w-5 text-yellow-600" />
              <span className="text-yellow-800 text-sm">{error}</span>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Camera/Image Display */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Camera className="h-5 w-5" />
              {isLiveMode ? "Live Camera Detection" : "Image Analysis"}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="relative bg-gray-100 rounded-lg overflow-hidden" style={{ minHeight: '300px' }}>
              {isLiveMode ? (
                <>
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    className="w-full h-auto"
                    style={{ display: 'block' }}
                  />
                  <canvas
                    ref={canvasRef}
                    className="absolute top-0 left-0 pointer-events-none"
                    style={{ 
                      zIndex: 10,
                      backgroundColor: 'transparent'
                    }}
                  />
                </>
              ) : uploadedImage ? (
                <img 
                  src={uploadedImage} 
                  alt="Uploaded for analysis" 
                  className="w-full h-auto"
                />
              ) : (
                <div className="flex items-center justify-center h-64 text-gray-500">
                  Upload an image or start live detection to begin asset identification
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Detection Results */}
        <Card>
          <CardHeader>
            <CardTitle>Detected Assets</CardTitle>
          </CardHeader>
          <CardContent>
            {isAnalyzing ? (
              <div className="flex items-center justify-center py-8">
                <div className="text-center">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-2"></div>
                  <p className="text-sm text-gray-600">Analyzing image...</p>
                </div>
              </div>
            ) : detectedAssets.length > 0 ? (
              <div className="space-y-3 max-h-80 overflow-y-auto">
                {detectedAssets.map((asset, index) => (
                  <div key={index} className="border border-gray-200 rounded-lg p-3">
                    <div className="flex items-start justify-between mb-2">
                      <h4 className="font-medium text-gray-900">{asset.name}</h4>
                      <Badge variant="secondary">
                        {asset.confidence}% confidence
                      </Badge>
                    </div>
                    <p className="text-sm text-gray-600 mb-1">
                      <strong>Category:</strong> {asset.category}
                    </p>
                    {asset.condition && (
                      <p className="text-sm text-gray-600 mb-1">
                        <strong>Condition:</strong> {asset.condition}
                      </p>
                    )}
                    <p className="text-xs text-gray-500">{asset.details}</p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">
                No assets detected yet. Upload an image or start live detection.
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recommendations */}
      {recommendations.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>AI Maintenance Recommendations</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <ul className="space-y-2">
                {recommendations.map((rec, index) => (
                  <li key={index} className="text-sm text-gray-600 flex items-start gap-2">
                    <span className="text-blue-500 mt-1">•</span>
                    {rec}
                  </li>
                ))}
              </ul>
            </div>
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
    </div>
  );
}